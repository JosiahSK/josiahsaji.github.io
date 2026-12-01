# NIVA — Wearable Fall Detection System

Photographs, hardware captures, and test documentation for the NIVA wearable fall detection system.

## Canonical Path
`public/images/projects/niva/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `prototype.jpg`).
Hardware photographs, sensor module views, and test captures must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & complete wearable prototype assembly |
| `prototype.jpg` | Prototype | Compact wearable form-factor enclosure and strap mounting |
| `esp32-c3.jpg` | Microcontroller Board | ESP32-C3 RISC-V board running real-time fall detection algorithm |
| `mpu6050.jpg` | IMU Sensor | MPU6050 6-axis motion tracking sensor (accelerometer & gyroscope via I2C) |
| `electronics.jpg` | Electronics | Sensor interconnect wiring, power management, and active buzzer driver |
| `web-interface.jpg` | Web Interface | Web monitoring interface demonstrating Wi-Fi telemetry and alert states |
| `fall-detection-test.jpg` | Fall Detection Test | Bench testing of acceleration threshold spike detection and buzzer activation |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
