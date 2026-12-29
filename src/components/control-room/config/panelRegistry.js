// The panels in the control room, in the order they go round.
// To add a section, import its component and add one entry. See ../README.md.
import AboutMe from "../../../sections/about/AboutMe";
import ProjectsSection from "../../../sections/projects/ProjectsSection";
import ArchitectureSection from "../../../sections/architecture/ArchitectureSection";
import SkillsSection from "../../../sections/skills-education/SkillsSection";
import InteractiveDemo from "../../../sections/interactive-demo/InteractiveDemo";
import ContactSection from "../../../sections/contact/ContactSection";

// id:       stable name, also used in the address bar (#id)
// title:    label on the menu button and for screen readers
// enabled:  false leaves the panel out
// anchors:  other addresses that should open this panel (optional)
// settings: visual settings for this panel only (optional, see controlRoomSettings.js)
const registry = [
  { id: "about", title: "About Me", component: AboutMe, enabled: true },
  { id: "projects", title: "Featured Projects", component: ProjectsSection, enabled: true },
  { id: "architecture", title: "Architecture", component: ArchitectureSection, enabled: true },
  {
    id: "skills-section",
    title: "Skills & Education",
    component: SkillsSection,
    enabled: true,
    anchors: ["skills-education"],
  },
  {
    id: "more-work",
    title: "Technical Demos & Assets",
    component: InteractiveDemo,
    enabled: true,
    anchors: ["ik-showcase"],
  },
  { id: "contact", title: "Contact", component: ContactSection, enabled: true },
];

export const panels = registry.filter((panel) => panel.enabled);
