"use client";

import { gsap } from "gsap";
import { useEffect, useId, useRef } from "react";
import { createShureLightRoute, shureLightFrame, shureTrailFade, CYCLE_SECONDS } from "../app/shure-light-motion.mjs";

function LightBeam({ beamRef, color, coreColor = "#fff", intense = false }) {
  const gradientId = useId();
  const trailGradientId = useId();
  return (
    <g ref={beamRef}>
      <defs>
        <radialGradient id={gradientId}>
          <stop offset="0%" stopColor={coreColor} />
          <stop offset="18%" stopColor={coreColor} />
          <stop offset="26%" stopColor={color} />
          <stop offset="45%" stopColor={color} stopOpacity={intense ? ".65" : ".35"} />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={trailGradientId} gradientUnits="userSpaceOnUse" y1="0" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="20%" stopColor={color} stopOpacity={intense ? ".7" : ".45"} />
          <stop offset="100%" stopColor={color} />
        </linearGradient>
      </defs>
      <path fill="none" stroke={`url(#${trailGradientId})`} strokeOpacity="0" strokeWidth="72" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${intense ? 36 : 27}px ${color})` }} />
      <circle cx="5%" cy="50%" r="105" fill={`url(#${gradientId})`} />
      <circle cx="5%" cy="50%" r="24" fill={coreColor} />
    </g>
  );
}

function drawBeam(beam, { points, direction }, intense = false) {
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length - 1; index++) {
    const point = points[index];
    const next = points[index + 1];
    path += ` Q ${point.x} ${point.y} ${(point.x + next.x) / 2} ${(point.y + next.y) / 2}`;
  }
  const lastControl = points.at(-2);
  const head = points.at(-1);
  path += ` Q ${lastControl.x} ${lastControl.y} ${head.x} ${head.y}`;
  const fade = shureTrailFade(points[0].x, head.x, direction);
  const trail = beam.querySelector("path");
  const trailGradient = beam.querySelector("linearGradient");
  trail.setAttribute("d", path);
  trail.setAttribute("stroke-opacity", Math.min(1, fade.opacity * (intense ? 1.4 : 1)));
  trailGradient.setAttribute("x1", points[0].x);
  trailGradient.setAttribute("x2", fade.endX);
  for (const circle of beam.querySelectorAll("circle")) {
    circle.setAttribute("cx", head.x);
    circle.setAttribute("cy", head.y);
  }
}

export default function ShureLight() {
  const canvas = useRef(null);
  const greenBeam = useRef(null);
  const blackBeam = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation;

    function updateAnimation() {
      animation?.kill();
      animation = undefined;

      if (document.documentElement.dataset.theme !== "shure" || reducedMotion.matches) return;

      const state = { time: 0 };
      let route = createShureLightRoute(1, 1 + Math.random() * 0.9);
      let previousRoute;
      let iteration = 1;

      function draw() {
        const { clientWidth: width, clientHeight: height } = canvas.current;
        drawBeam(greenBeam.current, shureLightFrame(route, previousRoute, state.time, width, height));
        drawBeam(blackBeam.current, shureLightFrame(route, previousRoute, state.time, width, height, true), true);
      }

      draw();
      animation = gsap.to(state, {
        time: CYCLE_SECONDS,
        duration: CYCLE_SECONDS,
        ease: "none",
        repeat: -1,
        onUpdate() {
          while (iteration < this.iteration()) {
            previousRoute = route;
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
        <LightBeam beamRef={blackBeam} color="#000" coreColor="#000" intense />
        <LightBeam beamRef={greenBeam} color="#adff43" />
      </svg>
    </div>
  );
}
