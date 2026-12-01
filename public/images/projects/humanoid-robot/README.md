# Humanoid Robot Platform

Photographs of bipedal humanoid robotics structures, actuators, and control modules.

## Canonical Path
`public/images/projects/humanoid-robot/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `leg-structure.jpg`).
Hardware photographs and testing captures must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & full structure view |
| `torso.jpg` | Torso Assembly | Upper torso mechanical frame and electronics housing |
| `leg-structure.jpg` | Leg Mechanism | Bipedal multi-DOF leg linkages and joint actuation |
| `actuators.jpg` | Actuators | Joint servo actuators and torque transmission linkages |
| `electronics.jpg` | Controller Electronics | Central microcontroller and power distribution board |
| `testing.jpg` | Joint Testing | Single-joint motion tests and kinematics calibration |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
