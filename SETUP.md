# SwipeMosaic - Setup Guide

## Prerequisites

### Required Software

- **Node.js**: >= 20.19.4 (check with `node --version`)
- **npm**: >= 10.0.0 (check with `npm --version`)
- **Xcode**: >= 15.0 (macOS only, for iOS development)
- **CocoaPods**: >= 1.15.0 (macOS only, install with `sudo gem install cocoapods`)
- **Watchman**: (optional but recommended, install with `brew install watchman`)

### Check Your Environment

```bash
node --version    # Should be >= 20.19.4
npm --version     # Should be >= 10.0.0
pod --version     # Should be >= 1.15.0 (macOS)
```

## Installation Steps

### 1. Clone and Install Dependencies

```bash
# Navigate to project directory
cd SwipeMosaic

# Install npm dependencies
npm install --legacy-peer-deps
```

**Note:** We use `--legacy-peer-deps` due to React Native 0.82 peer dependency requirements.

### 2. iOS Setup (macOS only)

```bash
# Install iOS dependencies
cd ios
pod install
cd ..
```

If you encounter pod install errors:

```bash
cd ios
rm -rf Pods Podfile.lock
pod install --repo-update
cd ..
```

### 3. Verify Installation

```bash
# Check for TypeScript errors
npm run typecheck

# Should output: "No errors found"
```

## Running the App

### Start Metro Bundler

In one terminal:

```bash
npm start
```

Or with cache reset:

```bash
npm run start:reset
```

### Run on iOS

In another terminal:

```bash
npm run ios
```

Or specify a device:

```bash
npm run ios -- --simulator="iPhone 15 Pro"
```

### Run on Android (future)

```bash
npm run android
```

## Development Workflow

### Available Scripts

```bash
npm start              # Start Metro bundler
npm run start:reset    # Start Metro with cache reset
npm run ios            # Run on iOS simulator
npm run android        # Run on Android emulator
npm run typecheck      # Check TypeScript types
npm run lint           # Run ESLint
npm run test           # Run tests
npm run clean          # Clean all caches and builds
```

### Hot Reload

- **Fast Refresh** is enabled by default
- Changes to JS/TS files will auto-reload
- Changes to native code require rebuild

### Debugging

1. **In Simulator**: Press `Cmd+D` (iOS) or `Cmd+M` (Android)
2. **On Device**: Shake the device
3. Select "Debug" or "Toggle Inspector"

## Project Structure

```
SwipeMosaic/
├── src/
│   ├── app/              # Navigation & app setup
│   ├── screens/          # Screen components
│   ├── components/       # Reusable UI components
│   ├── canvas/           # Skia rendering
│   ├── state/            # Zustand stores
│   ├── services/         # Business logic
│   ├── types/            # TypeScript types
│   ├── theme/            # Design tokens
│   ├── i18n/             # Translations
│   ├── utils/            # Helper functions
│   └── data/             # Static data (templates, etc.)
├── ios/                  # iOS native code
├── android/              # Android native code
├── scripts/              # Build & utility scripts
└── App.tsx               # App entry point
```

## Key Technologies

- **React Native 0.82** - Mobile framework
- **TypeScript** - Type safety
- **React Navigation** - Navigation
- **Zustand** - State management
- **React Native Skia** - Canvas rendering
- **Reanimated 3** - Animations
- **Gesture Handler** - Touch interactions
- **MMKV** - Fast storage
- **React Native FS** - File system access

## Common Issues

### Metro Bundler Won't Start

```bash
# Kill existing Metro processes
killall -9 node

# Clear caches
npm run clean

# Reinstall and restart
npm install --legacy-peer-deps
npm run start:reset
```

### iOS Build Fails

```bash
# Clean iOS build
cd ios
rm -rf build Pods Podfile.lock
pod install
cd ..

# Rebuild
npm run ios
```

### TypeScript Errors

```bash
# Check for errors
npm run typecheck

# If errors persist, try:
rm -rf node_modules
npm install --legacy-peer-deps
```

### Dependency Conflicts

Always use `--legacy-peer-deps`:

```bash
npm install --legacy-peer-deps <package-name>
```

## Environment Variables

No environment variables required - the app is 100% offline!

## Permissions (iOS)

Add to `ios/SwipeMosaic/Info.plist`:

```xml
<key>NSPhotoLibraryUsageDescription</key>
<string>SwipeMosaic needs access to your photos to create collages</string>
<key>NSPhotoLibraryAddUsageDescription</key>
<string>SwipeMosaic needs permission to save your collages</string>
```

## Next Steps

1. ✅ Install dependencies
2. ✅ Run the app
3. 📱 Start developing!

See `IMPLEMENTATION.md` for implementation details and `TROUBLESHOOTING.md` for common issues.

## Getting Help

- Check `TROUBLESHOOTING.md` for common issues
- Review `IMPLEMENTATION.md` for architecture details
- Check `PROGRESS_UPDATE.md` for current status

## License

Private project - All rights reserved
