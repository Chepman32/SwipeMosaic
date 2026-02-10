# Requirements Document

## Introduction

SwipeMosaic is an offline-first iOS collage creation application built with React Native. The system enables users to create photo collages using gesture-driven interactions, apply visual effects, and export results locally without any server dependencies. The application emphasizes performance, privacy, and an intuitive user experience through advanced animations and canvas rendering.

## Glossary

- **SwipeMosaic_App**: The complete iOS application system including UI, canvas rendering, and data management
- **Canvas_Editor**: The primary editing interface where users manipulate collage layouts and content
- **Collage_Project**: A user-created composition containing slots, layers, media references, and metadata
- **Slot**: A container within the canvas that holds a single image with shape, transform, and effects
- **Layer**: An overlay element (text, sticker, or shape) positioned above slots
- **Template**: A predefined layout configuration specifying slot arrangements and canvas properties
- **Skia_Renderer**: The graphics engine responsible for rendering canvas content and applying effects
- **Gesture_Handler**: The system component that processes multi-touch gestures and translates them to editor actions
- **IAP_System**: In-App Purchase integration for Pro feature unlocking
- **MMKV_Store**: Fast key-value storage for application settings and project metadata
- **Photo_Library**: iOS Photos framework integration for importing and exporting images
- **Effect_Preset**: A predefined combination of color matrices and filters (e.g., B&W, Sepia, Vintage)
- **History_Manager**: The undo/redo system tracking user actions and project state changes
- **Pro_Version**: The premium tier unlocked via IAP, removing watermarks and enabling advanced features

## Requirements

### Requirement 1: Application Initialization and Onboarding

**User Story:** As a first-time user, I want to see an engaging splash screen and understand the app's capabilities, so that I feel confident using the gesture-based interface.

#### Acceptance Criteria

1. WHEN the SwipeMosaic_App launches for the first time, THE SwipeMosaic_App SHALL display an animated splash screen with logo fragmentation effects lasting no more than 3 seconds
2. WHEN the splash animation completes, THE SwipeMosaic_App SHALL transition to the onboarding flow with 3 to 4 instructional cards
3. WHEN a user performs a swipe-up gesture during the splash screen, THE SwipeMosaic_App SHALL skip the animation and proceed to the next screen within 200 milliseconds
4. WHEN the onboarding reaches the final card, THE SwipeMosaic_App SHALL request Photo Library access permissions only after user interaction with the "Allow" button
5. WHEN a user swipes horizontally on onboarding cards, THE SwipeMosaic_App SHALL navigate between cards with spring animation feedback

### Requirement 2: Project Management and Gallery

**User Story:** As a user, I want to manage my collage projects through intuitive gestures, so that I can quickly create, organize, and access my work.

#### Acceptance Criteria

1. WHEN the SwipeMosaic_App displays the Gallery screen, THE SwipeMosaic_App SHALL render a virtualized list of project cards with thumbnail previews
2. WHEN a user performs a pull-down gesture exceeding 80 pixels on the Gallery screen, THE SwipeMosaic_App SHALL display a "New Project" dialog upon release
3. WHEN a user swipes left on a project card, THE SwipeMosaic_App SHALL reveal action buttons for "Duplicate", "Export", and "Delete" within 150 milliseconds
4. WHEN a user swipes right on a project card, THE SwipeMosaic_App SHALL reveal action buttons for "Rename" and "Open" within 150 milliseconds
5. WHEN a user taps on a project card, THE SwipeMosaic_App SHALL open the Canvas_Editor with the selected Collage_Project loaded

### Requirement 3: Template Selection and Quick Start

**User Story:** As a user, I want to choose from various collage templates and quickly populate them with photos, so that I can start creating without manual setup.

#### Acceptance Criteria

