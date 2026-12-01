# SLAM and LiDAR Mapping System

Photographs, sensor close-ups, and mapping captures of LiDAR sensors and SLAM systems.

## Canonical Path
`public/images/projects/slam-and-lidar/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `lidar-sensor.jpg`).
Hardware photographs and software mapping captures must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & sensor rig overview |
| `lidar-sensor.jpg` | LiDAR Sensor | RPLiDAR sensor unit and optical scanning head |
| `mounting-rig.jpg` | Mounting Rig | Mobile chassis mount plate and vibration dampeners |
| `occupancy-grid.jpg` | Occupancy Grid (Software) | Software mapping capture: SLAM Toolbox generated 2D costmap/grid |
| `rviz-pointcloud.jpg` | Point Cloud / Laser Scan (Software) | Visualization capture: RViz2 visualization of laser scan array |
| `testing.jpg` | Loop Closure Testing | Loop closure and mapping consistency verification in structured corridor |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
