// Metro configuration for Merchant Tools.
const { getDefaultConfig } = require('expo/metro-config')
const path = require('path')

const projectRoot = __dirname

const config = getDefaultConfig(projectRoot)

// Inline requires: a module is loaded where it's first used, not all at once
// before the first screen (React Native's startup optimisation; Expo leaves it
// off). Side-effect imports (the crypto bootstrap in index.js) keep their order.
const upstreamTransformOptions = config.transformer.getTransformOptions
config.transformer.getTransformOptions = async (...args) => {
  const base = upstreamTransformOptions ? await upstreamTransformOptions(...args) : {}
  return { ...base, transform: { ...(base.transform ?? {}), inlineRequires: true } }
}

// Never crawl git worktrees (each has its own node_modules) or the generated
// native projects.
const existingBlockList = config.resolver.blockList
config.resolver.blockList = [
  ...(Array.isArray(existingBlockList) ? existingBlockList : existingBlockList ? [existingBlockList] : []),
  new RegExp(`^${projectRoot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/\\.(claude/)?worktrees/.*`),
  /\/ios\/Pods\/.*/,
  new RegExp(`^${projectRoot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/(ios|android)/.*`)
]

// Hermes adapters for the SDK and wallet provider.
config.resolver.extraNodeModules = {
  crypto: require.resolve('react-native-quick-crypto'),
  stream: require.resolve('stream-browserify'),
  buffer: require.resolve('buffer'),
  ...config.resolver.extraNodeModules
}

// 1Color packages (@bsv/color-permission-module, @bsv/mandala, @bsv/templates)
// are ESM-only or exports-first: their entry points live under `exports` and
// end in .mjs/.cjs. Expo's default config already turns both on; set them here
// explicitly so a default change upstream cannot silently break resolution.
config.resolver.unstable_enablePackageExports = true
for (const ext of ['mjs', 'cjs']) {
  if (!config.resolver.sourceExts.includes(ext)) config.resolver.sourceExts.push(ext)
}

// @bsv/color-permission-module imports @bsv/wallet-toolbox-client values. On
// React Native that is the same toolbox as -mobile, so alias the exact name
// (no fork, one toolbox instance in the bundle).
const MODULE_ALIASES = {
  '@bsv/wallet-toolbox-client': '@bsv/wallet-toolbox-mobile'
}

const emptyShim = path.join(projectRoot, 'metro-shims/empty.js')
const quickCryptoMain = require.resolve('react-native-quick-crypto')

const upstream = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'query-string' && context.originModulePath.includes('/expo-router/')) {
    return { type: 'sourceFile', filePath: path.join(projectRoot, 'metro-shims/query-string.js') }
  }
  if (moduleName === '@bsv/btms-permission-module') {
    // The toolbox loads this ESM-only package from a lazy require.
    return context.resolveRequest({ ...context, isESMImport: true }, moduleName, platform)
  }
  if (moduleName === 'node:crypto') {
    return { type: 'sourceFile', filePath: quickCryptoMain }
  }
  if (moduleName === 'node:buffer' || moduleName === 'node:process') {
    return { type: 'sourceFile', filePath: emptyShim }
  }
  if (Object.prototype.hasOwnProperty.call(MODULE_ALIASES, moduleName)) {
    moduleName = MODULE_ALIASES[moduleName]
  }
  if (typeof upstream === 'function') return upstream(context, moduleName, platform)
  return context.resolveRequest(context, moduleName, platform)
}

// Keep third-party diagnostic chatter out of release bundles.
const QUIET = ['console.log', 'console.info', 'console.debug', 'console.trace']
config.transformer.minifierConfig = {
  ...config.transformer.minifierConfig,
  compress: { ...(config.transformer.minifierConfig?.compress ?? {}), pure_funcs: QUIET }
}

config.transformer.assetPlugins = ['expo-asset/tools/hashAssetFiles']

module.exports = config
