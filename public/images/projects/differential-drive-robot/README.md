# Differential-Drive Mobile Robot

Photographs of differential-drive chassis, motor controllers, and odometry systems.

## Canonical Path
`public/images/projects/differential-drive-robot/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `chassis.jpg`).
Hardware photographs and testing captures must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & platform overview |
| `front-view.jpg` | Front view | Front profile and caster wheel arrangement |
| `chassis.jpg` | Chassis | Drive motor placement and wheel assembly |
| `microcontroller.jpg` | Microcontroller Board | Embedded processor board and interface headers |
| `electronics.jpg` | Electronics | Motor driver circuit and power wiring |
| `testing.jpg` | Testing | Drive motor velocity response and dead reckoning testing |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
