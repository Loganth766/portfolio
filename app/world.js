"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState, useMemo, useEffect } from "react";
import * as T from "three";
import { useModels, fitted } from "./models";
import { Boards, Birds } from "./details";
import { makeWorld, forest } from "../lib/scenery";
import { updatePlayer } from "./player";
import { person } from "../lib/avatar";
import { contact } from "../lib/mesh";
import { bullet } from "../lib/bullet";
import { ContextWatch, dispose } from "./reliability";
import { terrain } from "../lib/planet";
import {
  R,
  stops,
  signs,
  place,
  surface,
  tilt,
  nearBuilding,
} from "../lib/land";
const vec = (...args) => new T.Vector3(...args);
function Scene({ state }) {
  const { camera, gl, setDpr } = useThree(),
    models = useModels();
  const motion = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)"),
    [],
  );
  const earth = useMemo(terrain, []),
    buildings = useMemo(() => makeWorld(models, fitted), [models]),
    trees = useMemo(() => forest(models, fitted), [models]);
  const hero = useMemo(() => {
      const h = person();
      h.userData.shadow = contact(h, 0.89, 0.54, R);
      return h;
    }, []),
    bike = useMemo(() => {
      const b = bullet();
      contact(b, 0.82, 2.52, R);
      return b;
    }, []),
    dust = useRef(),
    highlight = useRef(),
    flock = useRef();
  const sim = useRef({
    x: 0,
    z: -0.2,
    yaw: 0,
    angle: 0.025,
    age: 0,
    action: null,
    ride: 0,
    steer: 0,
    lean: 0,
    velocity: 0,
    orbit: 0,
    zoom: 1,
    bearing: -1.15,
    speed: 0,
    bx: 2.19,
    bz: 0.16,
    look: vec(),
    up: vec(0, 1, 0),
    samples: 0,
    total: 0,
    coast: 0,
  }).current;
  useEffect(() => {
    const el = gl.domElement;
    function wheel(e) {
      if (state.current.walk) {
        e.preventDefault();
        sim.zoom = T.MathUtils.clamp(
          sim.zoom * Math.exp(e.deltaY * 0.001),
          0.53,
          1.6,
        );
      }
    }
    el.addEventListener("wheel", wheel, { passive: false });
    let prev = null,
      gap = 0;
    const fingers = new Map();
    function down(e) {
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      prev = e.clientX;
      el.setPointerCapture(e.pointerId);
    }
    function move(e) {
      if (prev === null || !fingers.has(e.pointerId)) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size === 2 && state.current.walk) {
        const [a, b] = fingers.values(),
          length = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (gap && length)
          sim.zoom = T.MathUtils.clamp((sim.zoom * gap) / length, 0.53, 1.6);
        gap = length;
        return;
      }
      const dx = e.clientX - prev;
      prev = e.clientX;
      if (state.current.walk) {
        sim.orbit -= dx * 0.006;
        sim.manual = true;
      } else {
        sim.angle -= dx * 0.006;
        sim.rest = 3;
      }
    }
    function end(e) {
      gap = 0;
      fingers.delete(e.pointerId);
      prev = null;
    }
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    return () => {
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
    };
  }, [gl]);
  useEffect(
    () => () => {
      dispose(hero);
      dispose(bike);
      dispose(earth);
    },
    [hero, bike, earth],
  );
  useEffect(
    () => () => {
      dispose(trees);
      dispose(buildings);
    },
    [trees, buildings],
  );
  useFrame(({ clock, size }, delta) => {
    const t = clock.elapsedTime,
      dt = Math.min(delta, 0.08),
      s = state.current,
      seated = updatePlayer(
        sim,
        s,
        trees,
        bike,
        hero,
        dust.current,
        t,
        dt,
        motion.matches,
      );

    sim.samples++;
    sim.total += delta;
    if (sim.samples >= 60) {
      if (sim.total > 2.05 && gl.getPixelRatio() > 0.9)
        setDpr(Math.max(0.9, gl.getPixelRatio() - 0.19));
      sim.samples = sim.total = 0;
    }
    const aspect = size.width / size.height;
    let eye, target, up, offset;
    if (!s.walk) {
      sim.rest = Math.max(0, (sim.rest || 0) - dt);
      if (!sim.rest && !motion.matches) sim.angle += dt * 0.012;
      const portrait = size.width <= 760 && size.height > 570;
      const half = Math.min(
          portrait ? 0.222 : size.height < 735 ? 0.257 : 0.277,
          aspect * 0.416,
        ),
        distance =
          R *
          Math.sqrt(
            1 + 1 / (2 * half * Math.tan((Math.PI * camera.fov) / 360)) ** 2,
          );
      const angle = sim.angle;
      eye = vec(Math.sin(angle) * 0.754, 0.657, Math.cos(angle) * 0.754)
        .normalize()
        .multiplyScalar(distance);
      target = vec();
      up = vec(0, 1, 0);
      offset = portrait ? 0.155 : 0.19;
    } else {
      const q = tilt(sim.x, sim.z);
      up = vec(0, 1, 0).applyQuaternion(q);
      const close = sim.walking && !seated;
      if (!sim.manual) {
        const reversing = sim.ride > 0.9 && sim.velocity < -0.08;
        // Frame the Observatory from the path beside the cafe awning.
        const arrivalAngle = s.destination === 6 ? -0.42 : 0;
        const desired = close
          ? sim.yaw + (reversing ? 0 : Math.PI)
          : arrivalAngle;
        sim.orbit +=
          Math.atan2(
            Math.sin(desired - sim.orbit),
            Math.cos(desired - sim.orbit),
          ) *
          (1 - Math.exp(-dt * 4));
      }
      let dist =
        sim.zoom * (close ? 5.15 + sim.ride : aspect < 0.8 ? 8.1 : 6.45);
      if (close || sim.manual) {
        const dx = Math.sin(sim.orbit),
          dz = Math.cos(sim.orbit);
        for (let step = 0.65; step < dist; step += 0.18) {
          const a = sim.x + dx * step,
            b = sim.z + dz * step;
          if (
            nearBuilding(a, b) ||
            trees.userData.trunks.some(
              (tree) =>
                (a - tree.x) ** 2 + (b - tree.z) ** 2 < tree.scale ** 2 * 1.2,
            ) ||
            signs.some(
              (sign, i) =>
                i !== 6 &&
                Math.abs(sign.x - a) < 1.6 &&
                Math.abs(sign.z - b) < 0.25,
            )
          ) {
            dist = Math.max(0.88, step - 0.4);
            break;
          }
        }
      }
      const arrival = !close && !sim.manual && s.destination > 0;
      const local = vec(
        Math.sin(sim.orbit) * dist,
        close ? 2.65 : arrival ? 2.96 : 1.33,
        Math.cos(sim.orbit) * dist,
      );
      target = surface(sim.x, sim.z, close ? 1.07 : arrival ? 1.84 : 1.47);
      if (arrival && s.destination === 6 && aspect < 0.8)
        target.add(vec(-0.78, 0, 0).applyQuaternion(q));
      if (
        !close &&
        !sim.manual &&
        aspect < 0.8 &&
        Math.hypot(sim.x - sim.bx, sim.z - sim.bz) < 2.9
      ) {
        // Fit both silhouettes in portrait view, including the mirrors and wave.
        local.z = Math.max(local.z, (sim.zoom * 5.32) / aspect);
        const pan = vec((sim.bx - sim.x) * 0.58, 0, 0).applyQuaternion(q);
        target.add(pan);
        local.x += (sim.bx - sim.x) * 0.58;
      }
      eye = surface(sim.x, sim.z).add(local.applyQuaternion(q));
      offset = 0;
    }
    const ease =
      sim.ready && !motion.matches
        ? 1 - Math.exp(-dt * (s.walk ? (sim.age < 1.5 ? 3.6 : 8) : 4))
        : 1;
    camera.position.lerp(eye, ease);
    // Jumping between opposite sides of the island should arc above the terrain.
    if (camera.position.length() < R + 1.1) camera.position.setLength(R + 1.1);
    sim.look.lerp(target, ease);
    camera.up.lerp(up, ease).normalize();
    camera.lookAt(sim.look);
    sim.shift = T.MathUtils.lerp(sim.shift ?? offset, offset, ease);
    camera.setViewOffset(
      size.width,
      size.height,
      0,
      -size.height * sim.shift,
      size.width,
      size.height,
    );
    if (!sim.ready) {
      s.loaded();
      sim.ready = true;
    }
    const windTime = motion.matches ? 0 : t;
    earth.children.at(-1).visible = s.walk;
    hero.visible = bike.visible = s.walk || camera.position.length() < 38;
    hero.userData.shadow.visible = sim.ride < 0.03 && !seated;
    if (highlight.current) {
      const i = sim.door?.id ?? sim.closest;
      highlight.current.visible = s.walk && i >= 0 && sim.ride < 0.1;
      if (highlight.current.visible) {
        const b = stops[i];
        place(
          highlight.current,
          b.x,
          b.z + (i === 0 ? 3.42 : i === 6 ? 2.99 : 2.29),
          0.028,
        );
        highlight.current.rotateX(-Math.PI / 2);
        highlight.current.material.opacity =
          0.55 + 0.18 * Math.sin(windTime * 3);
      }
    }
    trees.userData.breeze.value = windTime;
    earth.userData.time.value = windTime;
    flock.current.children.forEach((b, i) => {
      const a = t * 0.125 + i * 0.39;
      b.position.set(
        Math.sin(a) * 16,
        19 + Math.cos(a * 2) * 2 + i * 0.34,
        Math.cos(a) * 11,
      );
      b.rotation.y = -a;
      b.children.forEach(
        (w, j) =>
          (w.rotation.z = (j ? 1 : -1) * (0.21 + 0.47 * Math.sin(t * 4 + i))),
      );
    });
  });
  return (
    <>
      <hemisphereLight args={["#fffaf2", "#daeadf", 1.82]} />
      <directionalLight
        position={[-16, 36, 25]}
        intensity={2.1}
        color="#fff2db"
        castShadow
        shadow-mapSize={window.innerWidth < 820 ? [1024, 1024] : [2048, 2048]}
        shadow-camera-near={0.1}
        shadow-camera-far={96}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-normalBias={0.025}
        shadow-bias={-0.00014}
      />
      <primitive object={earth} />
      <primitive object={buildings} />
      <primitive object={trees} />
      <Boards state={state} />
      <mesh ref={highlight}>
        <torusGeometry args={[0.59, 0.033, 6, 40]} />
        <meshBasicMaterial transparent color="#fff1a0" />
      </mesh>
      <primitive object={hero} />
      <primitive object={bike} />
      <group ref={dust}>
        {Array.from({ length: window.innerWidth < 760 ? 5 : 11 }, (_, i) => (
          <mesh key={i}>
            <icosahedronGeometry />
            <meshBasicMaterial transparent opacity={0.41} color="#ffe7b9" />
          </mesh>
        ))}
      </group>
      <Birds flock={flock} />
    </>
  );
}
export default function World({ state, paused }) {
  const [capable, setCapable] = useState(false);
  useEffect(() => {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2");
    if (!context) {
      state.current.lost();
      return;
    }
    context.getExtension("WEBGL_lose_context")?.loseContext();
    setCapable(true);
  }, [state]);
  if (!capable) return null;
  return (
    <div className="world">
      <Canvas
        frameloop={paused ? "never" : "always"}
        shadows="percentage"
        camera={{ fov: 44, near: 0.055, far: 320, position: [0, 40, 50] }}
        dpr={[1, window.innerWidth < 760 ? 1.22 : 1.55]}
        gl={{ alpha: true, antialias: window.innerWidth > 760 }}
        fallback={
          <p className="fallback">
            Open the guide to browse the portfolio without WebGL.
          </p>
        }
      >
        <ContextWatch state={state} />
        <Scene state={state} />
      </Canvas>
    </div>
  );
}
