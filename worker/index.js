import { AVATARS, DEFAULT_AVATAR } from "./avatars.mjs";

const FIREBASE_API_KEY = "AIzaSyCb5WIWF6e7HVKJO5d7RdN2WXYwRCzdsvM";
const ALLOWED_ORIGINS = new Set(["https://wordle.nirage.co.uk", "http://localhost:3000"]);

function isResult(result) {
  return result && typeof result.id === "string" && result.id.length > 0 && result.id.length <= 100 &&
    typeof result.date === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(result.date) &&
    !Number.isNaN(Date.parse(result.date)) && new Date(result.date).toISOString() === result.date &&
    typeof result.word === "string" && /^[A-Z]{5}$/.test(result.word) &&
    typeof result.won === "boolean" && Number.isInteger(result.attempts) &&
    (result.mode === "one-shot"
      ? Number.isInteger(result.elapsedSeconds) && result.elapsedSeconds >= 0 &&
        ((result.attempts === 0 && !result.won && result.elapsedSeconds === 120) ||
         (result.attempts === 1 && result.elapsedSeconds < 120))
      : (result.mode === undefined || result.mode === "standard" || result.mode === "hard") &&
        result.attempts >= 1 && result.attempts <= 6 && (result.won || result.attempts === 6));
}

function rankLeaderboard(rows) {
  const players = new Map();
  for (const { nickname, avatar, mode, games, wins } of rows) {
    if (!players.has(nickname)) players.set(nickname, { avatar });
    const records = players.get(nickname);
    records[mode] = { games, wins };
    const overall = records.overall ?? { games: 0, wins: 0 };
    overall.games += games;
    overall.wins += wins;
    records.overall = overall;
  }
  return Object.fromEntries(["overall", "standard", "hard", "one-shot"].map((mode) => {
    const entries = [...players].flatMap(([nickname, records]) =>
      records[mode]?.games >= 5 ? [{ nickname, avatar: records.avatar, ...records[mode] }] : []);
    entries.sort((a, b) => b.wins * a.games - a.wins * b.games ||
      b.wins - a.wins || a.nickname.localeCompare(b.nickname));
    let rank = 0;
    return [mode, entries.map((entry, index) => {
      const previous = entries[index - 1];
      if (!previous || entry.wins * previous.games !== previous.wins * entry.games || entry.wins !== previous.wins) rank = index + 1;
      return { rank, ...entry };
    })];
  }));
}

async function getUserId(request) {
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ") || authorization.length > 8192) return null;
  const token = authorization.slice(7);
  let claims;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    claims = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
  const now = Math.floor(Date.now() / 1000);
  if (claims.aud !== "wordle-3cf73" || claims.iss !== "https://securetoken.google.com/wordle-3cf73" ||
      typeof claims.sub !== "string" || !claims.sub || claims.sub.length > 128 ||
      !Number.isFinite(claims.exp) || claims.exp <= now ||
      !Number.isFinite(claims.iat) || claims.iat > now ||
      !Number.isFinite(claims.auth_time) || claims.auth_time > now) return null;
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: token }),
  });
  if (response.status === 400 || response.status === 401) return null;
  if (!response.ok) throw new Error(`Firebase account lookup failed: ${response.status}`);
  const data = await response.json();
  const user = data.users?.[0];
  if (!user || user.localId !== claims.sub || user.disabled) return null;
  return user.localId;
}

