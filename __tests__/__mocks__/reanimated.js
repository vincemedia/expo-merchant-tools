// Custom reanimated mock that extends the official mock with useReducedMotion.
// The official mock at node_modules/react-native-reanimated/mock.js does not
// include useReducedMotion (it is only a comment placeholder in src/mock.ts).
// We spread the official mock and add the missing export so PressableScale
// and any other components using useReducedMotion work in tests.

const officialMock = require('../../node_modules/react-native-reanimated/mock.js');

// Reanimated 4's CSS-animation API. The official mock has neither, and both
// are called at module scope (src/ui/motion.ts, PressScale, CardStack), so a
// component that merely imports one of those files throws before a test can
// render it. Nothing in a jest run animates, so a keyframe only has to be a
// value that survives being put in a style object.
const cubicBezier = (...points) => ({ __curve: points });
const css = {
  ...officialMock.css,
  keyframes: frames => ({ __keyframes: frames }),
};

module.exports = {
  ...officialMock,
  default: {
    ...officialMock.default,
  },
  cubicBezier,
  css,
  useReducedMotion: () => false,
};
