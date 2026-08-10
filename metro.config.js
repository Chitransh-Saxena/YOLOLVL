// Metro config for the YoLvL React Native app.
//
// The repo also holds the legacy Flutter app (yolvl/) and the web design mockups
// (new-design/). Both contain files Metro would otherwise crawl — the Flutter tree
// is huge and new-design/ ships .jsx files that are not part of this bundle — so
// they are excluded from the resolver.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

const EXCLUDED_DIRS = ['yolvl', 'new-design', 'coverage'];

const escapeRe = (s) => s.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&').replace(/-/g, '\\x2d');

const exclusionRe = new RegExp(
  `^${escapeRe(projectRoot + path.sep)}(${EXCLUDED_DIRS.map(escapeRe).join('|')})${escapeRe(path.sep)}.*$`
);

const existing = config.resolver.blockList;
config.resolver.blockList = Array.isArray(existing)
  ? [...existing, exclusionRe]
  : existing
    ? [existing, exclusionRe]
    : [exclusionRe];

module.exports = config;
