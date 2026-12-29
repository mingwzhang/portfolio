# Control room

The sections are screens in a ring around the visitor. The ring turns; the visitor stays put.
The section components are the same ones the scrolling page used.

## Files

| File | What it does |
| --- | --- |
| `config/panelRegistry.js` | Which panels exist, their order and menu names |
| `config/controlRoomSettings.js` | Size, spacing, look, speed, switches, narrow-screen changes |
| `utils/panelGeometry.js` | Layout maths |
| `utils/rotationMath.js` | Short way round, wrap, which panels to draw |
| `hooks/` | Navigation state, address bar, layout size, swipe, arrow keys, scrolling from outside the panel |
| `ControlRoom.js` | Puts it together |
| `ControlRoomPanel.js` | One screen: frame, scrolling, side-panel click cover |
| `ControlRoomArrows.js`, `ControlRoomIndicators.js` | Arrows and dots |
| `control-room.css` | Styles, including narrower section layouts inside a panel |

The menu is `components/navigation/NavBar.js`, which reads its buttons from the registry.

## Geometry

The panels form a regular polygon seen from inside.

    angle  = 360 / number of panels
    radius = (panel width + gap) / (2 * tan(angle / 2))

The middle panel lies flat on the screen, so it is drawn at its real size and stays sharp.
Each panel is turned round a point `radius` in front of the screen. The ring turns by the same rule.
Use at least four panels.

## Panels

- **Add:** import the component in `panelRegistry.js` and add `{ id, title, component, enabled: true }`.
  Give the component a `<section className="portfolio-section">` so it gets the usual spacing.
- **Remove or hide:** delete the entry, or set `enabled: false`.
- **Rearrange:** move the entry.
- **Style one panel:** add `settings`, for example `settings: { borderColor: "#ffd27a" }`.
  Allowed: `borderColor`, `borderWidth`, `glowSize`, `panelBackground`, `adjacentPanelOpacity`, `adjacentPanelBrightness`.

Menu buttons, dots, angles, addresses (`#id`) and arrows follow the registry.
Links in the introduction point to `about`, `projects` and `skills-section`; change `Intro.js` if you remove one.

## A section with timers or video

`usePanelActive()` (in `src/shared/PanelActiveContext.js`) is `false` while the panel is not in front.
Videos are paused automatically.
