import { profile } from "../lib/profile";
import "./exhibits.css";

export const metadata = {
  title: profile.name + "’s World — Software Engineering Portfolio",
  description:
    "Walk through " +
    profile.name +
    "’s projects in AI, computer vision and assistive audio. Explore NexMind, TEJAS-CV and EarVan.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
