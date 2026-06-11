const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Firebase JS SDK breaks when Metro resolves package.json "exports".
config.resolver.unstable_enablePackageExports = false;
config.resolver.sourceExts = [...config.resolver.sourceExts, 'cjs'];

config.resolver.unstable_conditionNames = [
  'react-native',
  ...(config.resolver.unstable_conditionNames || [])
];

// Ignore old web export bundles in this project only — a global /dist/ rule also
// blocks node_modules/react-native-web/dist and breaks Expo web.
const blockProjectDir = (dirName) => {
  const abs = path.resolve(__dirname, dirName).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`${abs.replace(/\\/g, '\\\\')}[\\\\/].*`);
};

config.resolver.blockList = [
  ...(config.resolver.blockList || []),
  blockProjectDir('dist'),
  blockProjectDir('dist-check'),
  blockProjectDir('dist-check-colors'),
  blockProjectDir('dist-color-restore'),
];

config.watchFolders = [path.resolve(__dirname)];

// Reduce memory pressure during bundling.
// Expo/Metro can spawn multiple worker processes; lowering parallelism helps
// avoid “JavaScript heap out of memory” in constrained environments.
config.maxWorkers = 1;

// Avoid generating sourcemaps (can be very memory-heavy in large apps).
config.transformer = {
  ...(config.transformer || {}),
  getTransformOptions: async () => ({
    transform: { experimentalImportSupport: false },
    preloadedModules: [],
    sourceMaps: false,
  }),
};

module.exports = config;

