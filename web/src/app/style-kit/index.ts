/**
 * The `./StyleKit` Module Federation expose. Plain functions + custom
 * elements only — no Angular types cross this boundary. Consumers (e.g. the
 * drum /builder page, vanilla JS):
 *
 *   await injectScript('http://localhost:4210/remoteEntry4210.js');
 *   const container = window['web'];
 *   await container.init({});                       // empty share scope → own chunks
 *   const kit = (await container.get('./StyleKit'))();
 *   await kit.defineUiElements();                   // registers ui-* custom elements
 *   const theme = await kit.getTheme();             // hex tokens + radius/fonts
 *   const off = await kit.onThemeChange(t => ...);  // live updates
 *   await kit.applyPreset(presetFromCopyLink);      // import a theme from the kit page
 */
export * from './theme';
export * from './elements';
