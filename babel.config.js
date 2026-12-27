module.exports = function (api) {
  api.cache(true)
  return {
    presets: ['babel-preset-expo'],
    // Router's query parser uses ES2024 Unicode sets. Hermes needs the
    // equivalent expressions compiled down for both debug and release.
    overrides: [
      {
        test: filename => !!filename && /[\\/]query-string[\\/]/.test(filename),
        plugins: ['@babel/plugin-transform-unicode-sets-regex', '@babel/plugin-transform-unicode-property-regex']
      }
    ]
  }
}
