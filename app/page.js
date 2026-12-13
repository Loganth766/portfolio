"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Map,
  Compass,
  X,
  Keyboard,
  Mail,
  ChevronRight,
  MoveUp,
  MoveDown,
  MoveLeft,
  MoveRight,
  BookOpen,
  MapPin,
} from "lucide-react";
import SoundButton from "./sound";
import { stops } from "../lib/land";
const World = dynamic(() => import("./world"), { ssr: false });
import { useController } from "./controller";
import { Boundary } from "./boundary";
import { onFoot } from "../lib/interaction";
import { profile, portrait, icon } from "../lib/profile";
const loading = () => <progress aria-label="Loading exhibition" />;
const Lab = dynamic(() => import("./tech-lab"), { ssr: false, loading });
const Observatory = dynamic(() => import("./observatory"), {
  ssr: false,
  loading,
});
function Social() {
  return (
    <nav className="links">
      {["GitHub", "LeetCode", "LinkedIn"].map((name) => (
        <a
          key={name}
          href={profile[name.toLowerCase()]}
          title={name}
          aria-label={name}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img alt="" width="22" height="22" src={icon(name.toLowerCase())} />
          {name}
        </a>
      ))}
    </nav>
  );
}
function Links() {
  const [message, notify] = useState("Copy email");
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      notify("Copied!");
    } catch {
      const r = document.createRange();
      r.selectNodeContents(document.querySelector(".email a"));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(r);
      notify("Selected for copying");
    }
  }
  return (
    <>
      <div className="email">
        <a href={"mailto:" + profile.email}>
          <Mail size={16} />
          {profile.email}
        </a>
        <button title="Copy email" aria-live="polite" onClick={copy}>
          {message}
        </button>
      </div>
      <Social />
    </>
  );
}
function Letter({ modal, close, open, visit, simple, canVisit, state }) {
  const detail = useRef(null),
    photo = <img src={portrait} alt={profile.name} />;
  const [projectQuery, setProjectQuery] = useState("");
  const ref = useRef(null),
    s = stops[modal];
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    if (modal !== 6) setProjectQuery("");
    ref.current.scrollTop = 0;
  }, [modal]);
  return (
    <dialog
      ref={ref}
      className={modal === 5 || modal === 6 ? "exhibit" : ""}
      onCancel={(e) => {
        e.preventDefault();
        if (detail.current) detail.current();
        else close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={s?.name || modal}
    >
      <article>
        <div className="dialogbar">
          <button
            className="crumb"
            onClick={() => (modal === "map" ? close() : open("map"))}
          >
            {modal === "map" ? <Compass size={17} /> : <Map size={16} />}{" "}
            {modal === "map" ? profile.name + "’s World" : "World guide"}
          </button>
          {(modal === 5 || modal === 6) && <strong>{s.name}</strong>}
          <button
            className="iconbutton exit"
            aria-label="Close"
            title="Esc - Return to world"
            onClick={close}
          >
            <kbd>Esc</kbd>
            <X size={18} />
          </button>
        </div>
        {modal === 5 || modal === 6 ? (
          <Boundary
            key={modal}
            fallback={
              <button onClick={() => open("map")}>Return to guide</button>
            }
          >
            {modal === 5 ? (
              <Lab {...{ simple, detail, state }} />
            ) : (
              <Observatory
                {...{ simple, detail, state }}
                initialQuery={projectQuery}
              />
            )}
          </Boundary>
        ) : modal === "map" ? (
          <>
            <h2>World guide</h2>
            <div className="miniMap">
              {stops.map((v, i) => (
                <button
                  key={i}
                  style={{
                    left: 50 + v.x * 2.58 + "%",
                    top: 36 + v.z * 3.2 + "%",
                    background: v.color,
                  }}
                  onClick={() => (canVisit ? visit(i) : open(i))}
                  aria-label={"Map " + v.label}
                  title={v.label}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            {stops.map((v, i) => (
              <div className="entry" key={i}>
                <button onClick={() => open(i)}>
                  <i style={{ background: v.color }}>{i + 1}</i>
                  <span>
                    {i === 0 ? "About me" : v.label}
                    <small>{v.kind}</small>
                  </span>
                  <ChevronRight size={16} />
                </button>
                {canVisit && (
                  <button
                    className="visit"
                    onClick={() => visit(i)}
                    aria-label={"Visit " + v.label}
                  >
                    <MapPin size={15} /> Visit
                  </button>
                )}
              </div>
            ))}
            <button className="controlsLink" onClick={() => open("controls")}>
              <Keyboard size={18} /> How to explore
            </button>
          </>
        ) : modal === "controls" ? (
          <>
            <h2>Getting around</h2>
            <p>
              Drag to turn the globe or look around. Pinch to zoom while
              exploring. Click a sign to open its story.
            </p>
            <dl>
              {[
                ["W / S", "Accelerate / brake, then hold to paddle backward"],
                ["A / D", "Turn left or right"],
                ["Shift", "Hold to run"],
                ["E", "Enter a building or read a sign"],
                ["F", "Ride the Bullet or dismount when stopped"],
                ["Space", "Handbrake"],
                ["R", "Recover at the studio"],
                ["Scroll", "Zoom camera"],
                ["Esc", "Close this window"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p>
              Arrow keys also move and turn. On a phone, hold the direction
              buttons to move. The world guide lets you travel directly to any
              stop.
            </p>
          </>
        ) : (
          <>
            {modal === 0 ? (
              <div className="profile">
                {photo}
                <div>
                  <small>ABOUT ME</small>
                  <h2>{profile.name}</h2>
                  <span>Mysuru, India</span>
                </div>
              </div>
            ) : (
              <>
                <small>{s.kind}</small>
                <h2>{s.name}</h2>
              </>
            )}
            <p>{s.text}</p>
            {modal === 0 ? (
              <>
                <nav className="interests">
                  {[
                    "Cybersecurity",
                    "AI",
                    "Software engineering",
                    "DevOps",
                  ].map((label, i) => (
                    <button
                      key={label}
                      onClick={() => {
                        setProjectQuery(["TEJAS-CV", "NexMind", "", ""][i]);
                        open(i === 3 ? 5 : 6);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </nav>
                <nav className="cta">
                  <button onClick={() => open(6)}>Explore Projects</button>
                  <button onClick={() => open(5)}>View Tech Stack</button>
                </nav>
                <details>
                  <summary>Experience &amp; education</summary>
                  {[
                    [
                      "2026 – 27",
                      "GDSC Lead",
                      "Google Developer Student Clubs, VVCE Mysuru",
                    ],
                    [
                      "Sep 2026",
                      "Frontend Trainee",
                      "Incture Technologies · React and responsive interfaces",
                    ],
                    [
                      "Aug – Sep 2025",
                      "Radar Engineering Intern",
                      "LRDE, DRDO · Real-time signal processing software",
                    ],
                  ].map(([date, title, description]) => (
                    <section key={date} className="role">
                      <small>{date}</small>
                      <b>{title}</b>
                      <p>{description}</p>
                    </section>
                  ))}
                  <h3>Education</h3>
                  <p>
                    B.E. in Computer Science & Engineering, Vidyavardhaka
                    College of Engineering. Expected graduation in 2027.
                  </p>
                </details>
                <Links />
              </>
            ) : modal === 1 || modal === 2 ? (
              <button className="controlsLink" onClick={() => open("map")}>
                Trail map
              </button>
            ) : modal === 4 ? (
              <Links />
            ) : (
              <>
                {s.image ? (
                  <a
                    className="preview"
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img src={s.image} alt={s.name + " website preview"} />
                  </a>
                ) : (
                  <div
                    className="wave"
                    aria-label="Illustration of an audio waveform"
                  >
                    {Array.from({ length: 75 }, (_, i) => (
                      <i
                        key={i}
                        style={{
                          height:
                            Math.round(
                              9 +
                                Math.sin(i * 0.17) ** 2 *
                                  (44 + 32 * Math.cos(i * 2.3)),
                            ) + "%",
                        }}
                      />
                    ))}
                  </div>
                )}
                <p className="stack">{s.tech}</p>
                <nav className="links">
                  {s.url && (
                    <a href={s.url} target="_blank" rel="noreferrer">
                      Visit project <ArrowUpRight size={15} />
                    </a>
                  )}
                  <a
                    href={profile.github + "/" + s.name}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on GitHub <ArrowUpRight size={15} />
                  </a>
                </nav>
              </>
            )}
            {canVisit && (
              <button className="visitPlace" onClick={() => visit(modal)}>
                <MapPin size={16} /> Visit{" "}
                {modal === 0
                  ? "the studio"
                  : modal === 4
                    ? "the tea stall"
                    : s.name}
              </button>
            )}
          </>
        )}
      </article>
    </dialog>
  );
}
export default function Page() {
  const ctrl = useController();
  const {
    walk,
    modal,
    mode,
    state,
    near,
    open,
    visit,
    status,
    overview,
    simple,
    simplify,
    version,
    retry,
    lost,
  } = ctrl;
  const ride = mode === "RIDING",
    ready = status === "ready",
    failed = status === "lost",
    canVisit =
      ready && !simple && !(walk && state.current.returnTo === "RIDING");
  const act = (code) => state.current.action?.(code);
  return (
    <main
      data-status={status}
      data-mode={mode}
      className={walk && !failed ? "walking" : ""}
    >
      <div className="sky" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div className={"cloud c" + i} key={i} />
        ))}
      </div>
      {!simple && (
        <Boundary key={version} onFailure={lost} fallback={null}>
          <World state={state} paused={modal !== null || failed} />
        </Boundary>
      )}
      <header>
        <button
          className="profileButton"
          disabled={ride}
          title={ride ? "Dismount to enter" : undefined}
          onClick={() => open(0)}
        >
          <img src={portrait} alt="" />
          About me
        </button>
        <nav>
          <button className="guide" onClick={() => open("map")}>
            <Map size={18} />
            World guide
          </button>
          <SoundButton state={state} />
        </nav>
      </header>
      {!walk || failed ? (
        <section className="intro">
          <h1>{profile.name}’s World</h1>
          <p>A small planet of software, AI and sound.</p>
          <button
            className="explore"
            onClick={() => (canVisit ? visit(0, true) : open("map"))}
            disabled={!simple && !failed && !ready}
          >
            {failed || simple
              ? "Browse portfolio"
              : ready
                ? "Explore"
                : "Loading world…"}
            {canVisit && <ArrowRight size={19} />}
          </button>
          {failed && !simple && (
            <button className="retry" onClick={retry}>
              Retry 3D world
            </button>
          )}
          {simple && (
            <button
              className="retry"
              onClick={() => {
                simplify(false);
                retry();
              }}
            >
              Enable 3D
            </button>
          )}
          {!ready && !failed && !simple && (
            <progress aria-label="Building world" />
          )}
        </section>
      ) : (
        <>
          <button className="back" onClick={overview}>
            <Compass size={18} />
            Overview
          </button>
          <div className="actions">
            {onFoot(mode) && near?.building >= 0 && (
              <button className="action" onClick={() => act("KeyE")}>
                <kbd>E</kbd>
                {near.building === 6
                  ? "Explore Projects"
                  : "Enter " + stops[near.building].label}
              </button>
            )}
            {(ride || (onFoot(mode) && near?.vehicle)) && (
              <button
                className="action"
                disabled={ride && !near?.canExit}
                onClick={() => act("KeyF")}
              >
                <kbd>F</kbd>
                {ride
                  ? near?.canExit
                    ? "Dismount"
                    : "Stop in a clear space"
                  : "Ride Bullet 350"}
              </button>
            )}
            {ride && (
              <button
                className="action brake"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  state.current.keys.Space = true;
                }}
                onLostPointerCapture={() => (state.current.keys.Space = false)}
              >
                <kbd>Space</kbd> Brake
              </button>
            )}
            {onFoot(mode) && !(near?.building >= 0) && !near?.vehicle && (
              <button className="action" onClick={() => open("map")}>
                <BookOpen size={16} /> Portfolio
              </button>
            )}
          </div>
          <div className="touch">
            {[
              ["KeyA", MoveLeft],
              ["KeyW", MoveUp],
              ["KeyS", MoveDown],
              ["KeyD", MoveRight],
              ride ? ["Space", null] : ["ShiftLeft", null],
            ].map(([code, Icon]) => (
              <button
                key={code}
                aria-label={
                  {
                    KeyA: "Turn left",
                    KeyW: "Forward",
                    KeyS: "Brake or reverse",
                    KeyD: "Turn right",
                    Space: "Handbrake",
                    ShiftLeft: "Run",
                  }[code]
                }
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  state.current.keys[code] = true;
                }}
                onLostPointerCapture={() => (state.current.keys[code] = false)}
              >
                {Icon ? <Icon size={20} /> : ride ? "Brake" : "Run"}
              </button>
            ))}
            <button
              title="Recover"
              aria-label="Recover"
              onClick={() => act("KeyR")}
            >
              R
            </button>
          </div>
        </>
      )}
      <footer>
        <button onClick={() => open("controls")}>
          <Keyboard size={18} /> Controls
        </button>

        <button
          disabled={ride}
          title={ride ? "Dismount to enter" : undefined}
          onClick={() => open(4)}
        >
          <Mail size={17} /> Get in touch
        </button>
      </footer>
      {modal !== null && (
        <Letter {...ctrl} canVisit={canVisit} simple={simple || failed} />
      )}
    </main>
  );
}
