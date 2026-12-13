import { useState, useEffect, useRef } from "react";
import { keyboardTarget, moving, switching } from "../lib/interaction";
export function useController() {
  const state = useRef({
    mode: "LOADING",
    walk: false,
    modal: null,
    start: 0,
    keys: {},
  });
  const [mode, phase] = useState("LOADING"),
    [walk, walking] = useState(false),
    [modal, show] = useState(null),
    [near, setNear] = useState(null),
    [version, bump] = useState(0),
    [status, statusTo] = useState("loading"),
    [simple, simplify] = useState(false);
  const c = state.current;
  function change(m) {
    if (c.mode !== m) {
      c.mode = m;
      phase(m);
    }
  }
  function clear() {
    c.keys = {};
    c.engine?.(0, 0);
  }
  function menu(m) {
    c.modal = m;
    show(m);
    clear();
  }
  function open(m, entered = false) {
    if (!entered && switching(c.mode) && !c.lostContext) return;
    if (c.mode === "RIDING" && typeof m === "number") return;
    if (c.modal === null) c.returnTo = entered ? "ON_FOOT" : c.mode;
    menu(m);
    change(
      m === 5
        ? "EXPLORING_TECH_STACK"
        : m === 6
          ? "EXPLORING_PROJECTS"
          : typeof m === "number"
            ? "INSIDE_BUILDING"
            : "PAUSED",
    );
  }
  function close() {
    menu(null);
    if (!c.walk || !c.leave?.()) change(c.walk ? c.returnTo : "INTRO");
  }
  function overview() {
    if (switching(c.mode)) return;
    menu(null);
    c.walk = false;
    walking(false);
    change("INTRO");
  }
  function visit(id, intro = false) {
    if (
      status !== "ready" ||
      simple ||
      (c.walk && c.returnTo === "RIDING" && c.modal !== null)
    )
      return open(id);
    menu(null);
    c.walk = true;
    c.destination = id;
    c.start++;
    c.intro = intro;
    walking(true);
    change("ON_FOOT");
  }
  function lost() {
    clear();
    c.hidden = true;
    c.lostContext = true;
    statusTo("lost");
  }
  function retry() {
    clear();
    c.hidden = false;
    c.walk = false;
    walking(false);
    menu(null);
    change("LOADING");
    statusTo("loading");
    bump((n) => n + 1);
  }
  function loaded() {
    c.lostContext = false;
    c.hidden = false;
    statusTo("ready");
    if (c.mode === "LOADING") change("INTRO");
  }
  Object.assign(c, { setNear, change, open, lost, retry, loaded });
  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    simplify(pref.matches);
    const listener = () => {
      if (pref.matches) {
        menu(null);
        c.walk = false;
        walking(false);
        change("INTRO");
      }
      simplify(pref.matches);
    };
    pref.addEventListener("change", listener);
    function down(e) {
      if (
        c.modal !== null ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        keyboardTarget(e.target) ||
        !c.walk ||
        !moving(c.mode)
      )
        return;
      if (e.code === "Escape") {
        overview();
        return;
      }
      if (
        e.code === "Space" &&
        e.target.closest?.("button,a") &&
        c.mode !== "RIDING"
      )
        return;
      if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
      c.keys[e.code] = true;
      if (!e.repeat && ["KeyE", "KeyF", "KeyR"].includes(e.code))
        c.action?.(e.code);
    }
    const up = (e) => delete c.keys[e.code];
    const blur = () => {
      clear();
      c.hidden = true;
    };
    const focus = () => {
      c.hidden = false;
    };
    const visibility = () => (document.hidden ? blur() : focus());
    const events = { keydown: down, keyup: up, blur, focus };
    for (const [k, f] of Object.entries(events)) window.addEventListener(k, f);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      for (const [k, f] of Object.entries(events))
        window.removeEventListener(k, f);
      document.removeEventListener("visibilitychange", visibility);
      pref.removeEventListener("change", listener);
    };
  }, []);
  useEffect(() => {
    if (status === "loading") {
      const id = setTimeout(lost, 16000);
      return () => clearTimeout(id);
    }
  }, [version, status]);
  return {
    state,
    mode,
    walk,
    modal,
    near,
    version,
    status,
    simple,
    simplify,
    open,
    close,
    overview,
    visit,
    lost,
    retry,
  };
}
