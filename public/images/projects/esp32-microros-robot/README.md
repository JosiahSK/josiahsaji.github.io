# ESP32 micro-ROS Wi-Fi Differential-Drive Robot

Photographs of the embedded ESP32 microcontroller, micro-ROS firmware setup, and mobile base.

## Canonical Path
`public/images/projects/esp32-microros-robot/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `microcontroller.jpg`).
Microcontroller close-ups, circuit wiring, and test captures must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & complete assembled robot |
| `front-view.jpg` | Front view | Compact front profile with caster wheel |
| `chassis.jpg` | Chassis | Drive motor mountings and battery bay |
| `microcontroller.jpg` | Microcontroller Board | Close-up of ESP32 board and breadboard/shield wiring |
| `electronics.jpg` | Electronics | 4-pin PWM motor driver circuit and GPIO wiring (Left: GPIO 25 fwd, 26 rev; Right: GPIO 27 fwd, 14 rev) |
| `testing.jpg` | Testing | micro-ROS Wi-Fi agent ping and 500 ms application-level software command-timeout motor cutoff verification (zero PWM duty cycle commanded in main loop when command age exceeds 500 ms) |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
