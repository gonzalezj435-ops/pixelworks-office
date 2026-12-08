import { useEffect, useRef } from "react";
import { drawPerson, type PersonStyle } from "../engine/iso";
import { AVATAR_STYLE } from "../engine/scene";

export default function Portrait({
  person,
  size = 46,
  flip = false
}: {
  person?: PersonStyle;
  size?: number;
  flip?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.imageSmoothingEnabled = false;
    drawPerson(ctx, cv.width / 2, cv.height - 3, person ?? AVATAR_STYLE, 0, {
      scale: 1.18,
      flip
    });
  }, [person, flip]);

  return (
    <canvas
      ref={ref}
      className="portrait"
      width={44}
      height={44}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}
