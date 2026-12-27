const repository = process.env.GITHUB_REPOSITORY;
if (process.env.GITHUB_PAGES === "true" && !repository) {
  throw new Error("GITHUB_REPOSITORY is required for a GitHub Pages build");
}
const [owner, name] = (repository || "").split("/");
const basePath = process.env.PAGES_BASE_PATH ?? (
  process.env.GITHUB_PAGES === "true" && name.toLowerCase() !== `${owner.toLowerCase()}.github.io`
    ? `/${name}`
    : ""
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
