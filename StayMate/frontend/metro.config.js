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

module.exports = config;
