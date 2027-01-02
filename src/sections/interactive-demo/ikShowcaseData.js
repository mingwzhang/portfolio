// Motion Capture & IK Simulation: the graduate project shown above the mini-game.
const folder = "demos/motion-capture-ik";

export const ikShowcase = {
  title: "Motion Capture & IK Simulation",
  label: "Graduate Robotics · Solo · 2026",
  stack: ["Unity", "C#", "Inverse Kinematics", "Motion Capture"],
  summary: "Switch IK on and off to compare foot placement on slopes and hand placement on ledges.",
  contribution:
    "I built the character controller and motion capture blend trees, adapted foot IK and ledge detection, and used Two-Bone IK to keep the hands on the ledge during a climb.",
  credits:
    "Character model: Human Character Dummy by Kevin Iglesias. Motion capture animations: Adobe Mixamo. Foot IK is partly adapted from OpenKCC, and ledge detection from Unity’s Character Controller Samples.",
  videos: [
    { id: "with-ik", name: "IK on", video: `${folder}/with-ik.mp4`, image: `${folder}/with-ik.webp` },
    { id: "without-ik", name: "IK off", video: `${folder}/without-ik.mp4`, image: `${folder}/without-ik.webp` },
  ],
  demoUrl: "https://play.unity.com/en/games/c3de7b53-6f49-477d-9fb7-83be095f2386/motion-capture-ik",
  sourceUrl: "https://github.com/mingwzhang/motion_capture_with_ik",
};
