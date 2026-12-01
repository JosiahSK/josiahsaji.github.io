# Agricultural Tilling Robot Prototype

Photographs of the field-tested agricultural robotic platform, chassis, and mechanical tilling implement.

## Canonical Path
`public/images/projects/tilling-robot/`

## Required Format: `.jpg`
The automatic image loader resolves `.jpg` files (e.g. `overview.jpg`, `tool-mechanism.jpg`).
Field photographs, mechanism captures, and hardware views must use the `.jpg` extension when placed in this directory.

## Expected Image Filenames & Views

| Filename | Perspective / View | Role in Portfolio |
|:---|:---|:---|
| `overview.jpg` | Overview | Primary card thumbnail & full prototype view |
| `tool-mechanism.jpg` | Tool Mechanism | Rotary tilling blades and custom furrowing attachment |
| `chassis.jpg` | Chassis Frame | Heavy-duty welded steel chassis and high-traction rear drive wheels |
| `power-subsystem.jpg` | Electronics & Power | 24V-class LiFePO4 battery enclosure and motor drivers |
| `field-testing.jpg` | Field Testing | Field traversal and soil preparation demonstration in agricultural soil |

## Integration Behavior
1. **Project Card Thumbnail**: `overview.jpg` is automatically resolved and rendered as the primary thumbnail on the project card.
2. **Detail Gallery**: All images defined above are displayed in the interactive project photograph gallery.
3. **Full-Resolution Lightbox**: Clicking any image opens the high-resolution lightbox modal with zoom and aspect ratio preservation.
4. **Missing Images**: If a file is not yet placed in this folder, the portfolio displays an authentic Windows XP camera placeholder icon with zero broken image symbols.
5. **GitHub Pages**: Image URLs are automatically resolved via `withBasePath()` to work seamlessly under repository subpaths.
