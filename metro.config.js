const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts = [
  ...config.resolver.assetExts,
  'bin',   // critical for your group1-shard*.bin files
  // 'json' is usually already there
];

module.exports = config;