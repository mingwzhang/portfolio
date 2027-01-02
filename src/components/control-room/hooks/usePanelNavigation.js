// Which panel is in front, how far the ring has turned, and whether the
// Developer ID card lies over it. The card is not a panel: opening or closing it
// leaves the ring where it is.
import { useCallback, useEffect, useMemo, useReducer } from "react";
import { shortestSteps, turnDuration, wrapIndex } from "../utils/rotationMath";
import { panelIdFromAddress } from "./usePanelHistory";

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// "home" is where to stand when the address names no section; "stepsBack" starts
// that far before it, ready for the opening turn.
function createState({ panels, home, stepsBack }) {
  const index = panels.findIndex((panel) => panel.id === panelIdFromAddress(panels));
  const card = index < 0;
  return { card, position: card ? home - stepsBack : index, sweep: null, duration: 0 };
}

function moveTo(state, position, duration) {
  if (position === state.position) return state;
  if (!duration) return { ...state, position, sweep: null, duration: 0 };
  // While turning, remember everywhere the ring has been so those panels stay drawn.
  const { low, high } = state.sweep || { low: state.position, high: state.position };
  return {
    ...state,
    position,
    sweep: { low: Math.min(low, position), high: Math.max(high, position) },
    duration,
  };
}

function turnBy(state, steps, settings) {
  if (!steps) return state;
  const animate = settings.enableRotationAnimation && !reducedMotion();
  return moveTo(state, state.position + steps, animate ? turnDuration(steps, settings) : 0);
}

function reducer(state, action) {
  const { type, settings, count } = action;
  if (type === "step") return state.card ? state : turnBy(state, action.steps, settings);
  if (type === "show") {
    const steps = shortestSteps(wrapIndex(state.position, count), action.index, count);
    const next = turnBy(state, steps, settings);
    return next.card ? { ...next, card: false } : next;
  }
  if (type === "card") return state.card === action.open ? state : { ...state, card: action.open };
  // The opening turn; with no duration it goes straight to the end.
  if (type === "arrive") {
    const next = moveTo(state, action.position, action.duration);
    return action.duration ? next : { ...next, sweep: null };
  }
  if (type === "settle") return { ...state, sweep: null };
  return state;
}

export default function usePanelNavigation(panels, settings, start) {
  const [state, dispatch] = useReducer(reducer, { panels, ...start }, createState);
  const count = panels.length;

  useEffect(() => {
    if (!state.sweep) return undefined;
    const timer = setTimeout(() => dispatch({ type: "settle" }), state.duration + 60);
    return () => clearTimeout(timer);
  }, [state.sweep, state.duration]);

  const actions = useMemo(
    () => ({
      step: (steps) => dispatch({ type: "step", steps, settings, count }),
      openCard: () => dispatch({ type: "card", open: true }),
      closeCard: () => dispatch({ type: "card", open: false }),
      arrive: (position, duration) => dispatch({ type: "arrive", position, duration }),
    }),
    [settings, count],
  );

  // Accepts a panel id; anything else opens the card.
  const show = useCallback(
    (id) => {
      const index = panels.findIndex((panel) => panel.id === id);
      dispatch(index < 0 ? { type: "card", open: true } : { type: "show", index, settings, count });
    },
    [panels, settings, count],
  );

  const index = wrapIndex(state.position, count);
  const activeId = panels[index].id;
  return { ...state, ...actions, show, index, activeId, view: state.card ? "home" : activeId };
}
