export function getModePath(mode, basePath = "") {
  if (mode === "standard") return `${basePath}/`;
  if (mode === "hard" || mode === "one-shot") return `${basePath}/${mode}/`;
  throw new Error(`Unknown game mode: ${mode}`);
}

export function getPathMode(pathname, basePath = "") {
  for (const mode of ["standard", "hard", "one-shot"]) {
    const path = getModePath(mode, basePath);
    if (pathname === path || (path !== "/" && pathname === path.slice(0, -1))) return mode;
  }

  return null;
}

export function getPagePath(page, basePath = "") {
  return page === "leaderboard" ? `${basePath}/leaderboard/` : getModePath(page, basePath);
}

export function getPathPage(pathname, basePath = "") {
  const leaderboardPath = getPagePath("leaderboard", basePath);
  if (pathname === leaderboardPath || pathname === leaderboardPath.slice(0, -1)) return "leaderboard";
  return getPathMode(pathname, basePath);
}