1. WHEN the SwipeMosaic_App displays the Templates screen, THE SwipeMosaic_App SHALL show at least 15 predefined Template options organized by category
2. WHEN a user performs a long-press gesture on a Template thumbnail for more than 500 milliseconds, THE SwipeMosaic_App SHALL display a full-screen preview using Skia_Renderer
3. WHEN a user swipes up on a Template card, THE SwipeMosaic_App SHALL create a new Collage_Project and auto-fill Slots with the most recent photos from Photo_Library
4. WHEN a user performs a pinch gesture on the Templates screen, THE SwipeMosaic_App SHALL adjust thumbnail sizes between 80 pixels and 200 pixels
5. WHEN a Template is selected, THE SwipeMosaic_App SHALL initialize a Collage_Project with the Template's slot configuration and canvas properties

### Requirement 4: Canvas Editor - Core Interactions

**User Story:** As a user, I want to manipulate collage elements using natural multi-touch gestures, so that I can efficiently compose my design.

#### Acceptance Criteria

1. WHEN a user drags with two fingers on the Canvas_Editor, THE Canvas_Editor SHALL pan the viewport without modifying any Slot or Layer positions
2. WHEN a user performs a pinch gesture on the Canvas_Editor, THE Canvas_Editor SHALL zoom the viewport between 0.25x and 4.0x scale
3. WHEN a user drags a single Slot with one finger, THE Canvas_Editor SHALL move that Slot and display magnetic alignment guides when within 8 pixels of other elements
4. WHEN a user performs a two-finger rotation gesture on a selected Slot, THE Canvas_Editor SHALL rotate that Slot around its center point
5. WHEN a user double-taps on a Slot containing media, THE Canvas_Editor SHALL enter crop-and-fit mode with a semi-transparent overlay

### Requirement 5: Photo Import and Slot Population

**User Story:** As a user, I want to add photos from my device to collage slots, so that I can build my composition with personal images.

#### Acceptance Criteria

1. WHEN a user drags a photo from the bottom sheet onto a Slot, THE Canvas_Editor SHALL replace the Slot's media content and apply default fit settings
2. WHEN the SwipeMosaic_App imports an image exceeding 4000 pixels in either dimension, THE SwipeMosaic_App SHALL downscale the image to fit within 4000 pixels while maintaining aspect ratio
3. WHEN a user grants Photo Library access, THE SwipeMosaic_App SHALL display the user's photo collection in the bottom sheet organized by recency
4. WHERE Photo Library access is limited to selected photos, THE SwipeMosaic_App SHALL display only the authorized photos and provide a prompt to expand access
5. WHEN an image is added to a Slot, THE SwipeMosaic_App SHALL calculate and store a SHA-1 hash for deduplication purposes

### Requirement 6: Crop and Fit Mode

**User Story:** As a user, I want to adjust how images fit within slots, so that I can control which parts of my photos are visible.

#### Acceptance Criteria

1. WHEN the Canvas_Editor enters crop-and-fit mode, THE Canvas_Editor SHALL display a semi-transparent mask outside the Slot boundaries
2. WHEN a user drags the image in crop-and-fit mode, THE Canvas_Editor SHALL translate the image within the Slot boundaries
3. WHEN a user performs a pinch gesture in crop-and-fit mode, THE Canvas_Editor SHALL scale the image between 0.5x and 5.0x relative to the Slot size
4. WHEN a user taps the "Apply" button in crop-and-fit mode, THE Canvas_Editor SHALL commit the crop settings and exit the mode with spring animation
5. WHEN a user taps the "Reset" button in crop-and-fit mode, THE Canvas_Editor SHALL restore the image to default fit-to-slot positioning

### Requirement 7: Layer Management

**User Story:** As a user, I want to add and organize text, stickers, and shapes on top of my collage, so that I can enhance my composition with decorative elements.

#### Acceptance Criteria

