import assert from "node:assert/strict";
import {
  circumference,
  inland,
  nearBuilding,
  stops,
  path,
  palms,
  roadDist,
  signs,
  surface,
  trailX,
  traversable,
  wrapZ,
} from "../lib/land.js";
for (const [i, s] of stops.entries()) {
  for (const p of path) {
    const x = Math.abs(p.x - s.x),
      z = Math.abs(p.z - s.z);
    const distance =
      i === 4
        ? Math.hypot(x, z) - 2.42
        : Math.hypot(Math.max(0, x - 2.74), Math.max(0, z - 1.72));
    assert(distance > 0.96, s.name + " overlaps path at " + p.x + ", " + p.z);
  }
  for (const dx of [-2.8, 0, 2.8])
    for (const dz of [-1.8, 0, 1.8])
      assert(inland(s.x + dx, s.z + dz, 0.95), s.name + " overlaps shore");
  const sign = signs[i];
  assert(inland(sign.x, sign.z), s.name + " sign is offshore");
}
for (const [x, z] of palms) {
  assert(inland(x, z, 0.97), "Palm offshore " + x + "," + z);
  assert(roadDist(x, z) > 1.06, "Palm on road " + x + "," + z);
}
for (let z = 13; z < circumference - 1; z += 0.1) {
  const t = wrapZ(z);
  for (const offset of [-0.4, 0, 0.4]) {
    const x = trailX(t) + offset;
    assert(
      traversable(x, t) && !nearBuilding(x, t),
      "Blocked road at " + [x, t],
    );
    assert(surface(x, t).distanceTo(surface(x, t + circumference)) < 1e-8);
  }
}
console.log(
  "All " +
    stops.length +
    " stops and " +
    palms.length +
    " palms clear the road and shoreline.",
);
