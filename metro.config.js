const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Firebase JS SDK ships both CJS and ESM bundles. When package exports are
// enabled (Expo 54 default), Metro may resolve the same @firebase/* package
// to the CJS bundle from one importer (require()) and the ESM bundle from
// another (import). This creates TWO module instances with separate internal
// state — so registerAuth() registers auth on the CJS instance but
// initializeAuth() looks for it on the ESM instance → "Component auth has
// not been registered yet".
//
// Fix: pin every @firebase/* package to a single file so the component
// registry, app map, etc. are shared across all importers.

const resolve = (...parts) => path.resolve(__dirname, 'node_modules', ...parts);

const aliases = {
  // Auth → React Native bundle (has registerAuth + getReactNativePersistence)
  'firebase/auth':            resolve('@firebase', 'auth', 'dist', 'rn', 'index.js'),
  '@firebase/auth':           resolve('@firebase', 'auth', 'dist', 'rn', 'index.js'),
  '@firebase/auth/internal':  resolve('@firebase', 'auth', 'dist', 'rn', 'internal.js'),
  // Core packages → always ESM (same bundle firebase/app already uses)
  '@firebase/app':            resolve('@firebase', 'app', 'dist', 'esm', 'index.esm2017.js'),
  '@firebase/component':      resolve('@firebase', 'component', 'dist', 'esm', 'index.esm2017.js'),
  '@firebase/util':           resolve('@firebase', 'util', 'dist', 'index.esm2017.js'),
  '@firebase/logger':         resolve('@firebase', 'logger', 'dist', 'esm', 'index.esm2017.js'),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (aliases[moduleName]) {
    return { filePath: aliases[moduleName], type: 'sourceFile' };
  }
  return context.resolveRequest(context, moduleName, platform);
};

config.resolver.sourceExts.push('cjs');

module.exports = config;
