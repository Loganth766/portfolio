import { coastalRoute } from "./route";
import * as T from "three";
import {
  R,
  shore,
  path,
  surface,
  inland,
  roadDist,
  nearBuilding, wet,
} from "./land";
function groundMap() {
  const c = document.createElement("canvas");
  c.width = c.height = window.innerWidth < 800 ? 1536 : 2560;
  const ctx = c.getContext("2d"),
    scale = c.width / 56;
  ctx.translate(c.width / 2, c.height / 2);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#9ac865";
  ctx.fillRect(-28, -28, 56, 56);
  let seed = 743;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < 2400; i++) {
    const x = random() * 56 - 28,
      z = random() * 56 - 28,
      r = 0.4 + random() * 2.6,
      gradient = ctx.createRadialGradient(x, z, 0, x, z, r);
    gradient.addColorStop(0, i % 2 ? "#447f3333" : "#d3e56b55");
    gradient.addColorStop(1, "#a7d75800");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, z - r, 2 * r, 2 * r);
  }
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const [color, width] of [
    ["#acb55e", 1.94],
    ["#c7b675", 1.76],
    ["#ddbc85", 1.56],
    ["#e3c28d", 1.22],
  ]) {
    ctx.beginPath();
    path.forEach((p, i) => (i ? ctx.lineTo(p.x, p.z) : ctx.moveTo(p.x, p.z)));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 4.45, 0, 2 * Math.PI);
  ctx.fillStyle = "#f9e7c8";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 4.29, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#8a7262";
  ctx.fillRect(-5, -5, 10, 10);
  for (let row = -18; row < 19; row++)
    for (let col = -10; col < 11; col++) {
      let x = col * 0.49 + (row % 2) * 0.245,
        y = row * 0.265;
      ctx.fillStyle = [
        "#b7987d",
        "#cfb49a",
        "#ad8d71",
        "#bd9b82",
        "#d5b192",
        "#ba8f71",
        "#a69082",
      ][Math.floor(random() * 7)];
      ctx.beginPath();
      ctx.roundRect(x, y, 0.466, 0.246, 0.027);
      ctx.fill();
      ctx.fillStyle = "#fff9d82b";
      ctx.fillRect(x + 0.018, y + 0.01, 0.43, 0.016);
    }
  const pixels = ctx.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const noise = (random() - 0.5) * 19;
    for (let j = 0; j < 3; j++) pixels.data[i + j] += noise;
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
export function terrain() {
  const g = new T.Group(),
    n = 224;
  function strip(a, b, depthA, depthB, color, rings = 1, map = null) {
    const pos = [],
      uv = [],
      idx = [];
    for (let j = 0; j <= rings; j++)
      for (let i = 0; i <= n; i++) {
        const angle = (i / n) * 2 * Math.PI,
          edge = shore(angle),
          r = T.MathUtils.lerp(a === null ? 0 : edge + a, edge + b, j / rings),
          x = Math.cos(angle) * r,
          z = Math.sin(angle) * r;
        pos.push(
          ...surface(
            x,
            z,
            T.MathUtils.lerp(depthA, depthB, j / rings),
          ).toArray(),
        );
        uv.push(x / 56 + 0.5, 0.5 - z / 56);
        if (i < n && j < rings) {
          const k = j * (n + 1) + i;
          idx.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1);
        }
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color,
        map,
        roughness: 1,
        side: T.DoubleSide,
      }),
    );
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  }
  strip(null, -2, 0, 0, "white", 80, groundMap());
  strip(-2, -1.68, 0, -0.036, "#b3ce6d");
  strip(-1.68, -1.5, -0.036, -0.09, "#d7ce83");
  strip(-1.5, 0.35, -0.09, -0.33, "#f5d59a", 6);
  strip(0.35, 0.85, -0.33, -0.44, "#ffe4b4");
  strip(0.85, 1.14, -0.44, -0.48, "#fff9dc");
  strip(1.14, 1.7, -0.48, -0.53, "#95e6d7");
  strip(1.7, 2.6, -0.53, -0.58, "#53c9c2");
  strip(2.6, 4, -0.58, -0.65, "#29b7bd", 4);
  const ocean = new T.Mesh(
    new T.SphereGeometry(R - 0.65, 128, 96),
    new T.MeshStandardMaterial({ color: "#1998af", roughness: 0.53 }),
  );
  g.add(ocean, coastalRoute());
  const time = { value: 0 };
  g.userData.time = time;
  const surf = strip(0.69, 1.56, -0.387, -0.48, "#fffbe5", 4);
  surf.material.onBeforeCompile = (shader) => {
    shader.uniforms.seaTime = time;
    shader.vertexShader =
      "uniform float seaTime;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
       float longitude = atan(position.z,position.x);
       float tide = 0.13 * sin(seaTime * 1.55 + 6.0 * longitude)
                  + 0.08 * sin(22.0 * longitude - seaTime);
       vec3 radial = normalize(position);
       vec3 tangent = normalize(vec3(radial.x*radial.y, -dot(radial.xz,radial.xz), radial.z*radial.y));
       transformed += tide * tangent - radial * tide * .115;`,
      );
  };
  ocean.material.onBeforeCompile = (shader) => {
    shader.uniforms.seaTime = time;
    shader.fragmentShader =
      "uniform float seaTime;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
       vec2 sea = vViewPosition.xy;
       float ripple = sin(sea.y*15.0+seaTime*1.5+sin(sea.x*2.2+seaTime*.7))
                    + sin(sea.y*21.0-seaTime+sea.x*.45);
       diffuseColor.rgb += vec3(.14,.26,.24)*smoothstep(1.82,2.0,ripple);`,
      );
  };
  const grass = [],
    colors = [];
  let grassSeed = 768;
  const next = () =>
    (grassSeed = (grassSeed * 16807) % 2147483647) / 2147483647;
  const count = window.innerWidth < 800 ? 10500 : 28000;
  for (let i = 0; i < count; i++) {
    const x = next() * 44 - 22,
      z = next() * 44 - 22;
    if (
      !inland(x, z, 0.9) ||
      Math.hypot(x, z) < 4.48 ||
      nearBuilding(x, z) || wet(x,z) ||
      roadDist(x, z) < 0.99
    )
      continue;
    const a = next() * 6.28,
      width = 0.012 + next() * 0.017,
      dx = width * Math.cos(a),
      dz = width * Math.sin(a),
      height = 0.06 + next() * 0.17;
    const c = new T.Color(["#82b94a", "#a9cf52", "#749f37", "#c4df69"][i % 4]);
    grass.push(
      ...surface(x - dx, z - dz, -0.012).toArray(),
      ...surface(x + dx, z + dz, -0.012).toArray(),
      ...surface(x + 0.04, z + 0.012, height).toArray(),
    );
    for (let f of [0.73, 0.73, 1.14]) colors.push(c.r * f, c.g * f, c.b * f);
  }
  const blades = new T.BufferGeometry();
  blades.setAttribute("position", new T.Float32BufferAttribute(grass, 3));
  blades.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const grassMaterial = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  grassMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.grassTime = time;
    shader.vertexShader =
      "uniform float grassTime;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
       float tip = max(0.,length(position)-19.);
       transformed.x += tip*.18*sin(position.x*2.+position.z*.8+grassTime*2.);`,
      );
  };
  g.add(new T.Mesh(blades, grassMaterial));
  return g;
}
