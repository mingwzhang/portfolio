// Which panel is showing, and how far the ring has turned.
import { useCallback, useEffect, useMemo, useReducer } from "react";
import { shortestSteps, turnDuration, wrapIndex } from "../utils/rotationMath";
import { panelIdFromAddress } from "./usePanelHistory";

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function createState(panels) {
  const index = panels.findIndex((panel) => panel.id === panelIdFromAddress(panels));
  return { open: index >= 0, position: Math.max(index, 0), sweep: null, duration: 0 };
}

function turnBy(state, steps, settings) {
  if (!steps) return state;
  const position = state.position + steps;
  if (!settings.enableRotationAnimation || reducedMotion()) return { ...state, position, sweep: null, duration: 0 };
  // While turning, remember everywhere the ring has been so those panels stay drawn.
  const { low, high } = state.sweep || { low: state.position, high: state.position };
  return {
    ...state,
    position,
    sweep: { low: Math.min(low, position), high: Math.max(high, position) },
    duration: turnDuration(steps, settings),
  };
}

function reducer(state, action) {
  const { type, settings, count } = action;
  if (type === "step") return state.open ? turnBy(state, action.steps, settings) : state;
  if (type === "show") {
    const steps = shortestSteps(wrapIndex(state.position, count), action.index, count);
    // Coming from the introduction, the panel is already in place when the room appears.
    if (!state.open) return { open: true, position: state.position + steps, sweep: null, duration: 0 };
    return turnBy(state, steps, settings);
  }
  if (type === "home") return { ...state, open: false, sweep: null };
  if (type === "settle") return { ...state, sweep: null };
  return state;
}

export default function usePanelNavigation(panels, settings) {
  const [state, dispatch] = useReducer(reducer, panels, createState);
  const count = panels.length;

  useEffect(() => {
    if (!state.sweep) return undefined;
    const timer = setTimeout(() => dispatch({ type: "settle" }), state.duration + 60);
    return () => clearTimeout(timer);
  }, [state.sweep, state.duration]);

  const actions = useMemo(
    () => ({
      step: (steps) => dispatch({ type: "step", steps, settings, count }),
      home: () => dispatch({ type: "home" }),
    }),
    [settings, count],
  );

  // Accepts a panel id; anything else goes to the introduction.
  const show = useCallback(
    (id) => {
      const index = panels.findIndex((panel) => panel.id === id);
      dispatch(index < 0 ? { type: "home" } : { type: "show", index, settings, count });
    },
    [panels, settings, count],
  );

  const index = wrapIndex(state.position, count);
  return { ...state, ...actions, show, index, activeId: state.open ? panels[index].id : "home" };
}
