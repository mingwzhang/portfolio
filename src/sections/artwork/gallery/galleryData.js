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

// Every character and enemy is shown on a stage of the same size, so they look the
// same height in the viewer whatever size their pictures are. "view" is the stage,
// as [left, top, width, height] in the picture's own pixels; it can reach past the
// picture's edges. The stage is as wide as the widest move, and feet line up on it.
const stage = [113, 94];
const floor = 84; // from the top of the stage
const feetAt = 51; // from the left of the stage

// Komachi's frames are 128 of its own pixels square, with its feet at (60, 86).
// The air combo flies across the whole frame, so it shows all of it.
const komachiStage = [60 - feetAt, 86 - floor, ...stage];
const komachi = (name, file, description, view = komachiStage) => ({
  ...animation(name, `Animation/${file}.gif`, description),
  pixels: 128,
  view,
  group: "Komachi",
});
const wyvern = boss("Wyvern", 200);

// Art from an unreleased game, drawn at the same scale as Komachi.
const sprite = (group, name, file, pixels, view, description) => ({
  ...animation(name, `FanGame/${file}.webp`, description),
  group,
  pixels,
  view,
});
// "centre" and "feet" are where the character stands in its own picture.
const standing = (centre, feet) => [centre - feetAt, feet - floor, ...stage];
const akyuu = (name, file, description) =>
  sprite("Akyuu", name, `akyuu_${file}`, 82, standing(41, 51), description);
const eiki = (name, file, description) => sprite("Eiki", name, `eiki_${file}`, 32, standing(16, 51), description);
// Spirits float, so each one is centred on the stage.
const spirit = (name, file, size, description) =>
  sprite("Spirits & fairy", name, file, size, [(size - stage[0]) / 2, (size - stage[1]) / 2, ...stage], description);
// The creatures are smaller drawings (three image pixels to one of theirs), so their
// stage is smaller too, which shows them as large as the others.
const original = (name, file, description) => ({
  ...animation(name, `Enemy/${file}.gif`, description),
  group: "Creatures",
  pixels: 500 / 3,
  view: [49, -11, 70, 58],
});
const background = (name, file, description) => animation(name, `FanGame/bg_${file}.webp`, description);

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
    akyuu("Punch combo", "punch_combo", "Jabs that build into a flurry and a heavy finishing punch"),
    akyuu("Idle", "idle", "Boxing stance with the guard up"),
    akyuu("Run", "run", "Run cycle"),
    akyuu("Jump", "jump", "Take-off and fall, each with its own loop"),
    akyuu("Dash", "dash", "Low forward dash"),
    akyuu("Dash attack", "dash_attack", "Punch thrown out of a dash"),
    akyuu("Uppercut", "uppercut", "Rising punch with an impact ring"),
    akyuu("Down strike", "downward_strike", "Flip into a punch straight down"),
    akyuu("Counter", "counter", "Flash and fade used for a counter"),
    akyuu("Hurt", "hurt", "White hit flash and recoil"),
    eiki("Attack", "attack", "Attack with a sweep of the sleeve"),
    eiki("Spell", "spell", "Raising the rod to cast"),
    eiki("Hurt", "hurt", "Flinch with a white hit flash"),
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
    original("Corrupted", "enemy_dark1", "Corrupted creature"),
    original("Gazer", "enemy_dark2", "Gazer-type eyeball"),
    original("Boar", "enemy_pig", "Charging boar"),
    original("Slime", "enemy_slime", "Idle slime"),
    spirit("Blue spirit", "blue_float", 62, "Floating loop"),
    spirit("Blue defeat", "blue_defeat", 62, "Bursting apart when defeated"),
    spirit("Red spirit", "red_float", 61, "Floating loop"),
    spirit("Red charge", "red_charge", 61, "Wind-up, charge and recovery"),
    spirit("Yellow spirit", "yellow_float", 55, "Floating loop"),
    spirit("Yellow charge", "yellow_charge", 55, "Wind-up, charge and recovery"),
    spirit("Fairy", "fairy_flight", 64, "Flying, seen from the side and the front"),
    spirit("Fairy defeat", "fairy_defeat", 64, "Defeat burst"),
    spirit("Fairy shot", "fairy_shot", 64, "Projectile that pulses and bursts"),
  ],
  "Props & Environments": [
    animation(
      "Props",
      "Props/Props.png",
      "Various props I drew for level decoration and hazards, each made as separate assets",
    ),
    background("Netherworld", "netherworld", "Netherworld background with a path to a great tree"),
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
