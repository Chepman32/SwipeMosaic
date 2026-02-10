# SwipeMosaic 🎨

**A 100% offline, gesture-driven collage creation app for iOS**

Built with React Native, TypeScript, Skia, and Reanimated.

## ✨ Features

- 📱 **100% Offline** - All processing happens on device, no cloud, no tracking
- 🎨 **Beautiful Templates** - Pre-designed layouts for quick collage creation
- ✋ **Gesture-Driven** - Intuitive swipe, pinch, and drag interactions
- 🎭 **13 Filter Presets** - Professional photo effects (B&W, Sepia, Vintage, etc.)
- 🌈 **4 Themes** - Light, Dark, Solar, and Mono
- 🔒 **Privacy First** - Your photos never leave your device
- 💎 **Pro Features** - One-time purchase, no subscriptions

## 🚀 Quick Start

```bash
# Install dependencies
npm install --legacy-peer-deps

# Install iOS pods
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on iOS (in another terminal)
npm run ios
```

See [QUICK_START.md](QUICK_START.md) for detailed instructions.

## 📱 Screens

1. **Splash** - Animated intro with glass-shatter effect
2. **Onboarding** - 3-step walkthrough
3. **Gallery** - Your collage projects
4. **Templates** - Choose from 20+ layouts
5. **Editor** - Create and edit collages
6. **Export** - Save to Photos
7. **Settings** - Customize your experience
8. **Paywall** - Unlock Pro features

## 🛠️ Tech Stack

- **React Native 0.82** - Mobile framework
- **TypeScript** - Type safety
- **React Native Skia** - High-performance canvas rendering
- **Reanimated 3** - Smooth 60fps animations
- **Gesture Handler** - Multi-touch interactions
- **Zustand** - State management
- **MMKV** - Fast local storage
- **React Navigation** - Navigation

## 📂 Project Structure

```
src/
├── app/              # Navigation & app setup
├── screens/          # Screen components (8 screens)
├── components/       # Reusable UI components
├── canvas/           # Skia rendering engine
├── state/            # Zustand stores
├── services/         # Business logic (Photo, Project, Export)
├── types/            # TypeScript definitions
├── theme/            # Design tokens & themes
├── i18n/             # Translations (EN, RU, +8 more)
├── utils/            # Helper functions
└── data/             # Templates & assets
```

## 📊 Current Status

**Completion: ~60%**

✅ **Complete:**

- All 8 screens with navigation
- Canvas rendering foundation
- Gesture handling system
- Photo management service
- Project persistence
- Effects panel with 13 presets
- Theme system (4 themes)
- State management

🚧 **In Progress:**

- Skia rendering integration
- Template loading
- Export to Photos
- Text layers
- Sticker system
- IAP integration

See [STATUS.md](STATUS.md) for detailed progress.

## 📚 Documentation

- [QUICK_START.md](QUICK_START.md) - Get running in 3 steps
- [SETUP.md](SETUP.md) - Detailed setup guide
- [IMPLEMENTATION.md](IMPLEMENTATION.md) - Architecture & implementation
- [PROGRESS_UPDATE.md](PROGRESS_UPDATE.md) - Current progress & roadmap
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Common issues & solutions
- [STATUS.md](STATUS.md) - Detailed status report

## 🎯 Roadmap

### Phase 1 ✅ (Complete)

- Project setup & infrastructure
- All screens UI
- Navigation & state management

### Phase 2 ✅ (Complete)

- Canvas rendering foundation
- Gesture system
- Services (Photo, Project, Export)
- UI components

### Phase 3 🚧 (In Progress)

- Skia rendering integration
- Template system
- Export functionality

### Phase 4 📅 (Planned)

- Text & sticker layers
- IAP integration
- Performance optimization
- Polish & testing

## 🔧 Development

### Available Scripts

```bash
npm start              # Start Metro bundler
npm run start:reset    # Start with cache reset
npm run ios            # Run on iOS
npm run typecheck      # Check TypeScript
npm run lint           # Run ESLint
npm run clean          # Clean all caches
```

### Requirements

- Node.js >= 20.19.4
- npm >= 10.0.0
- Xcode >= 15.0 (macOS)
- CocoaPods >= 1.15.0

## 🐛 Troubleshooting

Having issues? Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md) or:

```bash
# Clean everything and restart
npm run clean
npm install --legacy-peer-deps
cd ios && pod install && cd ..
npm run start:reset
```

## 🎨 Design Principles

- **Gesture-First** - Most actions via swipes, pinches, drags
- **Offline-Only** - No network, no tracking, no cloud
- **Performance** - 60fps animations, optimized rendering
- **Privacy** - All data stays on device
- **Simplicity** - Clean UI, intuitive interactions

## 📄 License

Private project - All rights reserved

## 🙏 Acknowledgments

Built following the comprehensive SDD (Software Design Document) specifications for a production-ready iOS collage app.

---

**Status:** Active Development  
**Version:** 0.0.1  
**Last Updated:** October 18, 2025
