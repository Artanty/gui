const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");

/**
 * MF remote config — the kit exposes `./StyleKit` (tokens + ui-* custom
 * elements) for consumption by NON-webpack pages too (e.g. the drum /builder
 * page on :8080): they inject remoteEntry4210.js and call
 * `container.init({})` with an empty share scope, so every shared dep falls
 * back to this remote's own bundled copy (that's why everything is eager).
 */
module.exports = {
  output: {
    uniqueName: "web",
    publicPath: "http://localhost:4210/", // explicit URL — chunks must resolve from foreign pages
    chunkLoadingGlobal: "webpackJsonp_web",
    scriptType: "text/javascript",
  },
  optimization: {
    runtimeChunk: false,
    chunkIds: "named",
  },
  experiments: {
    outputModule: false,
  },
  devServer: {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": "X-Requested-With, content-type, Authorization",
      "Access-Control-Allow-Credentials": "true",
    },
    allowedHosts: "all",
    hot: true,
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "web",
      filename: "remoteEntry4210.js",
      exposes: {
        "./StyleKit": "./src/app/style-kit/index.ts",
      },
      remotes: {},
      shared: {
        "@angular/core": { singleton: true, strictVersion: false, eager: true },
        "@angular/common": { singleton: true, strictVersion: false, eager: true },
        "@angular/common/http": { singleton: true, strictVersion: false, eager: true },
        "@angular/compiler": { singleton: true, strictVersion: false, eager: true },
        "@angular/platform-browser": { singleton: true, strictVersion: false, eager: true },
        "@angular/elements": { singleton: true, strictVersion: false, eager: true },
        "rxjs": { singleton: true, strictVersion: false, eager: true },
        "tslib": { singleton: true, strictVersion: false, eager: true },
      },
    }),
  ],
};
