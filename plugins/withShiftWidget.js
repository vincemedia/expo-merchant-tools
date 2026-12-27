const { withXcodeProject, withEntitlementsPlist } = require('expo/config-plugins')
const fs = require('node:fs')
const path = require('node:path')

const target = 'MyShift'
const groups = 'com.apple.security.application-groups'
module.exports = config => {
  const id = config.ios.bundleIdentifier
  const group = 'group.' + id + '.widgets'
  const bundle = id + '.' + target
  config = withEntitlementsPlist(config, mod => {
    mod.modResults[groups] = [...new Set([...(mod.modResults[groups] || []), group])]
    return mod
  })
  // Declare the extension up front so EAS can provision both signing profiles.
  const eas = (config.extra.eas ??= {})
  const ios = (((eas.build ??= {}).experimental ??= {}).ios ??= {})
  ios.appExtensions = [
    ...(ios.appExtensions || []).filter(x => x.targetName !== target),
    { targetName: target, bundleIdentifier: bundle, entitlements: { [groups]: [group] } }
  ]
  return withXcodeProject(config, mod => {
    const project = mod.modResults
    const dir = path.join(mod.modRequest.platformProjectRoot, target)
    fs.cpSync(path.join(mod.modRequest.projectRoot, 'modules/till-widget/widget'), dir, { recursive: true })
    fs.writeFileSync(
      path.join(dir, target + '.entitlements'),
      `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict><key>${groups}</key><array><string>${group}</string></array></dict></plist>`
    )
    const objects = project.hash.project.objects
    let extension = Object.values(objects.PBXNativeTarget).find(t => t.name?.replace(/"/g, '') === target)
    if (!extension) {
      objects.PBXTargetDependency ??= {}
      objects.PBXContainerItemProxy ??= {}
      const result = project.addTarget(target, 'app_extension', target, bundle)
      extension = result.pbxNativeTarget
      project.addBuildPhase([target + '/MyShift.swift'], 'PBXSourcesBuildPhase', 'Sources', result.uuid)
      // Embed before React Native bundle and CocoaPods script phases to avoid
      // a build cycle involving the host's processed Info.plist.
      const phases = project.getFirstTarget().firstTarget.buildPhases
      const copy = phases.findIndex(p => p.comment === 'Copy Files')
      if (copy >= 0) phases.unshift(...phases.splice(copy, 1))
    }
    const configs = t =>
      objects.XCConfigurationList[t.buildConfigurationList].buildConfigurations.map(
        ({ value }) => objects.XCBuildConfiguration[value]
      )
    const host = configs(project.getFirstTarget().firstTarget)
    for (const c of configs(extension)) {
      const main = host.find(h => h.name === c.name)?.buildSettings || {}
      Object.assign(c.buildSettings, {
        APPLICATION_EXTENSION_API_ONLY: 'YES',
        CODE_SIGN_ENTITLEMENTS: target + '/' + target + '.entitlements',
        INFOPLIST_FILE: target + '/Info.plist',
        PRODUCT_BUNDLE_IDENTIFIER: bundle,
        IPHONEOS_DEPLOYMENT_TARGET: '16.4',
        TARGETED_DEVICE_FAMILY: '"1,2"',
        SWIFT_VERSION: '5.0',
        GENERATE_INFOPLIST_FILE: 'NO',
        MARKETING_VERSION: config.version,
        CURRENT_PROJECT_VERSION: config.ios.buildNumber || '1',
        ...(main.DEVELOPMENT_TEAM ? { DEVELOPMENT_TEAM: main.DEVELOPMENT_TEAM } : {})
      })
    }
    return mod
  })
}