1. WHEN a user adds a text Layer, THE Canvas_Editor SHALL create a new Layer with default font properties and position it at the canvas center
2. WHEN a user drags a Layer in the layers panel, THE Canvas_Editor SHALL reorder the z-index and update the rendering order immediately
3. WHEN a user taps the visibility toggle on a Layer, THE Canvas_Editor SHALL hide or show that Layer without removing it from the Collage_Project
4. WHEN a user performs a long-press on a Layer for more than 500 milliseconds, THE Canvas_Editor SHALL display a context menu with "Duplicate", "Move Up", "Move Down", and "Lock" options
5. WHEN a Layer is locked, THE Canvas_Editor SHALL prevent gesture-based transformations on that Layer until unlocked

### Requirement 8: Visual Effects and Filters

**User Story:** As a user, I want to apply filters and adjustments to my images, so that I can achieve the desired aesthetic for my collage.

#### Acceptance Criteria

1. WHEN a user selects an Effect_Preset, THE Skia_Renderer SHALL apply the corresponding color matrix and display the result in real-time with maximum 33 milliseconds latency
2. WHEN a user adjusts a brightness slider, THE Skia_Renderer SHALL update the image brightness between -1.0 and 1.0 with live preview
3. WHEN a user adjusts a blur slider, THE Skia_Renderer SHALL apply Gaussian blur between 0 and 20 pixels radius
4. WHEN a user adjusts a vignette slider, THE Skia_Renderer SHALL apply a radial gradient mask with opacity between 0.0 and 1.0
5. WHEN the SwipeMosaic_App applies multiple effects to a Slot, THE Skia_Renderer SHALL composite the effects in the order: color matrix, blur, vignette

### Requirement 9: Text Editing and Styling

**User Story:** As a user, I want to add and style text on my collage, so that I can include captions, titles, or messages.

#### Acceptance Criteria

1. WHEN a user creates a text Layer, THE Canvas_Editor SHALL provide access to at least 8 offline font families
2. WHEN a user adjusts letter spacing, THE Canvas_Editor SHALL modify spacing between -5 pixels and 20 pixels
3. WHEN a user applies a gradient fill to text, THE Skia_Renderer SHALL render the text with the specified gradient shader
4. WHEN a user adds a shadow to text, THE Skia_Renderer SHALL render the shadow with configurable offset, blur, and color
5. WHEN a user selects a text style preset, THE Canvas_Editor SHALL apply predefined font size, weight, and spacing values

### Requirement 10: Undo and Redo System

**User Story:** As a user, I want to undo and redo my actions, so that I can experiment freely and correct mistakes.

#### Acceptance Criteria

1. WHEN a user modifies a Collage_Project, THE History_Manager SHALL record the action with a compact payload representation
2. WHEN a user performs a swipe gesture from the left edge of the screen, THE History_Manager SHALL undo the most recent action and update the Canvas_Editor
3. WHEN a user performs a swipe gesture from the right edge of the screen, THE History_Manager SHALL redo the most recently undone action
4. WHEN the History_Manager stores more than 50 actions, THE History_Manager SHALL compress older entries into snapshot representations
5. WHEN no actions remain to undo, THE SwipeMosaic_App SHALL disable the undo gesture and visual indicator

### Requirement 11: Auto-Save and Project Persistence

**User Story:** As a user, I want my work to be saved automatically, so that I don't lose progress if the app closes unexpectedly.

#### Acceptance Criteria

1. WHEN a user modifies a Collage_Project, THE SwipeMosaic_App SHALL trigger an auto-save operation after 2 seconds of inactivity
2. WHEN the SwipeMosaic_App saves a Collage_Project, THE SwipeMosaic_App SHALL write the project JSON to the file system with atomic write operations
3. WHEN the SwipeMosaic_App launches, THE SwipeMosaic_App SHALL load the project index from MMKV_Store within 100 milliseconds
4. WHEN a save operation fails, THE SwipeMosaic_App SHALL retry up to 3 times with exponential backoff
5. WHEN a Collage_Project is saved, THE SwipeMosaic_App SHALL generate and store a thumbnail preview image at 400x400 pixels

### Requirement 12: Export and Sharing

