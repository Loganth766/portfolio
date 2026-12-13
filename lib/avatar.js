import * as T from "three";
import { atelier, batch, v } from "./mesh.js";
const skin = new T.MeshStandardMaterial({
    color: "#b6805e",
    roughness: 0.82,
    emissive: "#603927",
    emissiveIntensity: 0.14,
  }),
  ink = "#15151d",
  hair = "#17151c",
  shirt = "#fff8e8",
  cloth = "#253149",
  leather = "#31262a",
  silver = "#b9b1a3";
export function person() {
  const { group, oval, rod, pipe, box, loft } = atelier(),
    root = new T.Group(),
    hips = group(root, 0, 0.84),
    chest = group(hips),
    head = group(chest, 0, 0.77, 0.014);
  loft(
    head,
    skin,
    [
      [-0.219, 0.01, 0.03, 0.06],
      [-0.206, 0.084, 0.111, 0.048],
      [-0.166, 0.137, 0.157, 0.022],
      [-0.099, 0.186, 0.184, 0.008],
      [-0.02, 0.211, 0.193],
      [0.117, 0.198, 0.194, -0.011],
      [0.19, 0.171, 0.164, -0.019],
      [0.222, 0.101, 0.132, -0.02],
      [0.239, 0, 0],
    ],
    "y",
    36,
    0.91,
  );
  const eyes = [];
  for (const s of [-1, 1]) {
    const line = (pts, c, r) =>
      pipe(
        head,
        c,
        pts.map(([x, y, z]) => [x * s, y, z]),
        r,
      );
    oval(head, skin, s * 0.206, -0.033, -0.008, 0.032, 0.061, 0.034);
    oval(head, "#83432f", s * 0.218, -0.03, 0.016, 0.013, 0.031, 0.013);
    const eye = group(head, s * 0.089, 0.018, 0.177);
    eye.rotation.y = s * 0.3;
    eyes.push(eye);
    oval(eye, "#fff1d8", 0, 0, 0, 0.042, 0.018, 0.012);
    oval(eye, "#382119", 0, 0, 0.009, 0.018, 0.018, 0.008);
    oval(eye, "#120f14", 0, 0, 0.016, 0.012, 0.012, 0.005);
    oval(eye, "#ffffff", -0.005, 0.006, 0.021, 0.004, 0.004, 0.002, 8);
    pipe(
      eye,
      "#44231c",
      [
        [-0.042, 0, 0],
        [0, 0.019, 0.01],
        [0.042, 0, 0],
      ],
      0.0026,
    );
    line(
      [
        [0.035, 0.07, 0.19],
        [0.083, 0.086, 0.179],
        [0.122, 0.084, 0.158],
        [0.158, 0.069, 0.137],
      ],
      hair,
      0.009,
    );
    line(
      [
        [0.025, 0.016, 0.221],
        [0.04, -0.035, 0.216],
        [0.09, -0.045, 0.205],
        [0.156, -0.033, 0.18],
        [0.181, 0.028, 0.154],
      ],
      silver,
      0.003,
    );
    line(
      [
        [0.023, 0.016, 0.222],
        [0.029, 0.048, 0.222],
        [0.086, 0.059, 0.211],
        [0.161, 0.059, 0.182],
        [0.19, 0.054, 0.155],
        [0.182, 0.015, 0.154],
      ],
      ink,
      0.009,
    );
    line(
      [
        [0.184, 0.041, 0.166],
        [0.21, 0.039, 0.077],
        [0.216, 0.021, -0.045],
      ],
      ink,
      0.007,
    );
    oval(head, silver, 0.177 * s, 0.046, 0.17, 0.004, 0.004, 0.004);
    line(
      [
        [0, -0.095, 0.199],
        [0.047, -0.095, 0.192],
        [0.083, -0.089, 0.174],
      ],
      "#572925",
      0.0045,
    );
    line(
      [
        [0.005, -0.075, 0.2],
        [0.051, -0.073, 0.192],
        [0.086, -0.092, 0.169],
      ],
      "#422820",
      0.006,
    );
    oval(head, hair, s * 0.194, 0.08, -0.02, 0.022, 0.095, 0.093);
  }
  pipe(
    head,
    silver,
    [
      [-0.024, 0.03, 0.222],
      [0, 0.035, 0.227],
      [0.024, 0.03, 0.222],
    ],
    0.004,
  );
  loft(head, skin, [
    [-0.057, 0.008, 0.008, 0.196],
    [-0.048, 0.045, 0.029, 0.195],
    [-0.03, 0.035, 0.034, 0.201],
    [0.046, 0.018, 0.013, 0.18],
  ]);
  oval(head, "#a15543", 0, -0.106, 0.191, 0.052, 0.009, 0.008);
  oval(head, hair, 0, 0.128, -0.057, 0.221, 0.157, 0.214, 28);
  oval(head, hair, 0, 0.034, -0.111, 0.206, 0.161, 0.126);
  // Layered locks follow the part and taper at the temple.
  for (let i = 0; i < 17; i++) {
    const t = i / 16,
      x = t * 0.32 - 0.16,
      y =
        0.106 +
        0.039 * t +
        0.043 * Math.sin(t * 3.14) +
        0.009 * Math.cos(t * 8),
      z = 0.159 - 0.056 * (2 * t - 1) ** 2;
    const lock = oval(
      head,
      i % 3 === 1 ? "#211f27" : hair,
      x,
      y + 0.046,
      z - 0.038,
      0.049 + 0.013 * Math.sin(i),
      0.071 + 0.016 * Math.sin(t * 3),
      0.091,
    );
    lock.rotation.set(0.49, -0.46, -0.69 + 0.29 * t);
    pipe(
      head,
      "#24212a",
      [
        [x - 0.022, y, z],
        [x + 0.012, y + 0.038, z + 0.024],
        [x + 0.043, y + 0.084, z - 0.008],
        [x + 0.049, y + 0.107, z - 0.078],
      ],
      0.005,
    );
  }
  batch(head);
  rod(chest, skin, [0, 0.47, 0], [0, 0.61, 0], 0.096, 0.088);
  loft(
    chest,
    shirt,
    [
      [0.045, 0.161, 0.1],
      [0.066, 0.177, 0.112],
      [0.078, 0.175, 0.113],
      [0.15, 0.166, 0.105],
      [0.39, 0.206, 0.128],
      [0.484, 0.225, 0.114],
      [0.535, 0.18, 0.083],
      [0.557, 0.095, 0.086],
    ],
    "y",
    24,
    0.84,
  );
  pipe(
    chest,
    "#e2d7c0",
    [
      [0, 0.055, 0.11],
      [0, 0.31, 0.124],
      [0, 0.492, 0.118],
    ],
    0.008,
  );
  for (let i = 0; i < 5; i++)
    oval(
      chest,
      "#b99360",
      0,
      0.104 + i * 0.083,
      0.122 + 0.008 * Math.sin(i * 0.69),
      0.009,
      0.009,
      0.005,
    );
  for (const s of [-1, 1])
    box(chest, shirt, s * 0.068, 0.512, 0.104, 0.083, 0.121, 0.024).rotation.z =
      s * 0.51;
  for (const side of [-1, 1])
    pipe(
      chest,
      "#28344a",
      [
        [side * 0.086, 0.546, 0.077],
        [side * 0.094, 0.48, 0.117],
        [side * 0.054, 0.369, 0.139],
        [side * 0.009, 0.286, 0.137],
      ],
      0.006,
    );
  box(chest, "#28344a", 0, 0.235, 0.138, 0.084, 0.105, 0.009, 0.004);
  box(chest, "#fffaf0", 0, 0.235, 0.144, 0.072, 0.092, 0.004, 0.002);
  box(chest, silver, 0, 0.284, 0.146, 0.014, 0.018, 0.006);
  oval(hips, cloth, 0, 0, 0, 0.178, 0.105, 0.112);
  rod(hips, leather, [0, 0.018, 0], [0, 0.065, 0], 0.185, 0.185, 32).scale.z =
    0.65;
  box(hips, silver, 0, 0.041, 0.118, 0.074, 0.04, 0.012);
  batch(hips);
  batch(chest);
  const limbs = [-1, 1].map((s) => {
    const arm = group(chest, s * 0.219, 0.458),
      elbow = group(arm, 0, -0.304),
      hand = group(elbow, 0, -0.307);
    oval(arm, shirt, 0, 0, 0, 0.081, 0.082, 0.086);
    rod(arm, shirt, [0, 0, 0], [0, -0.281, 0], 0.081, 0.063);
    rod(arm, "#efe7d7", [0, -0.207, 0], [0, -0.277, 0], 0.075, 0.074);
    oval(elbow, skin, 0, 0, 0, 0.053, 0.058, 0.054);
    rod(elbow, skin, [0, 0, 0], [0, -0.28, 0], 0.055, 0.034);
    if (s === 1) {
      rod(elbow, leather, [0, -0.226, 0], [0, -0.265, 0], 0.044);
      oval(elbow, silver, 0.042, -0.245, 0, 0.012, 0.031, 0.031);
      oval(elbow, ink, 0.05, -0.245, 0, 0.006, 0.025, 0.025);
    }
    oval(hand, skin, 0, 0, 0, 0.042, 0.066, 0.051);
    for (let i = 0; i < 4; i++)
      oval(
        hand,
        skin,
        -s * 0.009,
        -0.05,
        0.033 - 0.022 * i,
        0.021,
        0.036,
        0.012,
        10,
      );
    oval(hand, skin, -s * 0.031, -0.009, 0.04, 0.021, 0.04, 0.021);
    const leg = group(hips, s * 0.091),
      knee = group(leg, 0, -0.37),
      foot = group(knee, 0, -0.373);
    oval(leg, cloth, 0, 0, 0, 0.089, 0.088, 0.101);
    rod(leg, cloth, [0, 0, 0], [0, -0.37, 0], 0.094, 0.073, 16);
    oval(knee, cloth, 0, 0, 0, 0.073, 0.077, 0.073);
    rod(knee, cloth, [0, 0, 0], [0, -0.399, 0], 0.073, 0.061, 16);
    oval(foot, "#e4dfd2", 0, -0.038, 0.042, 0.075, 0.058, 0.139);
    box(foot, "#bcb8ad", 0, -0.081, 0.047, 0.144, 0.03, 0.258, 0.015);
    for (let j = 0; j < 3; j++)
      rod(
        foot,
        "#c9c1af",
        [-0.037, 0.005, 0.045 + j * 0.016],
        [0.037, 0.005, 0.045 + j * 0.016],
        0.004,
      );
    [arm, elbow, hand, leg, knee, foot].forEach(batch);
    return { s, arm, elbow, leg, knee, foot, hand };
  });
  let time = 0,
    cycle = 0,
    wave = 0,
    walk = 0;
  const { lerp, damp } = T.MathUtils;
  root.userData.animate = (
    dt,
    speed,
    sitting,
    greet,
    ride = 0,
    steer = 0,
    reverse = 0,
  ) => {
    time += dt;
    cycle += dt * (5 + speed * 1.86);
    wave = damp(wave, Number(greet), 9, dt);
    walk = damp(walk, Math.min(1, speed * 0.54), 10, dt);
    const seat = sitting ? 1 : ride,
      step = walk * (1 - seat),
      stride = Math.sin(cycle) * step;
    hips.position.y = 0.84 + 0.03 * ride + 0.027 * Math.abs(stride);
    chest.rotation.x = 0.14 * ride + 0.07 * step;
    chest.rotation.y = 0.072 * stride;
    chest.scale.y = 1 + 0.012 * Math.sin(time * 2.8) * (1 - ride);
    head.rotation.y = 0.112 * Math.sin(time * 1.61) * (1 - ride) + steer * 0.18;
    head.rotation.x = 0.034 * Math.sin(time * 2) - 0.12 * ride;
    for (const eye of eyes)
      eye.scale.y = Math.max(
        0.07,
        Math.min(1, Math.abs(((time + 1) % 3.9) - 2) * 13),
      );
    for (const { s, arm, elbow, leg, knee, foot, hand } of limbs) {
      const greet = s < 0 ? wave * (1 - seat) : 0;
      leg.position.x = s * (0.091 + 0.102 * ride);
      leg.rotation.x = lerp(
        s * stride * 0.53 - 0.095 * step,
        sitting ? -1.51 : -1.3,
        seat,
      );
      knee.rotation.x = lerp(
        Math.max(0, -s * Math.cos(cycle)) * 0.74 * step + 0.11 * step,
        sitting ? 1.51 : 1.37,
        seat,
      );
      if (reverse > 0) {
        const paddle = Math.min(1, reverse) * ride;
        leg.rotation.x = lerp(
          leg.rotation.x,
          -0.29 + s * Math.sin(cycle) * 0.25,
          paddle,
        );
        knee.rotation.x = lerp(
          knee.rotation.x,
          0.24 + Math.max(0, s * Math.cos(cycle)) * 0.42,
          paddle,
        );
      }
      foot.rotation.x = -(leg.rotation.x + knee.rotation.x) * seat;
      arm.rotation.set(
        lerp(-s * stride * 0.48 - 0.04 - greet * 0.64, -0.83, ride),
        0,
        s * (0.115 + greet * 1.06),
      );
      elbow.rotation.set(
        lerp(-0.13 - 0.35 * step - greet * 1.43, -0.82, ride),
        0,
        s * greet * (0.49 + 0.26 * Math.sin(time * 8)),
      );
      hand.rotation.x = -ride * 0.44;
      if (ride > 0) {
        // Two-bone reach in shoulder coordinates, following each moving grip.
        const a = steer * 0.34,
          target = v(s * 0.29, 1.093, -0.374).applyAxisAngle(v(0, 1, 0), a);
        target.z += 0.96;
        target
          .sub(hips.position)
          .applyQuaternion(chest.quaternion.clone().invert())
          .sub(arm.position);
        const d = Math.min(0.61, target.length()),
          side = v(s * 0.25, -1, 0);
        target.normalize();
        side.addScaledVector(target, -target.dot(side)).normalize();
        const bend = target
          .clone()
          .multiplyScalar(d * 0.5)
          .addScaledVector(side, Math.sqrt(0.3055 ** 2 - d * d * 0.25));
        const upper = new T.Quaternion().setFromUnitVectors(
          v(0, -1, 0),
          bend.clone().normalize(),
        );
        const lower = new T.Quaternion().setFromUnitVectors(
          v(0, -1, 0),
          target.multiplyScalar(d).sub(bend).normalize(),
        );
        arm.quaternion.slerp(upper, ride);
        elbow.quaternion.slerp(upper.invert().multiply(lower), ride);
      }
    }
  };
  return root;
}