const worker = {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = { "Vary": "Origin", "Cache-Control": "no-store" };
    if (ALLOWED_ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
    const reply = (data, status = 200) => Response.json(data, { status, headers });
    if (origin && !ALLOWED_ORIGINS.has(origin)) return reply({ error: "Origin not allowed" }, 403);
    if (request.method === "OPTIONS") {
      headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
      headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
      return new Response(null, { status: 204, headers });
    }
    const path = new URL(request.url).pathname;
    if (!["/results", "/leaderboard"].includes(path)) return reply({ error: "Not found" }, 404);
    if (!["GET", "POST"].includes(request.method)) return reply({ error: "Method not allowed" }, 405);

    try {
      const userId = await getUserId(request);
      if (!userId) return reply({ error: "Sign in required" }, 401);
      if (path === "/leaderboard") {
        if (request.method === "GET") {
          const [profile, rows] = await Promise.all([
            env.DB.prepare("SELECT nickname, avatar FROM leaderboard_profiles WHERE user_id = ?").bind(userId).first(),
            env.DB.prepare(`SELECT p.nickname, p.avatar, r.mode, COUNT(*) AS games, SUM(r.won) AS wins
              FROM leaderboard_profiles p
              JOIN (SELECT user_id, mode, won FROM game_results
                UNION ALL SELECT user_id, 'one-shot' AS mode, won FROM one_shot_results) r
              ON p.user_id = r.user_id GROUP BY p.user_id, r.mode`).all(),
          ]);
          return reply({ profile, boards: rankLeaderboard(rows.results) });
        }
        const body = await request.text();
        if (body.length > 1000) return reply({ error: "Request too large" }, 413);
        let data;
        try {
          data = JSON.parse(body);
        } catch {
          return reply({ error: "Invalid JSON" }, 400);
        }
        if (data?.nickname === null) {
          await env.DB.prepare("DELETE FROM leaderboard_profiles WHERE user_id = ?").bind(userId).run();
          return reply({ profile: null });
        }
        const nickname = typeof data?.nickname === "string" ? data.nickname.trim() : "";
        if (!/^[A-Za-z0-9][A-Za-z0-9 _-]{1,22}[A-Za-z0-9]$/.test(nickname)) {
          return reply({ error: "Nickname must be 3–24 characters, using letters, numbers, spaces, hyphens or underscores." }, 400);
        }
        if (data.avatar !== undefined && !AVATARS.some(({ id }) => id === data.avatar)) {
          return reply({ error: "Choose one of the available profile avatars." }, 400);
        }
        const profile = await env.DB.prepare(`INSERT INTO leaderboard_profiles (user_id, nickname, avatar)
          SELECT ?, ?, COALESCE(?, ?) WHERE NOT EXISTS (SELECT 1 FROM leaderboard_profiles WHERE nickname = ? COLLATE NOCASE AND user_id != ?)
          ON CONFLICT(user_id) DO UPDATE SET nickname = excluded.nickname,
            avatar = COALESCE(?, leaderboard_profiles.avatar)
          RETURNING nickname, avatar`).bind(userId, nickname, data.avatar ?? null, DEFAULT_AVATAR, nickname, userId, data.avatar ?? null).first();
        if (!profile) return reply({ error: "That nickname is already in use." }, 409);
        return reply({ profile });
      }
      if (request.method === "GET") {
        const [rows, oneShotRows] = await Promise.all([
          env.DB.prepare("SELECT id, date, word, won, attempts, mode FROM game_results WHERE user_id = ? ORDER BY date DESC, id DESC").bind(userId).all(),
          env.DB.prepare("SELECT id, date, word, won, attempts, elapsed_seconds FROM one_shot_results WHERE user_id = ? ORDER BY date DESC, id DESC").bind(userId).all(),
        ]);
        const results = [
          ...rows.results.map((row) => ({ ...row, won: Boolean(row.won) })),
          ...oneShotRows.results.map(({ elapsed_seconds, ...row }) => ({ ...row, won: Boolean(row.won), mode: "one-shot", elapsedSeconds: elapsed_seconds })),
        ].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
        return reply({ modeSupport: true, oneShotSupport: true, results });
      }

      const body = await request.text();
      if (body.length > 50000) return reply({ error: "Request too large" }, 413);
      let data;
      try {
        data = JSON.parse(body);
      } catch {
        return reply({ error: "Invalid JSON" }, 400);
      }
      if (!Array.isArray(data?.results) || data.results.length < 1 || data.results.length > 100 || !data.results.every(isResult)) {
        return reply({ error: "Invalid results" }, 400);
      }
      await env.DB.batch(data.results.map((result) => result.mode === "one-shot"
        ? env.DB.prepare("INSERT INTO one_shot_results (user_id, id, date, word, won, attempts, elapsed_seconds) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, id) DO NOTHING")
          .bind(userId, result.id, result.date, result.word, result.won ? 1 : 0, result.attempts, result.elapsedSeconds)
        : env.DB.prepare("INSERT INTO game_results (user_id, id, date, word, won, attempts, mode) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, id) DO NOTHING")
          .bind(userId, result.id, result.date, result.word, result.won ? 1 : 0, result.attempts, result.mode ?? "standard")));
      return reply({ saved: data.results.length });
    } catch (error) {
      console.error("Results service request failed:", error);
      return reply({ error: "Results service unavailable" }, 503);
    }
  },
};

export default worker;