**User Story:** As a user, I want to export my finished collage to my photo library, so that I can share it or use it elsewhere.

#### Acceptance Criteria

1. WHEN a user initiates export, THE Skia_Renderer SHALL render the Collage_Project at the specified resolution up to 8000x8000 pixels for Pro_Version users
2. WHEN the Skia_Renderer completes rendering, THE SwipeMosaic_App SHALL save the image to Photo_Library in the "SwipeMosaic" album
3. WHEN export completes successfully, THE SwipeMosaic_App SHALL display a confetti particle animation and trigger haptic feedback
4. WHEN a free-tier user exports a Collage_Project, THE Skia_Renderer SHALL include a watermark in the bottom-right corner unless Pro_Version is active
5. WHEN a user selects "Share" after export, THE SwipeMosaic_App SHALL present the iOS system share sheet with the exported image

### Requirement 13: Background and Canvas Styling

**User Story:** As a user, I want to customize the canvas background and borders, so that I can create cohesive designs.

#### Acceptance Criteria

1. WHEN a user selects a solid color background, THE Skia_Renderer SHALL fill the canvas with the specified color
2. WHEN a user selects a gradient background, THE Skia_Renderer SHALL render a linear or radial gradient with the specified colors and angle
3. WHEN a user adjusts canvas corner radius, THE Skia_Renderer SHALL apply the radius between 0 and 100 pixels to all Slots
4. WHEN a user adjusts spacing between Slots, THE Canvas_Editor SHALL update the layout with spacing between 0 and 50 pixels
5. WHEN a user adds a canvas border, THE Skia_Renderer SHALL render a border with configurable width and color around the entire canvas

### Requirement 14: Theme and Appearance

**User Story:** As a user, I want to choose a visual theme for the app interface, so that I can use it comfortably in different lighting conditions.

#### Acceptance Criteria

1. WHEN a user selects a theme in Settings, THE SwipeMosaic_App SHALL apply the theme colors, shadows, and typography across all screens within 200 milliseconds
2. WHEN the SwipeMosaic_App launches, THE SwipeMosaic_App SHALL load the user's theme preference from MMKV_Store and apply it before displaying the first screen
3. THE SwipeMosaic_App SHALL provide exactly 4 theme options: Light, Dark, Solar, and Mono
4. WHEN a theme is applied, THE SwipeMosaic_App SHALL ensure text contrast ratios meet WCAG AA standards for readability
5. WHEN the system is in Dark Mode, THE SwipeMosaic_App SHALL default to the Dark theme on first launch

### Requirement 15: Gesture Configuration

**User Story:** As a user, I want to customize gesture behavior, so that the app responds according to my preferences.

#### Acceptance Criteria

1. WHEN a user enables edge-swipe undo/redo in Settings, THE Gesture_Handler SHALL activate swipe detection on screen edges
2. WHEN a user disables edge-swipe undo/redo in Settings, THE Gesture_Handler SHALL deactivate edge swipe detection and rely only on toolbar buttons
3. WHEN a user adjusts gesture sensitivity, THE Gesture_Handler SHALL modify the distance threshold for gesture recognition between 50% and 150% of default values
4. WHEN a user enables haptic feedback in Settings, THE SwipeMosaic_App SHALL trigger haptic responses for confirmations, selections, and errors
5. WHEN a user disables haptic feedback in Settings, THE SwipeMosaic_App SHALL suppress all haptic responses

### Requirement 16: In-App Purchases and Pro Features

**User Story:** As a user, I want to unlock premium features through a one-time purchase, so that I can access advanced capabilities without recurring fees.

#### Acceptance Criteria

1. WHEN a user taps "Unlock Pro" on the Paywall screen, THE IAP_System SHALL initiate a purchase transaction for the "com.swipemosaic.pro" product
2. WHEN a purchase completes successfully, THE IAP_System SHALL store the Pro_Version status in MMKV_Store and unlock all premium features immediately
3. WHEN a user taps "Restore Purchases", THE IAP_System SHALL query StoreKit for previous purchases and restore Pro_Version status if found
4. WHEN Pro_Version is active, THE SwipeMosaic_App SHALL remove watermarks from exports and enable 8K resolution export
5. WHEN a purchase fails, THE IAP_System SHALL display a user-friendly error message and allow retry

