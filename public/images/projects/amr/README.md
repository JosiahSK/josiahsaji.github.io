# Autonomous Mobile Robot (AMR) Platform

Photographs, mechanical views, and simulation captures of the autonomous mobile robot platform.

## Canonical Path
`public/images/projects/amr/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `chassis.jpg`).
Hardware photographs, mechanical captures, and simulation screen captures must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & main platform view |
| `front-view.jpg` | Front view | Front chassis, bumper profile, and sensor mounting plate |
| `chassis.jpg` | Chassis | Mechanical chassis assembly, drive wheels, and structural frame |
| `gazebo-simulation.jpg` | Gazebo Simulation (Software) | Simulation capture: Gazebo simulation environment with differential-drive plugin (software simulation, not physical hardware) |
| `navigation-rviz.jpg` | Navigation & RViz (Software) | Simulation/Visualization capture: RViz2 coordinate transforms and simulated laser scan stream (visualization interface) |
| `electronics.jpg` | Electronics | Compute board, motor driver interfaces, and power distribution |
| `testing.jpg` | Testing | Teleoperation and velocity command subscription testing |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
