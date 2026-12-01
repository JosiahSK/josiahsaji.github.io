# ROS 2 Quadruped Locomotion Framework

Photographs of the physical quadruped prototype, leg linkages, and joint test bench.

## Canonical Path
`public/images/projects/quadruped-robot/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `leg-mechanism.jpg`).
Hardware photographs, mechanical captures, and test stand photos must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & full prototype view |
| `leg-mechanism.jpg` | Leg Mechanism | 3-DOF leg linkage assembly and coaxial servo layout |
| `kinematics-test.jpg` | Kinematics Verification | Test stand fixture for analytical inverse kinematics verification |
| `gait-execution.jpg` | Gait Execution | Trot and crawl gait cycle stability testing |
| `chassis-top.jpg` | Chassis & Electronics | Upper chassis compartment showing controller and power wiring |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
