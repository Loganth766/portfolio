export const manifest = {
  models: "/models/index.json",
  portrait: "/profile-character.png",
  icons: "/tech/",
  previews: { NexMind: "/nexmind.jpg", "TEJAS-CV": "/tejas.jpg" },
};
export const profile = {
  name: "Loganth",
  handle: "LoganthP",
  email: "loganthp55@gmail.com",
  github: "https://github.com/LoganthP",
  leetcode: "https://leetcode.com/u/loganthp-1910/",
  linkedin: "https://www.linkedin.com/in/loganth-p-158667280/",
  bio: "Hi, I’m Loganth, a Computer Science undergraduate passionate about cybersecurity, AI and software engineering. I build intelligent applications and network monitoring tools, combining cloud technologies and DevOps to solve real-world problems.",
  featured: ["NexMind", "TEJAS-CV", "EarVan"],
};
export const { previews, portrait } = manifest;
export const icon = (id) =>
  manifest.icons + id + (id === "n8n" ? ".png" : ".svg");
