# Robotics Workshops & Educational Sessions

Photographs from hands-on engineering workshops in ROS 2, micro-ROS, and mobile robotics.

## Canonical Path
`public/images/projects/robotics-workshops/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `session-presentation.jpg`).
Session photographs and classroom captures must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & workshop banner |
| `lab-demonstration.jpg` | Lab Demonstration | Live robot hardware demonstration to attendees |
| `hands-on-robotics.jpg` | Hands-on Activity | Participants wiring motor drivers and flashing microcontrollers |
| `software-tutorial.jpg` | Software Tutorial | Screen capture of live ROS 2 node programming tutorial |
| `group-photo.jpg` | Workshop Group | Concluding session group photograph with student prototypes |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
