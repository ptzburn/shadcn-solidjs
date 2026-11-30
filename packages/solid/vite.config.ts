import solid from "unplugin-solid/vite";
import { defineConfig } from "vite-plus";

// Tests only: the package itself is built by tsdown. Three projects:
// - node: the geometry tests, which bring their own JSDOM.
// - dom: component tests in jsdom, compiled for the client and run on
//   Solid's browser build (Node would pick the server build, where effects
//   never run).
// - ssr: server-rendering tests, compiled for the server and run on Solid's
//   server build.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "node",
          include: ["src/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        plugins: [solid({ ssr: true, compiler: "babel" })],
        resolve: { conditions: ["browser", "development"] },
        test: {
          name: "dom",
          include: ["src/**/*.test.tsx"],
          exclude: ["src/**/*.ssr.test.tsx"],
          environment: "jsdom",
          server: { deps: { inline: [/solid-js/, /@solidjs\/web/, /@kobalte/] } },
        },
      },
      {
        plugins: [solid({ ssr: true, compiler: "babel" })],
        test: {
          name: "ssr",
          include: ["src/**/*.ssr.test.tsx"],
          environment: "node",
          server: { deps: { inline: [/solid-js/, /@solidjs\/web/, /@kobalte/] } },
        },
      },
    ],
  },
});