### Requirement 17: Localization and Language Support

**User Story:** As a user, I want to use the app in my preferred language, so that I can understand all interface elements and instructions.

#### Acceptance Criteria

1. WHEN the SwipeMosaic_App launches, THE SwipeMosaic_App SHALL detect the system language and apply the corresponding localization if available
2. THE SwipeMosaic_App SHALL support exactly 10 languages: English, Russian, Spanish, German, French, Portuguese, Japanese, Chinese, Korean, and Ukrainian
3. WHEN a user changes the language in Settings, THE SwipeMosaic_App SHALL reload all UI text in the selected language within 300 milliseconds
4. WHEN a requested language is not available, THE SwipeMosaic_App SHALL fall back to English as the default language
5. WHEN displaying numeric values, THE SwipeMosaic_App SHALL format numbers according to the selected locale conventions

### Requirement 18: Accessibility Support

**User Story:** As a user with accessibility needs, I want the app to support assistive technologies, so that I can use it effectively.

#### Acceptance Criteria

1. WHEN VoiceOver is enabled, THE SwipeMosaic_App SHALL provide descriptive labels for all interactive elements
2. WHEN a user enables Dynamic Type, THE SwipeMosaic_App SHALL scale text sizes according to the system setting between 50% and 200%
3. WHEN Reduce Motion is enabled, THE SwipeMosaic_App SHALL disable complex animations and use simple fade transitions
4. WHEN a user navigates with VoiceOver, THE SwipeMosaic_App SHALL maintain logical focus order through all screens
5. WHEN high contrast mode is active, THE SwipeMosaic_App SHALL ensure all UI elements meet enhanced contrast requirements

### Requirement 19: Performance and Memory Management

**User Story:** As a user with an older device, I want the app to run smoothly, so that I can create collages without lag or crashes.

#### Acceptance Criteria

1. WHEN the Canvas_Editor renders content, THE Skia_Renderer SHALL maintain at least 60 frames per second during pan and zoom operations
2. WHEN the SwipeMosaic_App imports an image, THE SwipeMosaic_App SHALL downscale images exceeding the target slot resolution to conserve memory
3. WHEN the SwipeMosaic_App receives a memory warning, THE SwipeMosaic_App SHALL clear the LRU cache and reduce preview quality within 500 milliseconds
4. WHEN the Canvas_Editor has more than 20 Slots, THE Skia_Renderer SHALL disable real-time shadows during viewport transformations
5. WHEN the SwipeMosaic_App stores cached images, THE SwipeMosaic_App SHALL limit total cache size to 200 megabytes

### Requirement 20: Privacy and Data Security

**User Story:** As a privacy-conscious user, I want all my data to remain on my device, so that I can trust the app with my personal photos.

#### Acceptance Criteria

1. THE SwipeMosaic_App SHALL NOT transmit any user data, images, or analytics to external servers
2. WHEN the SwipeMosaic_App requests Photo Library access, THE SwipeMosaic_App SHALL display a clear explanation of why the permission is needed
3. WHEN a user denies Photo Library access, THE SwipeMosaic_App SHALL allow continued use with manual file selection
4. THE SwipeMosaic_App SHALL store all Collage_Project data in the app's sandboxed Documents directory
5. WHEN iCloud Backup is enabled, THE SwipeMosaic_App SHALL include project files in backup but exclude cache directories

### Requirement 21: Error Handling and Recovery

**User Story:** As a user, I want the app to handle errors gracefully, so that I don't lose work or experience confusing failures.

#### Acceptance Criteria

