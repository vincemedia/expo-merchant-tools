// Bundle the Expo toolbox's TypeScript protocol dependencies before the
// Vercel Node runtime loads this function.
module.exports = require('../dist/store.cjs').default
