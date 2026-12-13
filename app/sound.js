"use client";
import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
export default function SoundButton({ state }) {
  const [playing, setPlaying] = useState(false);
  const audio = useRef(null);
  useEffect(
    () => () => {
      state.current.engine?.(false, 0);
      delete state.current.engine;
      audio.current?.close();
    },
    [],
  );
  async function toggle() {
    if (!audio.current) {
      const a = new AudioContext(),
        buffer = a.createBuffer(1, a.sampleRate * 4, a.sampleRate),
        samples = buffer.getChannelData(0);
      let value = 0;
      for (let i = 0; i < samples.length; i++) {
        value = 0.97 * value + 0.03 * (Math.random() * 2 - 1);
        samples[i] =
          value * (0.4 + 0.3 * Math.sin((i / samples.length) * 2 * Math.PI));
      }
      const source = a.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(a.destination);
      source.start();
      // A four-stroke single fires once per two crankshaft revolutions.
      const cycle = a.createBuffer(
        1,
        Math.round(a.sampleRate * 0.125),
        a.sampleRate,
      );
      const wave = cycle.getChannelData(0);
      for (let i = 0; i < wave.length; i++) {
        const t = i / a.sampleRate;
        wave[i] =
          (1 - Math.exp(-t * 720)) *
          Math.exp(-t * 41) *
          (Math.sin(2 * Math.PI * (52 * t + 0.55 * (1 - Math.exp(-t * 62)))) +
            0.24 * Math.sin(2 * Math.PI * 108 * t)) *
          Math.min(1, (wave.length - i) / 100);
      }
      let voice;
      state.current.engine = (running, speed) => {
        if (running && !voice) {
          const pulse = a.createBufferSource(),
            gain = a.createGain();
          pulse.buffer = cycle;
          pulse.loop = true;
          pulse.playbackRate.value = 0.65;
          gain.gain.value = 0;
          gain.gain.linearRampToValueAtTime(0.32, a.currentTime + 0.09);
          pulse.connect(gain).connect(a.destination);
          pulse.onended = () => {
            pulse.disconnect();
            gain.disconnect();
          };
          pulse.start();
          voice = { pulse, gain };
        }
        if (!voice) return;
        if (running)
          voice.pulse.playbackRate.setTargetAtTime(
            1 + speed * 0.24,
            a.currentTime,
            0.15,
          );
        else {
          voice.gain.gain.cancelScheduledValues(a.currentTime);
          voice.gain.gain.setValueAtTime(voice.gain.gain.value, a.currentTime);
          voice.gain.gain.linearRampToValueAtTime(0, a.currentTime + 0.12);
          voice.pulse.stop(a.currentTime + 0.13);
          voice = null;
        }
      };
      audio.current = a;
    }
    if (playing) await audio.current.suspend();
    else await audio.current.resume();
    setPlaying(!playing);
  }
  return (
    <button
      className="round"
      aria-label={playing ? "Mute sounds" : "Play ocean and engine sounds"}
      onClick={toggle}
    >
      {playing ? <Volume2 size={18} /> : <VolumeX size={18} />}
    </button>
  );
}
