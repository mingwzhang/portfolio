// Gallery images and captions, grouped by category.

const image2D = (path, description) => ({ src: `${process.env.PUBLIC_URL}/img/gallery/2D/${path}`, description });

export const categories2D = {
  "Character Sprites": [
    image2D(
      "SpriteSheets/character_spritesheet.png",
      "Full player animation sheet I drew, with frames for movement and combat",
    ),
    image2D("SpriteSheets/character_example.gif", "Quick preview of the sprite in motion"),
  ],
  "Enemy Sprites": [
    image2D("Enemy/enemy_dark1.gif", "Corrupted creature"),
    image2D("Enemy/enemy_dark2.gif", "Gazer-type eyeball"),
    image2D("Enemy/enemy_pig.gif", "Charging boar"),
    image2D("Enemy/enemy_slime.gif", "Idle slime"),
  ],
  "Props & Environment Objects": [
    image2D("Props/Props.png", "Various props I drew for level decoration and hazards, each made as separate assets"),
  ],
  "Tileset/Tilemap & Example Usage": [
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
  "Complex Animations": [
    image2D("Animation/komachi_pose.gif", "Idle stance with subtle aura animation"),
    image2D("Animation/komachi_run.gif", "Running animation for movement or chasing"),
    image2D(
      "Animation/komachi_attacklist_melee.gif",
      "Ground melee combo animations with multiple possible transition paths",
    ),
    image2D(
      "Animation/komachi_attacklist_aerial.gif",
      "Mid-air combo animations with multiple possible transition orders",
    ),
  ],
};

// Small square previews for the category buttons, cut from the artwork above.
const preview = (name) => `${process.env.PUBLIC_URL}/img/gallery/thumbs/${name}.webp`;

export const previews = {
  "Character Sprites": preview("character"),
  "Enemy Sprites": preview("enemy"),
  "Props & Environment Objects": preview("props"),
  "Tileset/Tilemap & Example Usage": preview("tileset"),
  "Complex Animations": preview("animation"),
  "Marble Race (Modular)": preview("marble"),
  "Piano (Interaction)": preview("piano"),
  "Ring Toss (Physics & Interaction)": preview("ringtoss"),
  "Sea/Slugs (Sensor System & Model)": preview("seaslug"),
  "Terrain (Gameplay Environment)": preview("terrain"),
  "Rover (AI Tracker System)": preview("rover"),
};

const image3D = (path, description) => ({ src: `${process.env.PUBLIC_URL}/img/gallery/3D/${path}`, description });

export const categories3D = {
  "Marble Race (Modular)": [
    image3D("MarbleRace/3D_MarbleRace_Model.png", "Modular VR marble race model built with detachable components."),
    image3D("MarbleRace/3D_MarbleRace_Parts.png", "Individual marble race segments for flexible assembly."),
    image3D("MarbleRace/VR_MarbleRace_Display1.webp", "Runtime physics test of marbles moving through the track."),
    image3D("MarbleRace/VR_MarbleRace_Display2.webp", "Alternate marble path demonstration using the modular pieces."),
  ],
  "Piano (Interaction)": [
    image3D("Piano/VR_Piano.webp", "Interactive VR piano system detecting hand proximity."),
    image3D("Piano/VR_Piano_Hand.png", "Hand collider and finger joint spheres for key detection."),
  ],
  "Ring Toss (Physics & Interaction)": [
    image3D("RingToss/VR_RingToss.webp", "Ring toss interaction using real-time physics and collision."),
  ],
  "Sea/Slugs (Sensor System & Model)": [
    image3D("SeaSnail/3D_SeaSnail_Model.png", "Finished sea slug model with texture and materials."),
    image3D("SeaSnail/3D_SeaSnail_Outline.png", "Bone and symmetry layout used for rigging."),
    image3D("SeaSnail/3D_SeaSnail_Animation.webp", "Idle and motion animation tests of the slug rig."),
    image3D("SeaSnail/VR_Sea1.png", "Sensor UI showing sunlight and health values in the environment."),
    image3D("SeaSnail/VR_Sea2.webp", "Slug reacting dynamically to environmental lighting changes."),
  ],
  "Terrain (Gameplay Environment)": [
    image3D("Terrain/3D_Terrain.png", "Low-poly natural environment used for gameplay scenes."),
  ],
  "Rover (AI Tracker System)": [
    image3D("AI/VR_MarsRoverAI1.webp", "Rover AI tracking logic following the player or target."),
    image3D("AI/VR_MarsRoverAI2.webp", "Waypoint-based navigation system for rover movement."),
  ],
};
