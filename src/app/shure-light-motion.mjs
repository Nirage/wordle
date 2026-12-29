export const TRAIL_SEGMENTS = 36;
export const TRAIL_PHASE = 1.4;
export const SWEEP_SECONDS = 0.75;
export const CYCLE_SECONDS = SWEEP_SECONDS * (1 + TRAIL_PHASE) + 2;
export const FOLLOWER_DELAY_SECONDS = 0.5;

export function createShureLightRoute(direction, startY, random = Math.random) {
  let endY = 0.3 + random() * 0.4;
  if (Math.abs(endY - startY) < 0.1) endY = startY <= 0.5 ? startY + 0.15 : startY - 0.15;

  return {
    direction,
    startY,
    endY,
    bend: (random() < 0.5 ? -1 : 1) * (0.7 + random() * 0.3),
    variation: (random() - 0.5) * 0.6,
  };
}

export function shureLightPosition(route, time, width, height) {
  const progress = (1 - Math.cos(Math.PI * time)) / 2;
  const horizontal = route.direction === 1 ? progress : 1 - progress;
  const wave = Math.sin(Math.PI * progress) *
    (route.bend * Math.sin(2 * Math.PI * progress) + route.variation);
  return {
    x: width * (-0.04 + 1.08 * horizontal),
    y: height * (route.startY + (route.endY - route.startY) * progress) +
      Math.min(width, height) * 0.14 * wave,
  };
}

export function shureLightTrail(route, previousRoute, time, width, height) {
  return Array.from({ length: TRAIL_SEGMENTS + 1 }, (_, index) => {
    const sample = time - TRAIL_PHASE + TRAIL_PHASE * index / TRAIL_SEGMENTS;
    return sample < 0 && previousRoute
      ? shureLightPosition(previousRoute, Math.max(0, 1 + sample), width, height)
      : shureLightPosition(route, Math.min(1, Math.max(0, sample)), width, height);
  });
}

export function shureLightFrame(route, previousRoute, seconds, width, height, follower = false) {
  const delayedSeconds = seconds - (follower ? FOLLOWER_DELAY_SECONDS : 0);
  const followingPrevious = delayedSeconds < 0 && previousRoute;
  const activeRoute = followingPrevious ? previousRoute : route;
  const elapsed = followingPrevious ? CYCLE_SECONDS + delayedSeconds : Math.max(0, delayedSeconds);
  const points = shureLightTrail(activeRoute, undefined, elapsed / SWEEP_SECONDS, width, height);
  const angle = 10 * Math.PI / 180;
  return {
    points: follower ? points.map(({ x, y }) => ({
      x: width / 2 + (x - width / 2) * Math.cos(angle) - (y - height / 2) * Math.sin(angle),
      y: height / 2 + (x - width / 2) * Math.sin(angle) + (y - height / 2) * Math.cos(angle),
    })) : points,
    direction: activeRoute.direction,
  };
}

export function shureTrailFade(tailX, headX, direction) {
  const length = Math.abs(headX - tailX);
  return {
    endX: length < 1 ? tailX + direction : headX,
    opacity: 0.7 * Math.min(length / 8, 1),
  };
}
