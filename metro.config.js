// Metro config for the YoLvL React Native app.
//
// new-design/ holds the web design mockups: .jsx files that are reference material
// rather than part of this bundle, so the resolver skips them.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

const EXCLUDED_DIRS = ['new-design'];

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
