# ROS 2 Jazzy 2WD Differential-Drive Teaching Robot

Photographs, hardware views, and simulation captures documenting the educational 2WD mobile robotics platform.

## Canonical Path
`public/images/projects/ros2-mobile-robot/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `chassis.jpg`).
Hardware photographs, bench captures, and simulation screen captures must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & robot platform overview |
| `front-view.jpg` | Front view | Front elevation with caster wheel and sensor mounting plate |
| `chassis.jpg` | Chassis | 300 x 200 x 80 mm chassis plate with 65 mm drive wheels |
| `gazebo-simulation.jpg` | Gazebo Simulation (Software) | Simulation capture: Gazebo simulation world and differential-drive plugin validation (software simulation, not physical hardware) |
| `navigation-rviz.jpg` | RViz2 Visualization (Software) | Simulation/Visualization capture: RViz2 coordinate transforms (TF tree) and 2D laser scan display (software visualization) |
| `electronics.jpg` | Electronics | Motor driver wiring, logic power supply, and controller board |
| `testing.jpg` | Testing | cmd_vel teleoperation subscription and velocity response testing |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
