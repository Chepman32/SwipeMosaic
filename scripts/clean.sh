#!/bin/bash

echo "🧹 Cleaning SwipeMosaic project..."

# Kill Metro processes
echo "Stopping Metro bundler..."
killall -9 node 2>/dev/null || true

# Clean caches
echo "Cleaning caches..."
rm -rf node_modules/.cache
rm -rf /tmp/metro-* 2>/dev/null || true
rm -rf /tmp/haste-* 2>/dev/null || true

# Clean iOS
if [ -d "ios" ]; then
  echo "Cleaning iOS build..."
  rm -rf ios/build
  rm -rf ios/Pods
  rm -rf ios/Podfile.lock
fi

# Clean Android
if [ -d "android" ]; then
  echo "Cleaning Android build..."
  rm -rf android/app/build
  rm -rf android/build
fi

echo "✅ Clean complete!"
echo ""
echo "Next steps:"
echo "1. npm install --legacy-peer-deps"
echo "2. cd ios && pod install && cd .."
echo "3. npm start -- --reset-cache"
