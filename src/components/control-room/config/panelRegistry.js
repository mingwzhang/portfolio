// The panels in the control room, in the order they go round.
// To add a section, import its component and add one entry. See ../README.md.
import AboutMe from "../../../sections/about/AboutMe";
import ProjectsSection from "../../../sections/projects/ProjectsSection";
import ArchitectureSection from "../../../sections/architecture/ArchitectureSection";
import SkillsSection from "../../../sections/skills-education/SkillsSection";
import InteractiveDemo from "../../../sections/interactive-demo/InteractiveDemo";
import ArtworkSection from "../../../sections/artwork/ArtworkSection";
import ContactSection from "../../../sections/contact/ContactSection";

// id:       stable name, also used in the address bar (#id)
// title:    label on the menu button and for screen readers
// enabled:  false leaves the panel out
// anchors:  other addresses that should open this panel (optional)
// settings: visual settings for this panel only (optional, see controlRoomSettings.js)

// Sections with a lot in them are shrunk only slightly; past that they scroll.
const busy = { fitMinimum: 0.85 };

const registry = [
  { id: "about", title: "About Me", component: AboutMe, enabled: true },
  { id: "projects", title: "Featured Projects", component: ProjectsSection, enabled: true, settings: busy },
  { id: "architecture", title: "Architecture", component: ArchitectureSection, enabled: true, settings: busy },
  {
    id: "skills-section",
    title: "Skills & Education",
    component: SkillsSection,
    enabled: true,
    settings: busy,
    anchors: ["skills-education"],
  },
  {
    id: "more-work",
    title: "Technical Demos",
    component: InteractiveDemo,
    enabled: true,
    settings: busy,
    anchors: ["ik-showcase"],
  },
  // Linked directly as #artwork, for example in an application for an artist position.
  { id: "artwork", title: "Artwork & Animation", component: ArtworkSection, enabled: true, settings: busy },
  { id: "contact", title: "Contact", component: ContactSection, enabled: true },
];

export const panels = registry.filter((panel) => panel.enabled);
