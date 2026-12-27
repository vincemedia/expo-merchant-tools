Pod::Spec.new do |s|
  s.name = 'TillWidget'
  s.version = '1.0.0'
  s.summary = 'Local shift summary for Merchant Tools'
  s.author = 'Merchant Tools'
  s.homepage = 'https://github.com/vincemedia/expo-merchant-tools'
  s.source = { git: s.homepage + '.git' }
  s.license = 'Apache-2.0'
  s.platform = :ios, '16.4'
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
  s.frameworks = 'WidgetKit'
end
