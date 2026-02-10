# SwipeMosaic - Troubleshooting Guide

## Metro Bundler Issues

### Error: Cannot find module 'react-native-worklets/plugin'

**Solution:**

1. Install the missing dependency:

```bash
npm install --legacy-peer-deps react-native-worklets-core
```

2. Clear all caches:

```bash
# Clear npm cache
npm cache clean --force

# Clear Metro bundler cache
rm -rf node_modules/.cache
rm -rf /tmp/metro-*
rm -rf /tmp/haste-*

# Clear iOS build (if applicable)
cd ios && rm -rf build && cd ..
```

3. Reinstall dependencies:

```bash
rm -rf node_modules
npm install --legacy-peer-deps
```

4. Start Metro with reset cache:

```bash
npx react-native start --reset-cache
```

### Babel Configuration

The `babel.config.js` should look like this:

```javascript
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'react-native-reanimated/plugin',
      {
        relativeSourceLocation: true,
      },
    ],
  ],
};
```

**Important:** The Reanimated plugin must be listed **last** in the plugins array.

## iOS Build Issues

### Pod Install Failures

```bash
cd ios
rm -rf Pods Podfile.lock
pod install --repo-update
cd ..
```

### Xcode Build Errors

1. Clean build folder: `Product > Clean Build Folder` (Cmd+Shift+K)
2. Delete derived data: `~/Library/Developer/Xcode/DerivedData`
3. Rebuild

## Common Fixes

### 1. Complete Clean Reset

```bash
# Stop all Metro processes
killall -9 node

# Clean everything
rm -rf node_modules
rm -rf ios/Pods ios/Podfile.lock
rm -rf ios/build
rm -rf android/app/build
rm -rf /tmp/metro-*
rm -rf /tmp/haste-*

# Reinstall
npm install --legacy-peer-deps
cd ios && pod install && cd ..

# Start fresh
npx react-native start --reset-cache
```

### 2. Node Version Issues

The project requires Node >= 20.19.4. Check your version:

```bash
node --version
```

If you have an older version, update Node or use nvm:

```bash
nvm install 20.19.4
nvm use 20.19.4
```

### 3. Dependency Conflicts

Always use `--legacy-peer-deps` flag when installing:

```bash
npm install --legacy-peer-deps <package-name>
```

## Package-Specific Issues

### React Native Reanimated

Required packages:

- `react-native-reanimated` (installed ✅)
- `react-native-worklets-core` (installed ✅)

Verify installation:

```bash
npm list react-native-reanimated react-native-worklets-core
```

### React Native Skia

If Skia fails to build:

```bash
cd ios
pod install --repo-update
cd ..
```

### React Native Gesture Handler

Make sure it's properly linked in iOS:

```bash
cd ios && pod install && cd ..
```

## Development Workflow

### Starting the App

1. Start Metro bundler:

```bash
npm start
```

2. In a new terminal, run iOS:

```bash
npm run ios
```

Or Android:

```bash
npm run android
```

### Hot Reload Not Working

1. Shake device/simulator
2. Enable "Fast Refresh"
3. Restart Metro bundler

## TypeScript Issues

### Type Errors

Run type check:

```bash
npx tsc --noEmit
```

### Missing Types

Install type definitions:

```bash
npm install --save-dev @types/<package-name>
```

## Performance Issues

### Slow Metro Bundler

1. Increase Node memory:

```bash
export NODE_OPTIONS="--max-old-space-size=8192"
npm start
```

2. Use watchman (macOS):

```bash
brew install watchman
```

### Slow iOS Builds

1. Enable parallel builds in Xcode
2. Increase build system memory
3. Use incremental builds

## Getting Help

If issues persist:

1. Check the error logs carefully
2. Search GitHub issues for similar problems
3. Verify all dependencies are correctly installed
4. Try the complete clean reset procedure

## Current Status

✅ All dependencies installed
✅ Babel configured correctly
✅ TypeScript compiling without errors
✅ Project structure complete

If you're seeing the worklets error, follow the steps above to clear caches and restart Metro.
