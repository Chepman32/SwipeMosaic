# SwipeMosaic - Quick Start

## 🚀 Get Running in 3 Steps

### 1. Install Dependencies

```bash
npm install --legacy-peer-deps
```

### 2. Install iOS Pods (macOS only)

```bash
cd ios && pod install && cd ..
```

### 3. Start the App

```bash
# Terminal 1: Start Metro
npm start

# Terminal 2: Run iOS
npm run ios
```

## 🔧 If You Hit Issues

### Metro Bundler Error (worklets)

```bash
# Clear everything and restart
npm run clean
npm install --legacy-peer-deps
cd ios && pod install && cd ..
npm run start:reset
```

### Build Fails

```bash
# Clean iOS build
cd ios
rm -rf build Pods Podfile.lock
pod install
cd ..
npm run ios
```

## 📱 What You'll See

1. **Splash Screen** - Animated intro (2 seconds)
2. **Onboarding** - 3-step walkthrough (swipe or skip)
3. **Gallery** - Your collages (empty at first)
4. **Templates** - Choose a layout
5. **Editor** - Create your collage
6. **Export** - Save to Photos

## 🎨 Try These Features

- **Gallery**: Tap "+" or swipe down to create
- **Templates**: Pick a grid layout
- **Editor**:
  - 📷 Add photos from library
  - 🎨 Apply effects (13 presets)
  - 💾 Save your work
  - ↶↷ Undo/Redo
- **Settings**: Switch themes (Light/Dark/Solar/Mono)

## 🛠️ Development Commands

```bash
npm start              # Start Metro
npm run start:reset    # Start with cache reset
npm run ios            # Run iOS
npm run typecheck      # Check types
npm run clean          # Clean everything
```

## 📚 Documentation

- `SETUP.md` - Detailed setup instructions
- `IMPLEMENTATION.md` - Architecture & implementation details
- `PROGRESS_UPDATE.md` - Current status & roadmap
- `TROUBLESHOOTING.md` - Common issues & solutions

## ✅ Current Status

**Working:**

- ✅ All 8 screens with navigation
- ✅ Theme system (4 themes)
- ✅ State management
- ✅ Canvas rendering foundation
- ✅ Gesture handling
- ✅ Photo picker
- ✅ Project save/load
- ✅ Effects panel

**In Progress:**

- 🚧 Skia rendering integration
- 🚧 Template loading
- 🚧 Export to Photos
- 🚧 Text layers
- 🚧 Stickers

## 🎯 Next Steps

The foundation is complete! Next phase:

1. Connect Skia rendering
2. Load templates
3. Implement export
4. Add text & stickers
5. IAP integration

## 💡 Tips

- Use `Cmd+D` in simulator for dev menu
- Enable Fast Refresh for instant updates
- Check console for helpful logs
- All data is stored locally (100% offline)

## 🐛 Found a Bug?

Check `TROUBLESHOOTING.md` first, then:

1. Clear caches: `npm run clean`
2. Reinstall: `npm install --legacy-peer-deps`
3. Check TypeScript: `npm run typecheck`

## 🎉 You're Ready!

The app is set up and ready for development. Happy coding! 🚀
