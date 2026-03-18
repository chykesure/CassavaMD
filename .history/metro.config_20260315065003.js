const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add .bin as asset extension
config.resolver.assetExts = [
  ...config.resolver.assetExts,
  'bin',
];

module.exports = config;