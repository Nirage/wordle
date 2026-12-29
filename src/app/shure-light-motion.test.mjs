import { test } from "node:test";
import assert from "node:assert/strict";
import { createShureLightRoute, shureLightPosition, shureLightTrail, shureLightFrame, shureTrailFade, CYCLE_SECONDS } from "./shure-light-motion.mjs";

test("successive routes have different endpoints and join smoothly at alternating edges", () => {
  const randomValues = [0.5, 0.2, 0.3, 0.4];
  const random = () => randomValues.shift();
  const outbound = createShureLightRoute(1, 0.5, random);
  const inbound = createShureLightRoute(-1, outbound.endY, () => 0.9);
  const start = shureLightPosition(outbound, 0, 1000, 600);
  const end = shureLightPosition(outbound, 1, 1000, 600);
  const nextStart = shureLightPosition(inbound, 0, 1000, 600);
  const nextEnd = shureLightPosition(inbound, 1, 1000, 600);

  assert.notEqual(start.y, end.y);
  assert.notEqual(nextStart.y, nextEnd.y);
  assert.equal(start.x, nextEnd.x);
  assert.equal(end.x, nextStart.x);
  assert.ok(start.x < 0 && end.x > 1000);
  assert.ok(Math.abs(end.y - nextStart.y) < 0.001);
  const before = shureLightPosition(outbound, 0.999, 1000, 600);
  const after = shureLightPosition(inbound, 0.001, 1000, 600);
  assert.ok(Math.abs(before.x - after.x) < 0.01);
  assert.ok(Math.abs(before.y - after.y) < 0.01);
  const outboundMiddle = shureLightPosition(outbound, 0.5, 1000, 600);
  const inboundMiddle = shureLightPosition(inbound, 0.5, 1000, 600);
  assert.notEqual(outboundMiddle.y, inboundMiddle.y);
});

test("the trail follows the previous route after turning and ends at the light", () => {
  const outbound = createShureLightRoute(1, 0.35, () => 0.8);
  const inbound = createShureLightRoute(-1, outbound.endY, () => 0.2);
  const trail = shureLightTrail(inbound, outbound, 0.1, 1000, 600);
  const head = shureLightPosition(inbound, 0.1, 1000, 600);
  const tail = shureLightPosition(outbound, 0, 1000, 600);
  assert.ok(Math.abs(trail.at(-1).x - head.x) < 0.001 && Math.abs(trail.at(-1).y - head.y) < 0.001);
  assert.ok(Math.abs(trail[0].x - tail.x) < 0.001 && Math.abs(trail[0].y - tail.y) < 0.001);
  const initialTrail = shureLightTrail(outbound, undefined, 0, 1000, 600);
  assert.ok(initialTrail.every((point) => point.x === initialTrail[0].x && point.y === initialTrail[0].y));
  assert.deepEqual(shureLightTrail(outbound, undefined, 0.9, 1000, 600)[0], shureLightPosition(outbound, 0, 1000, 600));
});

test("the entire trail remains continuous across a turnaround", () => {
  const outbound = createShureLightRoute(1, 0.35, () => 0.8);
  const inbound = createShureLightRoute(-1, outbound.endY, () => 0.2);
  const before = shureLightTrail(outbound, undefined, 1, 1000, 600);
  const after = shureLightTrail(inbound, outbound, 0, 1000, 600);
  assert.ok(before.every((point, index) =>
    Math.abs(point.x - after[index].x) < 0.001 && Math.abs(point.y - after[index].y) < 0.001));
});

test("the trail catches the stationary light and stays at the edge", () => {
  const route = createShureLightRoute(1, 0.35, () => 0.8);
  const edge = shureLightPosition(route, 1, 1000, 600);
  const catchingUp = shureLightTrail(route, undefined, 1.25, 1000, 600);
  assert.deepEqual(catchingUp[0], shureLightPosition(route, 0, 1000, 600));
  assert.deepEqual(catchingUp.at(-1), edge);
  for (const time of [2.4, 3.4]) {
    const trail = shureLightTrail(route, undefined, time, 1000, 600);
    assert.ok(trail.every((point) => point.x === edge.x && point.y === edge.y));
  }
});

test("the trail fade stays stable as it shrinks in either direction", () => {
  assert.deepEqual(shureTrailFade(100, 100, 1), { endX: 101, opacity: 0 });
  assert.deepEqual(shureTrailFade(100, 100, -1), { endX: 99, opacity: 0 });
  assert.equal(shureTrailFade(100, 104, 1).opacity, 0.35);
  assert.equal(shureTrailFade(100, 80, -1).opacity, 0.7);
  assert.equal(shureTrailFade(100, 80, -1).endX, 80);
});

function assertFiveDegreeOffset(follower, original) {
  assert.equal(follower.direction, original.direction);
  for (const [index, point] of follower.points.entries()) {
    const from = { x: original.points[index].x - 500, y: original.points[index].y - 300 };
    const to = { x: point.x - 500, y: point.y - 300 };
    assert.ok(Math.abs(Math.hypot(from.x, from.y) - Math.hypot(to.x, to.y)) < 0.00001);
    const degrees = Math.atan2(from.x * to.y - from.y * to.x, from.x * to.x + from.y * to.y) * 180 / Math.PI;
    assert.ok(Math.abs(degrees - 5) < 0.00001);
  }
}

test("the black beam follows the full green trail at five degrees with a half-second delay", () => {
  for (const direction of [1, -1]) {
    const route = createShureLightRoute(direction, 0.35, () => 0.8);
    for (const seconds of [0.5, 0.7, 1.1, 1.9, 3.2]) {
      const original = shureLightFrame(route, undefined, seconds - 0.5, 1000, 600);
      const follower = shureLightFrame(route, undefined, seconds, 1000, 600, true);
      assertFiveDegreeOffset(follower, original);
    }
  }
});

test("the delayed beam waits initially and follows the old route across cycle changes", () => {
  const previous = createShureLightRoute(1, 0.35, () => 0.8);
  const next = createShureLightRoute(-1, previous.endY, () => 0.2);
  const initial = shureLightFrame(previous, undefined, 0, 1000, 600, true);
  assert.deepEqual(shureLightFrame(previous, undefined, 0.25, 1000, 600, true), initial);
  for (const seconds of [0, 0.1, 0.49]) {
    const original = shureLightFrame(previous, undefined, CYCLE_SECONDS + seconds - 0.5, 1000, 600);
    const follower = shureLightFrame(next, previous, seconds, 1000, 600, true);
    assertFiveDegreeOffset(follower, original);
  }
  const before = shureLightFrame(next, previous, 0.5 - 0.00001, 1000, 600, true);
  const after = shureLightFrame(next, previous, 0.5 + 0.00001, 1000, 600, true);
  assert.ok(before.points.every((point, index) =>
    Math.abs(point.x - after.points[index].x) < 0.001 && Math.abs(point.y - after.points[index].y) < 0.001));
});
