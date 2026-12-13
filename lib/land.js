import { profile } from "./profile.js";
import { Vector3, Quaternion, Euler, Matrix4, CatmullRomCurve3 } from "three";
export const R = 19;
export const stops = [
  {
    name: "About Me",
    label: "About Me",
    kind: "Computer Science & Engineering",
    x: 0,
    z: -6.8,
    color: "#73b6a4",
    board:
      "I’m Loganth. I build software for AI, cybersecurity and network analysis.",
    text: profile.bio,
  },
  {
    name: "Field Station",
    label: "Field Station",
    kind: "Woodland trails",
    x: -13,
    z: -6.5,
    color: "#a67954",
    board: "Trail map",
    text: "Follow the sand road northwest into the woods, or return through town to the lakeside.",
  },
  {
    name: "Boathouse",
    label: "Boathouse",
    kind: "Freshwater lake",
    x: 13,
    z: -5.6,
    color: "#678d95",
    board: "Lakeside jetty",
    text: "Walk out onto the timber jetty. The ridge road continues beyond the north shore.",
  },
  {
    name: "EarVan",
    label: "EarVan",
    kind: "Assistive audio",
    x: -12,
    z: 8.9,
    color: "#db7f8b",
    board: "Make speech and everyday sounds easier to distinguish.",
    text: "I built EarVan to help people with hearing difficulties follow speech and recognise sounds around them. It processes live audio and uses sound classification to distinguish voices from background noise.",
    tech: "Python · Signal processing · Audio classification",
  },
  {
    name: "Chai by the sea",
    label: "Contact Me",
    kind: "Get in touch",
    x: 9.1,
    z: 13.6,
    color: "#c5694e",
    board: "Have a project in mind? Pull up a stool and say hello.",
    text: "I’d love to hear about software engineering opportunities, research ideas or something you’re building. You can reach me by email or on LinkedIn.",
  },
  {
    name: "Tech Stack Lab",
    label: "Tech Stack Lab",
    kind: "Interactive skills exhibition",
    x: -6.9,
    z: -8.9,
    color: "#39ada6",
    board: "Scatter the spheres and discover the tools behind my projects.",
  },
  {
    name: "Project Observatory",
    label: "Project Observatory",
    kind: "GitHub gallery",
    x: 7.38,
    z: 4.09,
    color: "#806cb0",
    board: "Browse my public repositories, featured work and releases.",
  },
];
export const route = [
  [0, -3.94],
  [0, 0],
  [-6, -0.7],
  [-12, -2.6],
  [-17, 1],
  [-17, 8],
  [-15.5, 12.8],
  [-11, 13.5],
  [-5, 11],
  [0, 7.2],
  [4.1, 10],
  [5.6, 16.7],
  [10, 18.2],
  [14.8, 11],
  [16, 3],
  [13, -1.25],
  [8, -0.35],
  [4, 1.1],
  [0, 0],
  [-5.6, -1.1],
  [-6.9, -4.55],
  [-5.6, -1.1],
  [0, 0],
  [0, 7.2],
  [7.38, 7.75],
];
export const path = new CatmullRomCurve3(
  route.map(([x, z]) => new Vector3(x, 0, z)),
).getPoints(400);
export function shore(a) {
  return (
    24.5 +
    1.1 * Math.sin(3 * a + 0.65) +
    0.85 * Math.cos(5 * a) +
    0.65 * Math.sin(8 * a)
  );
}
export function inland(x, z, margin = 1) {
  return Math.hypot(x, z) < shore(Math.atan2(z, x)) * margin;
}
export function nearBuilding(x, z) {
  return stops.some((s, i) => {
    const dx = Math.abs(x - s.x),
      dz = Math.abs(z - s.z);
    if (i === 1 || i === 2)
      return Math.abs(dx - 1.92) < 0.24 && Math.abs(dz - 1.35) < 0.24;
    if (i === 6) return Math.hypot(dx, dz) < 2.46;
    return dx < 3.06 && dz < 2.15;
  });
}
export function roadDist(x, z) {
  let d = Infinity;
  for (const p of path) d = Math.min(d, (p.x - x) ** 2 + (p.z - z) ** 2);
  const lane = z >= 11 || z <= 1 ? Math.abs(x - trailX(z)) : Infinity;
  return Math.min(Math.sqrt(d), lane);
}
export const circumference = Math.PI * 2 * R;
export function wrapZ(z) {
  return z - circumference * Math.floor(z / circumference + 0.5);
}
export function trailX(z) {
  const a = z / R;
  const lakeBend = 1.25 * Math.exp(-(wrapZ(z + 12) ** 2) / 14);
  return (
    2 - 6 * Math.sin(a) + 2 * Math.cos(2 * a) - 3 * Math.sin(2 * a) - lakeBend
  );
}
export function trailWidth(z) {
  const t = wrapZ(z);
  // Taper each headland down to the width of its crossing.
  const bank = Math.min(Math.abs(t - 30) - 3, Math.abs(t + 31.5) - 2.5);
  const blend = Math.max(0, Math.min(1, bank / 2.4));
  const width = 6.8 + 1.6 * Math.sin((3 * z) / R);
  return 1.52 + (width - 1.52) * blend * blend * (3 - 2 * blend);
}
export function elevation(x, z) {
  const distance = wrapZ(z + 47);
  return (
    2.6 *
    Math.exp(-(distance ** 2) / 55) *
    Math.exp(-((x - trailX(z)) ** 2) / 80)
  );
}
export const ponds = [
  [13, -11.9, 3.6, 3.15],
  [-19, 0.5, 1.25, 0.85],
  [trailX(39) + 3.5, 39, 1.35, 0.95],
];
export function wet(x, z) {
  return ponds.some(
    ([cx, cz, rx, rz]) => ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 < 1,
  );
}
export const trailScenery = Array.from({ length: 110 }, (_, i) => {
  const z = 18 + i * 0.76,
    side = i % 2 ? 1 : -1,
    width = trailWidth(z),
    t = wrapZ(z);
  const x = trailX(z) + side * (2.65 + ((i * 0.618) % 1) * (width - 2.7));
  const kind =
    t > 34 && t < 56 ? "pine" : t < -35 && t > -55 ? "ridge" : "dune";
  return {
    i,
    x,
    z: t,
    width,
    kind,
    radius: kind === "pine" ? 0.26 : kind === "ridge" ? 1.15 : 0.82,
  };
}).filter((p) => p.width >= 3 && !wet(p.x, p.z));
export function traversable(x, z) {
  const shoreLand = inland(x, z, 0.975);
  const routeLand =
    Math.abs(z) > 15 && Math.abs(x - trailX(z)) < trailWidth(z) - 0.25;
  const jetty = Math.abs(x - 13) < 0.55 && z >= -11.1 && z < -6;
  return (
    (shoreLand || routeLand) &&
    (!wet(x, z) || jetty) &&
    (Math.abs(z) < 17 ||
      !trailScenery.some(
        (p) => (x - p.x) ** 2 + wrapZ(z - p.z) ** 2 < p.radius ** 2,
      ))
  );
}
export function surface(x, z, h = 0) {
  const a = x / R,
    b = z / R,
    r = R + h + elevation(x, z);
  return new Vector3(
    Math.sin(a),
    Math.cos(a) * Math.cos(b),
    Math.cos(a) * Math.sin(b),
  ).multiplyScalar(r);
}
export function tilt(x, z) {
  if (elevation(x, z) > 0.005) {
    const east = surface(x + 0.02, z)
      .sub(surface(x - 0.02, z))
      .normalize();
    const forward = surface(x, z + 0.02)
      .sub(surface(x, z - 0.02))
      .normalize();
    const up = forward.clone().cross(east).normalize();
    return new Quaternion().setFromRotationMatrix(
      new Matrix4().makeBasis(east, up, east.clone().cross(up)),
    );
  }
  return new Quaternion().setFromEuler(new Euler(z / R, 0, -x / R, "XYZ"));
}
export function place(object, x, z, h = 0, heading = 0) {
  object.position.copy(surface(x, z, h));
  object.quaternion.copy(tilt(x, z));
  object.rotateY(heading);
  return object;
}
export const signs = stops.map((s, i) => ({
  x: s.x - (i === 0 ? 2.68 : 2.4),
  z: s.z + (i === 0 ? 4.25 : 2.65),
}));
export const palms = [
  [-4.7, 1.8],
  [7.1, -2.1],
  [-3.4, -4.1],
  [3.7, -6.1],
  [-10.32, 3.7],
  [11, 4.7],
  [3, 16.6],
  [-9.5, 19],
  [-9.5, 16.5],
  [15, 14.8],
  [16, -9],
  [-17, -7.5],
  [18.5, 4.5],
  [-18.65, 9.6],
  [0.8, 20.1],
];
