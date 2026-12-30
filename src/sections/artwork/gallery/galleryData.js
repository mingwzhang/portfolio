// Gallery images and captions, grouped by category.

const asset = (path) => `${process.env.PUBLIC_URL}/img/gallery/${path}`;

// The viewer's buttons show a small still of each picture, kept in thumbs/items and named
// after its path (2D/Enemy/pig.gif is 2D-Enemy-pig.webp). Without one the picture itself is used.
const picture = (path, description) => ({
  src: asset(path),
  thumb: asset(`thumbs/items/${path.replace(/\.\w+$/, "").replace(/\//g, "-")}.webp`),
  description,
});
const image2D = (path, description) => picture(`2D/${path}`, description);

// An entry with a name shows it on its button; entries with a group are listed
// under that group. "pixels" is the width of the art in its own pixels, so it
// can be enlarged by whole steps and stay sharp.
const animation = (name, path, description) => ({ ...image2D(path, description), name });
const boss = (group, pixels) => (name, file, description) => ({
  ...animation(name, `Boss/${group}/${group.toLowerCase()}_${file}.gif`, description),
  group,
  pixels,
});
const yeti = boss("Yeti", 80);

// The character's frames are 128 of its own pixels square, mostly empty. "view" is
// the part to show: [left, top, width, height]. Idle, run and the ground combo share
// one, so the character stays the same size between them.
const close = [9, 2, 113, 91];
const komachi = (name, file, description, view = close) => ({
  ...animation(name, `Animation/${file}.gif`, description),
  pixels: 128,
  view,
});
const wyvern = boss("Wyvern", 200);

export const categories2D = {
  "Boss Animations": [
    yeti("Ground slam", "ground_slam", "Overhead windup, two-arm slam and recovery"),
    yeti("Idle", "idle", "Breathing idle stance"),
    yeti("Walk", "walk", "Heavy walk cycle"),
    yeti("Roar windup", "roar_windup", "Rise and forward lean into a roar"),
    yeti("Roar", "roar", "Looping roar while leaning in"),
    yeti("Slam windup", "slam_windup", "Crouch into raised arms as a warning before the slam"),
    yeti("Slam hold", "slam_hold", "Arms held overhead while roaring, extending the warning"),
    yeti("Claw swipe", "claw_swipe", "One-claw windup, sweeping strike and recovery"),
    yeti("Double swipe", "double_swipe", "Two-claw windup, sweeping strike and recovery"),
    wyvern("Side flight", "side_flight", "Wing flap cycle seen from the side"),
    wyvern("Top flight", "top_flight", "Wing flap cycle seen from above"),
    wyvern("Top roar", "top_roar", "Flight seen from above with the jaws opening"),
    wyvern("View change", "view_change", "Flight turning from side view to top view and back"),
    wyvern("Front roar", "front_roar", "Turn to face forward, followed by a shaking roar"),
    wyvern("Tornado", "tornado", "Looping tornado form"),
    wyvern("Tornado burst", "tornado_burst", "Tornado breaking into wind rings to reveal the wyvern"),
  ],
  // One set for each character, so the same one never shows up on two cards.
  "Character Animations": [
    komachi("Idle", "komachi_pose", "Idle stance with subtle aura animation"),
    komachi("Run", "komachi_run", "Running animation for movement or chasing"),
    komachi(
      "Ground combo",
      "komachi_attacklist_melee",
      "Ground melee combo animations with multiple possible transition paths",
    ),
    komachi(
      "Air combo",
      "komachi_attacklist_aerial",
      "Mid-air combo animations with multiple possible transition orders",
      [0, 0, 128, 128],
    ),
  ],
  "Player Sprites": [
    animation("Sprite preview", "SpriteSheets/character_example.gif", "Quick preview of the sprite in motion"),
    animation(
      "Sprite sheet",
      "SpriteSheets/character_spritesheet.png",
      "Full player animation sheet I drew, with frames for movement and combat",
    ),
  ],
  "Enemy Sprites": [
    image2D("Enemy/enemy_dark1.gif", "Corrupted creature"),
    image2D("Enemy/enemy_dark2.gif", "Gazer-type eyeball"),
    image2D("Enemy/enemy_pig.gif", "Charging boar"),
    image2D("Enemy/enemy_slime.gif", "Idle slime"),
  ],
  "Props & Environments": [
    image2D("Props/Props.png", "Various props I drew for level decoration and hazards, each made as separate assets"),
  ],
  "Tilesets & Tilemaps": [
    image2D(
      "TerrainTilemap/Terrain_Tilesheet.png",
      "Tile sheet I drew containing a clean grass terrain style and an alternate corrupted style for visual contrast",
    ),
    image2D("TerrainTilemap/Terrain_InGame.png", "Example of the clean grassy tile style applied in-game"),
    image2D(
      "TerrainTilemap/TerrainCorrupted_InGame.png",
      "Example of the corrupted tile style in use, showing a more chaotic look",
    ),
  ],
};

