import { useMemo, useEffect } from "react";
import * as T from "three";
import { stops, signs, surface, tilt, path } from "../lib/land";
function plaque(s) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 480;
  const ctx = c.getContext("2d");
  let gradient = ctx.createLinearGradient(0, 0, 0, 480);
  gradient.addColorStop(0, "#ad6d3b");
  gradient.addColorStop(1, "#884725");
  const enamel = s === stops[0] || s === stops[1] || s === stops[2];
  ctx.fillStyle = enamel ? "#fff2d7" : gradient;
  ctx.fillRect(0, 0, 1024, 480);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#e3af70";
  ctx.strokeRect(14, 14, 996, 452);
  ctx.fillStyle = enamel ? "#1b514d" : "#fff3d6";
  ctx.font = "bold 96px Georgia";
  ctx.fillText(s.name, 60, 140, 900);
  ctx.font = s === stops[0] ? "56px Arial" : "46px Arial";
  let line = "",
    y = 222;
  for (let word of s.board.split(" ")) {
    if (ctx.measureText(line + word).width > 910) {
      ctx.fillText(line, 60, y);
      y += s === stops[0] ? 66 : 54;
      line = "";
    }
    line += word + " ";
  }
  ctx.fillText(line, 60, y);
  if (s === stops[1]) {
    ctx.strokeStyle = "#8c8961";
    ctx.lineWidth = 8;
    ctx.beginPath();
    path.forEach((p, i) =>
      ctx[i ? "lineTo" : "moveTo"](510 + p.x * 20, 270 + p.z * 8),
    );
    ctx.stroke();
    for (const stop of stops) {
      ctx.fillStyle = stop === s ? "#aa4c2f" : "#276559";
      ctx.beginPath();
      ctx.arc(510 + stop.x * 20, 270 + stop.z * 8, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.font = "bold 30px Arial";
  ctx.fillStyle = "#ffe2a9";
  const next = stops[[5, 0, 6, 5, 6, 6, 5][stops.indexOf(s)]];
  if (!enamel)
    ctx.fillText(
      (next.x < s.x ? "\u2190 " : "") +
        next.label.toUpperCase() +
        (next.x > s.x ? " \u2192" : ""),
      60,
      416,
    );
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
export function Boards({ state }) {
  const boards = useMemo(() => stops.map(plaque), []);
  useEffect(
    () => () => {
      boards.forEach((t) => t.dispose());
      document.body.style.cursor = "";
    },
    [boards],
  );
  const marker = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff0ce";
    ctx.fillRect(0, 0, 768, 128);
    ctx.font = "bold 79px Georgia";
    ctx.fillStyle = "#24524e";
    ctx.fillText("← Tech Stack Lab", 24, 91);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }, []);
  useEffect(() => () => marker.dispose(), [marker]);
  return (
    <>
      <group position={surface(-4.6, -1.9)} quaternion={tilt(-4.6, -1.9)}>
        <mesh position-y={0.49}>
          <boxGeometry args={[0.054, 0.98, 0.07]} />
          <meshStandardMaterial color="#435d55" />
        </mesh>
        <mesh position-y={0.87}>
          <boxGeometry args={[1.38, 0.23, 0.05]} />
          <meshBasicMaterial map={marker} />
        </mesh>
      </group>
      {signs.map(({ x, z }, i) => (
        <group key={i} position={surface(x, z)} quaternion={tilt(x, z)}>
          <mesh
            position={i === 0 ? [2.68, 1, -0.76] : [2.4, 1, -0.72]}
            onClick={(e) => {
              if (e.delta < 6) {
                e.stopPropagation();
                state.current.enter?.(i);
              }
            }}
          >
            <boxGeometry args={[1.3, 2, 0.16]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          {i !== 6 && (
            <mesh
              position={[0, i === 0 ? 0.87 : 1.72, 0.077]}
              onClick={(e) => {
                e.stopPropagation();
                if (e.delta < 6) state.current.enter?.(i);
              }}
              onPointerOver={() => (document.body.style.cursor = "pointer")}
              onPointerOut={() => (document.body.style.cursor = "")}
            >
              <planeGeometry args={i === 0 ? [2.12, 0.99] : [2.81, 1.34]} />
              <meshBasicMaterial map={boards[i]} />
            </mesh>
          )}
        </group>
      ))}
    </>
  );
}
export function Birds({ flock }) {
  return (
    <group ref={flock}>
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i}>
          {[-1, 1].map((j) => (
            <group key={j}>
              <mesh position-x={j * 0.22} scale={[0.29, 0.042, 0.092]}>
                <octahedronGeometry />
                <meshStandardMaterial color="#fff8df" />
              </mesh>
              <mesh
                position-x={j * 0.47}
                scale={[0.14, 0.026, 0.057]}
                rotation-z={-0.27 * j}
              >
                <octahedronGeometry />
                <meshStandardMaterial color="#485769" />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}