1. WHEN the SwipeMosaic_App encounters a corrupted project file, THE SwipeMosaic_App SHALL display an error message and offer to restore from the most recent valid backup
2. WHEN a file system operation fails, THE SwipeMosaic_App SHALL retry the operation up to 3 times before displaying an error
3. WHEN the Skia_Renderer fails to render a Collage_Project, THE SwipeMosaic_App SHALL log the error and display a user-friendly message with recovery options
4. WHEN the SwipeMosaic_App detects unsaved changes during navigation, THE SwipeMosaic_App SHALL prompt the user to save or discard changes
5. WHEN an IAP transaction is interrupted, THE IAP_System SHALL restore the transaction state on next launch

### Requirement 22: Stickers and Decorative Elements

**User Story:** As a user, I want to add stickers and decorative shapes to my collage, so that I can personalize my designs.

#### Acceptance Criteria

1. WHEN a user browses the stickers library, THE SwipeMosaic_App SHALL display at least 30 sticker options organized by category
2. WHEN a user drags a sticker onto the canvas, THE Canvas_Editor SHALL create a new Layer with the sticker positioned at the drop location
3. WHEN a user applies a tint to a sticker, THE Skia_Renderer SHALL recolor the sticker using the specified color while preserving alpha channel
4. WHEN a user adds a shape Layer, THE Canvas_Editor SHALL provide options for rectangle, circle, star, and heart shapes
5. WHEN Pro_Version is active, THE SwipeMosaic_App SHALL unlock at least 50 additional premium stickers

### Requirement 23: Template Smart Fill Algorithm

**User Story:** As a user, I want templates to intelligently match photos to slots, so that my collages look balanced without manual adjustment.

#### Acceptance Criteria

1. WHEN the SwipeMosaic_App performs smart fill, THE SwipeMosaic_App SHALL rank photos by orientation and match them to Slots with similar aspect ratios
2. WHEN a photo's aspect ratio differs from its assigned Slot by more than 0.3, THE SwipeMosaic_App SHALL apply intelligent cropping to minimize content loss
3. WHEN fewer photos are available than Slots, THE SwipeMosaic_App SHALL fill available Slots and leave remaining Slots empty
4. WHEN smart fill completes, THE SwipeMosaic_App SHALL position each image using fit-to-cover mode by default
5. WHEN the user has insufficient photos for a template, THE SwipeMosaic_App SHALL display a message indicating how many additional photos are needed

### Requirement 24: Magnetic Alignment and Guides

**User Story:** As a user, I want visual guides to help me align elements precisely, so that I can create professional-looking layouts.

#### Acceptance Criteria

1. WHEN a user drags a Slot or Layer within 8 pixels of another element's edge, THE Canvas_Editor SHALL display a colored alignment guide line
2. WHEN a user drags a Slot or Layer within 8 pixels of the canvas center, THE Canvas_Editor SHALL display center alignment guides
3. WHEN an alignment guide is active, THE Gesture_Handler SHALL snap the dragged element to the aligned position
4. WHEN a user enables the grid overlay in Settings, THE Canvas_Editor SHALL display a rule-of-thirds or golden ratio grid
5. WHEN a user performs a triple-tap on the canvas, THE Canvas_Editor SHALL toggle the visibility of all alignment guides

### Requirement 25: Export Configuration

**User Story:** As a user, I want to control export settings, so that I can optimize output for my intended use case.

#### Acceptance Criteria

1. WHEN a user opens export settings, THE SwipeMosaic_App SHALL provide options for JPEG and PNG formats
2. WHEN a user selects JPEG format, THE SwipeMosaic_App SHALL provide a quality slider between 60% and 100%
3. WHEN a user selects PNG format, THE Skia_Renderer SHALL export with lossless compression
4. WHEN Pro_Version is active, THE SwipeMosaic_App SHALL allow export resolutions up to 8000x8000 pixels
5. WHEN Pro_Version is not active, THE SwipeMosaic_App SHALL limit export resolution to 3000x3000 pixels

### Requirement 26: Project Versioning and Migration

