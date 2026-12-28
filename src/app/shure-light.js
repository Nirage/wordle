"use client";

import { gsap } from "gsap";
import { useEffect, useId, useRef } from "react";
import { createShureLightRoute, shureLightTrail, shureTrailFade, TRAIL_PHASE } from "./shure-light-motion.mjs";

const SWEEP_SECONDS = 0.75;
const CYCLE_SECONDS = SWEEP_SECONDS * (1 + TRAIL_PHASE) + 2;

export default function ShureLight() {
  const gradientId = useId();
  const trailGradientId = useId();
  const canvas = useRef(null);
  const light = useRef(null);
  const core = useRef(null);
  const trail = useRef(null);
  const trailGradient = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation;

    function updateAnimation() {
      animation?.kill();
      animation = undefined;

      if (document.documentElement.dataset.theme !== "shure" || reducedMotion.matches) return;

      const state = { time: 0 };
      let route = createShureLightRoute(1, 1 + Math.random() * 0.9);
      let iteration = 1;

      function draw() {
        const points = shureLightTrail(route, undefined, state.time / SWEEP_SECONDS, canvas.current.clientWidth, canvas.current.clientHeight);
        let path = `M ${points[0].x} ${points[0].y}`;
        for (let index = 1; index < points.length - 1; index++) {
          const point = points[index];
          const next = points[index + 1];
          path += ` Q ${point.x} ${point.y} ${(point.x + next.x) / 2} ${(point.y + next.y) / 2}`;
        }
        const lastControl = points.at(-2);
        const head = points.at(-1);
        path += ` Q ${lastControl.x} ${lastControl.y} ${head.x} ${head.y}`;
        const fade = shureTrailFade(points[0].x, head.x, route.direction);
        trail.current.setAttribute("d", path);
        trail.current.setAttribute("stroke-opacity", fade.opacity);
        trailGradient.current.setAttribute("x1", points[0].x);
        trailGradient.current.setAttribute("x2", fade.endX);
        for (const circle of [light.current, core.current]) {
          circle.setAttribute("cx", head.x);
          circle.setAttribute("cy", head.y);
        }
      }

      draw();
      animation = gsap.to(state, {
        time: CYCLE_SECONDS,
        duration: CYCLE_SECONDS,
        ease: "none",
        repeat: -1,
        onUpdate() {
          while (iteration < this.iteration()) {
            route = createShureLightRoute(-route.direction, route.endY);
            iteration++;
          }
          draw();
        },
      });
    }

    const observer = new MutationObserver(updateAnimation);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    reducedMotion.addEventListener("change", updateAnimation);
    updateAnimation();

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", updateAnimation);
      animation?.kill();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden [[data-theme=shure]_&]:block">
      <svg ref={canvas} className="size-full">
        <defs>
          <radialGradient id={gradientId}>
            <stop offset="0%" stopColor="#fff" />
            <stop offset="18%" stopColor="#fff" />
            <stop offset="26%" stopColor="#adff43" />
            <stop offset="45%" stopColor="#adff43" stopOpacity=".35" />
            <stop offset="100%" stopColor="#adff43" stopOpacity="0" />
          </radialGradient>
          <linearGradient ref={trailGradient} id={trailGradientId} gradientUnits="userSpaceOnUse" y1="0" y2="0">
            <stop offset="0%" stopColor="#adff43" stopOpacity="0" />
            <stop offset="20%" stopColor="#adff43" stopOpacity=".45" />
            <stop offset="100%" stopColor="#adff43" />
          </linearGradient>
        </defs>
        <path ref={trail} fill="none" stroke={`url(#${trailGradientId})`} strokeOpacity="0" strokeWidth="72" strokeLinecap="round" strokeLinejoin="round" className="[filter:drop-shadow(0_0_27px_#adff43)]" />
        <circle ref={light} cx="5%" cy="50%" r="105" fill={`url(#${gradientId})`} />
        <circle ref={core} cx="5%" cy="50%" r="24" fill="#fff" />
      </svg>
    </div>
  );
}
