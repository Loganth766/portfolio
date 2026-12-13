import * as T from "three";
import {
  circumference,
  place,
  ponds,
  surface,
  trailWidth,
  trailX,
  trailScenery,
} from "./land.js";
import { atelier, batch } from "./mesh.js";

export function coastalRoute() {
  const root = new T.Group();
  const { box, add, rod, oval } = atelier();
  // Sample every strip on the same curved surface used by the rider.
  function ribbon(start, end, edges, heights, color, columns = 4) {
    const pos = [],
      indices = [];
    const n = Math.ceil((end - start) / 0.25);
    for (let i = 0; i <= n; i++) {
      const z = start + ((end - start) * i) / n;
      const [left, right] = edges(z);
      for (let j = 0; j <= columns; j++) {
        const fraction = j / columns;
        const x = T.MathUtils.lerp(left, right, fraction);
        const h = T.MathUtils.lerp(heights[0], heights[1], fraction);
        pos.push(...surface(x, z, h).toArray());
        if (i < n && j < columns) {
          const k = (columns + 1) * i + j;
          const next = k + columns + 1;
          indices.push(k, next, k + 1, k + 1, next, next + 1);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(
      root,
      geo,
      new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: 1 }),
    );
  }
  const edges = (z) => [trailX(z) - trailWidth(z), trailX(z) + trailWidth(z)];
  ribbon(17, circumference - 17, edges, [-0.012, -0.012], "#a1bd73", 44);
  for (const side of [-1, 1]) {
    ribbon(
      17,
      circumference - 17,
      (z) => {
        const bank = trailX(z) + side * trailWidth(z);
        return side > 0 ? [bank, bank + 0.98] : [bank - 0.98, bank];
      },
      side > 0 ? [-0.012, -0.7] : [-0.7, -0.012],
      "#ddc594",
    );
  }
  // Both ends meet the lanes in town.
  const center = (z) => {
    if (z < 13) return T.MathUtils.lerp(-5, trailX(13), (z - 11) / 2);
    if (z > circumference - 1)
      return T.MathUtils.lerp(trailX(-1), 4, (z - circumference + 1) / 2.1);
    return trailX(z);
  };
  ribbon(
    11,
    circumference + 1.1,
    (z) => [center(z) - 1, center(z) + 1],
    [0.012, 0.012],
    "#dec192",
  );
  for (const [cx, cz, rx, rz] of ponds) {
    const positions = [],
      indices = [];
    for (let ring = 0; ring <= 8; ring++)
      for (let i = 0; i <= 48; i++) {
        const a = (i * Math.PI) / 24,
          r = ring / 8;
        positions.push(
          ...surface(
            cx + rx * r * Math.cos(a),
            cz + rz * r * Math.sin(a),
            0.031,
          ).toArray(),
        );
        const k = ring * 49 + i;
        if (ring < 8 && i < 48)
          indices.push(k, k + 49, k + 1, k + 1, k + 49, k + 50);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(
      root,
      geo,
      new T.MeshStandardMaterial({
        color: "#64b7b0",
        roughness: 0.26,
        side: T.DoubleSide,
      }),
    );
  }
  const props = new T.Group();
  function prop(x, z) {
    const g = place(new T.Group(), x, z);
    props.add(g);
    return g;
  }
  for (let z = 27; z <= 33; z += 0.23) {
    const g = prop(trailX(z), z);
    box(g, "#ae885f", 0, -0.028, 0, 2.84, 0.12, 0.216);
    if (Math.round((z - 27) / 0.23) % 4 === 0)
      for (const side of [-1, 1]) {
        rod(g, "#705d4b", [side * 1.35, 0, 0], [side * 1.35, 0.79, 0], 0.055);
        rod(
          g,
          "#796752",
          [side * 1.35, 0.72, -0.47],
          [side * 1.35, 0.72, 0.47],
          0.038,
        );
      }
  }
  for (let z = -34; z <= -29; z += 0.42) {
    const g = prop(trailX(z), z);
    box(g, "#c5b89c", 0, -0.008, 0, 2.74, 0.08, 0.4);
  }
  for (const { i, x, z, kind } of trailScenery) {
    const g = prop(x, z);
    if (kind === "pine") {
      rod(g, "#785e45", [0, 0, 0], [0, 1.9, 0], 0.13, 0.079);
      for (let j = 0; j < 3; j++)
        add(
          g,
          new T.ConeGeometry(0.88 - j * 0.18, 1.54 - j * 0.2, 8),
          j === 2 ? "#659779" : "#497c65",
          0,
          1.4 + j * 0.59,
          0,
        );
    } else if (kind === "ridge") {
      const h = 1.5 + 2 * (Math.sin(i * 3.8) * 0.5 + 0.5);
      add(g, new T.ConeGeometry(1.35, h, 5), "#9caeae", 0, h * 0.45, 0);
      add(g, new T.ConeGeometry(0.78, h * 0.58, 5), "#e9eee2", 0, h * 0.68, 0);
    } else oval(g, "#d7c593", 0, 0.17, 0, 1.04, 0.43, 0.78);
  }
  props.updateMatrixWorld(true);
  const flat = new T.Group();
  props.traverse((m) => {
    if (m.isMesh) {
      const copy = m.clone();
      copy.matrix.copy(m.matrixWorld);
      copy.matrix.decompose(copy.position, copy.quaternion, copy.scale);
      flat.add(copy);
    }
  });
  root.add(batch(flat));
  return root;
}
