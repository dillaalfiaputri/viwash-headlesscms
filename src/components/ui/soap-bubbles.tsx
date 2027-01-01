import type { CSSProperties } from "react";

const BUBBLES = [
  { left: "8%", size: 22, duration: "11s", delay: "0s", drift: "18px" },
  { left: "18%", size: 38, duration: "15s", delay: "2s", drift: "-14px" },
  { left: "30%", size: 16, duration: "9s", delay: "4s", drift: "12px" },
  { left: "44%", size: 30, duration: "14s", delay: "1s", drift: "-20px" },
  { left: "58%", size: 24, duration: "12s", delay: "5s", drift: "16px" },
  { left: "70%", size: 42, duration: "16s", delay: "3s", drift: "-18px" },
  { left: "82%", size: 20, duration: "10s", delay: "6s", drift: "14px" },
  { left: "92%", size: 32, duration: "13s", delay: "2.5s", drift: "-12px" },
  { left: "24%", size: 14, duration: "11.5s", delay: "7s", drift: "10px" },
  { left: "64%", size: 18, duration: "10.5s", delay: "8s", drift: "-15px" },
];

export function SoapBubbles({
  tone = "light",
}: {
  tone?: "light" | "dark";
}) {
  const bubbleClass =
    tone === "dark"
      ? "border border-white/30 bg-white/10 shadow-[inset_-3px_-3px_8px_rgba(255,255,255,0.2)]"
      : "border border-[#BE185D]/20 bg-white/55 shadow-[inset_-3px_-3px_8px_rgba(190,24,93,0.12)]";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className={`viwash-bubble absolute -bottom-12 rounded-full ${bubbleClass}`}
          style={
            {
              left: b.left,
              width: `${b.size}px`,
              height: `${b.size}px`,
              "--duration": b.duration,
              "--delay": b.delay,
              "--drift": b.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
