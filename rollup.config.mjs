import commonjs from "@rollup/plugin-commonjs";

export default {
  input: "./liquid-glass.js",
  plugins: [commonjs()],
  output: [
    {
      file: "./dist/liquid-glass.esm.mjs",
      format: "es",
      exports: "default",
      sourcemap: true
    },
    {
      file: "./dist/liquid-glass.cjs",
      format: "cjs",
      exports: "default",
      sourcemap: true
    },
    {
      file: "./dist/liquid-glass.umd.js",
      format: "umd",
      name: "LiquidGlass",
      exports: "default",
      sourcemap: true
    }
  ]
};