**User Story:** As a user, I want my projects to remain compatible across app updates, so that I don't lose access to my work.

#### Acceptance Criteria

1. WHEN the SwipeMosaic_App loads a Collage_Project, THE SwipeMosaic_App SHALL validate the project version number
2. WHEN a project version is older than the current version, THE SwipeMosaic_App SHALL apply migration transformations to update the data structure
3. WHEN a migration fails, THE SwipeMosaic_App SHALL preserve the original project file and display an error message
4. WHEN the SwipeMosaic_App saves a Collage_Project, THE SwipeMosaic_App SHALL include the current version number in the project metadata
5. WHEN a project version is newer than supported, THE SwipeMosaic_App SHALL display a message prompting the user to update the app

### Requirement 27: Splash Screen Animation Performance

**User Story:** As a user, I want the splash screen to be visually impressive without causing delays, so that I can start using the app quickly.

#### Acceptance Criteria

1. WHEN the splash animation renders, THE Skia_Renderer SHALL maintain at least 60 frames per second throughout the animation
2. WHEN the splash animation includes particle effects, THE Skia_Renderer SHALL limit particle count to 32 to ensure performance
3. WHEN the splash animation completes, THE SwipeMosaic_App SHALL transition to the next screen within 200 milliseconds
4. WHEN Reduce Motion is enabled, THE SwipeMosaic_App SHALL replace the complex splash animation with a simple fade-in of the logo
5. WHEN the splash screen is displayed, THE SwipeMosaic_App SHALL preload essential resources in the background

### Requirement 28: Bottom Sheet Interaction

**User Story:** As a user, I want to access tools through a bottom sheet, so that I can keep the canvas visible while making adjustments.

#### Acceptance Criteria

1. WHEN a user swipes up on the bottom sheet, THE SwipeMosaic_App SHALL expand the sheet to half-screen or full-screen height with spring animation
2. WHEN a user swipes down on the bottom sheet, THE SwipeMosaic_App SHALL collapse the sheet to the minimized state
3. WHEN the bottom sheet is expanded, THE SwipeMosaic_App SHALL apply a semi-transparent blur effect to the canvas background
4. WHEN a user taps outside the bottom sheet while expanded, THE SwipeMosaic_App SHALL collapse the sheet to minimized state
5. WHEN the bottom sheet contains tabs, THE SwipeMosaic_App SHALL allow horizontal swiping to switch between tabs

### Requirement 29: Font Management

**User Story:** As a user, I want access to quality fonts for text layers, so that I can create professional-looking typography.

#### Acceptance Criteria

1. THE SwipeMosaic_App SHALL include at least 8 offline font families with appropriate licensing
2. WHEN a user selects a font, THE Canvas_Editor SHALL apply the font to the selected text Layer immediately
3. WHEN Pro_Version is active, THE SwipeMosaic_App SHALL unlock at least 12 additional premium fonts
4. WHEN the SwipeMosaic_App renders text, THE Skia_Renderer SHALL apply subpixel antialiasing for smooth appearance
5. WHEN a font file is missing or corrupted, THE SwipeMosaic_App SHALL fall back to the system default font and log the error

### Requirement 30: Haptic Feedback Integration

**User Story:** As a user, I want tactile feedback for my actions, so that the app feels responsive and confirms my interactions.

#### Acceptance Criteria

1. WHEN a user completes an action successfully, THE SwipeMosaic_App SHALL trigger a light haptic feedback pulse
2. WHEN a user encounters an error or invalid action, THE SwipeMosaic_App SHALL trigger a notification haptic pattern
3. WHEN a user scrolls through a slider with snap points, THE SwipeMosaic_App SHALL trigger a selection haptic at each snap position
4. WHEN a user enables magnetic alignment, THE SwipeMosaic_App SHALL trigger a light haptic when snapping occurs
5. WHEN haptic feedback is disabled in Settings, THE SwipeMosaic_App SHALL suppress all haptic responses