// Text shown in the viewer for a category, and for each group inside one.
export const categoryNotes = {
  "Boss Animations":
    "I designed and animated two pixel-art bosses for a team game project, focusing on distinct movement patterns, attack anticipation, and visual feedback to help players recognize incoming attacks.",
};
export const groupNotes = {
  Yeti: "A heavy melee boss featuring exaggerated windups, sweeping attacks, ground slams, and recovery animations.",
  Wyvern:
    "A flying boss featuring directional flight, changing perspectives, wing movement, and tornado transformation effects.",
};

// The preview cards: a still, and for animated work a moving version shown on hover.
// Both are 480 x 300 and cut from the artwork above.
const card = (name, moving = true) => ({
  still: asset(`thumbs/cards/${name}.webp`),
  moving: moving ? asset(`thumbs/cards/${name}-moving.webp`) : null,
});

export const previews = {
  "Boss Animations": card("boss"),
  "Character Animations": card("character"),
  "Player Sprites": card("player"),
  "Enemy Sprites": card("enemy"),
  "Props & Environments": card("props", false),
  "Tilesets & Tilemaps": card("tileset", false),
  "Modular Marble Race": card("marble"),
  "Interactive Piano": card("piano"),
  "Ring Toss": card("ringtoss"),
  "Sea Slugs": card("seaslug"),
  Terrain: card("terrain", false),
  "Mars Rover": card("rover"),
};

const image3D = (path, description) => picture(`3D/${path}`, description);

export const categories3D = {
  "Modular Marble Race": [
    image3D("MarbleRace/3D_MarbleRace_Model.png", "Modular VR marble race model built with detachable components."),
    image3D("MarbleRace/3D_MarbleRace_Parts.png", "Individual marble race segments for flexible assembly."),
    image3D("MarbleRace/VR_MarbleRace_Display1.webp", "Runtime physics test of marbles moving through the track."),
    image3D("MarbleRace/VR_MarbleRace_Display2.webp", "Alternate marble path demonstration using the modular pieces."),
  ],
  "Interactive Piano": [
    image3D("Piano/VR_Piano.webp", "Interactive VR piano system detecting hand proximity."),
    image3D("Piano/VR_Piano_Hand.png", "Hand collider and finger joint spheres for key detection."),
  ],
  "Ring Toss": [
    image3D("RingToss/VR_RingToss.webp", "Ring toss interaction using real-time physics and collision."),
  ],
  "Sea Slugs": [
    image3D("SeaSnail/3D_SeaSnail_Model.png", "Modelling from a reference photo, with the UV layout."),
    image3D("SeaSnail/3D_SeaSnail_Outline.png", "Bone and symmetry layout used for rigging."),
    image3D("SeaSnail/3D_SeaSnail_Animation.webp", "Idle and motion animation tests of the slug rig."),
    image3D("SeaSnail/VR_Sea1.png", "Sensor UI showing sunlight and health values in the environment."),
    image3D("SeaSnail/VR_Sea2.webp", "Slug reacting dynamically to environmental lighting changes."),
  ],
  Terrain: [
    image3D("Terrain/3D_Terrain.png", "Low-poly natural environment used for gameplay scenes."),
  ],
  "Mars Rover": [
    image3D("AI/VR_MarsRoverAI1.webp", "Rover AI tracking logic following the player or target."),
    image3D("AI/VR_MarsRoverAI2.webp", "Waypoint-based navigation system for rover movement."),
  ],
};
