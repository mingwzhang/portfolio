// Motion Capture & IK Simulation: the graduate project shown above the mini-game.
const folder = "demos/motion-capture-ik";

export const ikShowcase = {
  title: "Motion Capture & IK Simulation",
  label: "Graduate Robotics Project · 2026",
  stack: ["Unity", "C#", "Inverse Kinematics", "Motion Capture"],
  summary:
    "A third-person character simulation exploring how motion capture and inverse kinematics can adapt character movement to environmental conditions.",
  role: "Solo Developer / Graduate Research Project",
  contribution:
    "Developed a third-person character controller with motion capture blend trees, procedural foot placement, and hand IK for ledge climbing. Integrated movement, animation, and collision handling using third-party character and animation assets.",
  highlights: [
    "Motion capture animation blending",
    "Terrain-adaptive foot placement",
    "Two-Bone IK for hand positioning",
    "Automatic ledge detection and climbing",
    "Animation and movement synchronization",
  ],
  credits:
    "Character model: Human Character Dummy by Kevin Iglesias. Motion capture animations: Adobe Mixamo. Foot IK is partly adapted from OpenKCC, and ledge detection from Unity’s Character Controller Samples.",
  videos: [
    { id: "with-ik", name: "IK on", video: `${folder}/with-ik.mp4`, image: `${folder}/with-ik.webp` },
    { id: "without-ik", name: "IK off", video: `${folder}/without-ik.mp4`, image: `${folder}/without-ik.webp` },
  ],
  demoUrl: "https://play.unity.com/en/games/c3de7b53-6f49-477d-9fb7-83be095f2386/motion-capture-ik",
  sourceUrl: "https://github.com/mingwzhang/motion_capture_with_ik",
};
