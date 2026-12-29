import { createContext, useContext } from "react";

// False while a section's control room panel is not the one being viewed, so the
// section can rest its timers. True everywhere else.
const PanelActiveContext = createContext(true);

export const usePanelActive = () => useContext(PanelActiveContext);

export default PanelActiveContext;
