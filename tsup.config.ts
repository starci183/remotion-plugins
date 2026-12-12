import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "providers/index": "src/providers/index.ts",
    "chat/index": "src/chat/index.ts",
    "phone/index": "src/phone/index.ts",
    "phone/bank/index": "src/phone/bank/index.ts",
    "phone/wallet/index": "src/phone/wallet/index.ts",
    "phone/system/index": "src/phone/system/index.ts",
    "social/index": "src/social/index.ts",
    fonts: "src/fonts.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: false,
  treeshake: true,
  target: "es2022",
  external: ["react", "react/jsx-runtime", "remotion", /^@fontsource/, /^@heroicons/],
});
