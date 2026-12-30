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
| `utils/scroller.js` | Moves a scrolling area: eased for a wheel notch, at once for a touchpad, momentum for a flick |
| `hooks/` | Navigation state, address bar, layout size, swipe, arrow keys, scrolling |
| `ControlRoom.js` | Puts it together |
| `ControlRoomPanel.js` | One screen: frame, scrolling, side-panel click cover |
| `ControlRoomArrows.js`, `ControlRoomIndicators.js` | Arrows and dots |
| `control-room.css` | Styles, including narrower section layouts inside a panel |

The menu is `components/navigation/NavBar.js`, which reads its buttons from the registry.

## Scrolling

The page never scrolls. `useScrollForwarding.js` sends the wheel, the keyboard and fingers to the panel
in front, from the moment a turn starts. While the Developer ID card is open they go to the card.

All wheel events are handled by that hook, over the panel too: the browser ties a scroll gesture to the
area it started on, so after a turn it would keep moving the screen just left.
Fingers on the panel itself scroll it the ordinary way.

Left to the browser: zoom, sideways scrolling, inner areas that can still scroll, and dialogs.
Sensitivity and easing are under "Scrolling" in `controlRoomSettings.js`.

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
Links in the Developer ID card point to `about`, `projects` and `skills-section`; change `sections/intro/Intro.js`
if you remove one. The card itself is not a panel; see `../developer-id/README.md`.

## Fitting a section into a panel

Each screen's scrolling area is a size container named `control-panel`, so a section can respond to the
panel's real width and height instead of the window's:

    @container control-panel (min-width: 660px) and (max-height: 850px) { ... }

`100cqh` is the panel's height. These rules sit at the end of each section's own CSS file;
the shared heading and spacing rules are under "Fitting the panel" in `control-room.css`.
`--body-leading` sets paragraph line height and `--body-size` paragraph size, for all screens alike.
Anything that does not fit still scrolls. Do not hide overflow to make it fit.

Technical Demos & Assets shows one part at a time (`DemoTabs.js`). All three stay loaded, so the
score, video choice and gallery are kept; the hidden ones are paused.

## A section with timers or video

`usePanelActive()` (in `src/shared/PanelActiveContext.js`) is `false` while the panel is not in front,
or the card is over it.
Videos are paused automatically.
