/* Extra behaviour that only the phone app needs. It runs after the planner's own script. */
(() => {
  const { App } = capacitorApp, { SystemBars, Capacitor } = capacitorExports;
  if (!Capacitor.isNativePlatform()) return;                       // opened in a normal browser: nothing to do

  // Clock and battery icons turn light on a dark theme and dark on a light theme
  const paint = applyTheme, bars = () => SystemBars.setStyle({ style: isDark() ? "DARK" : "LIGHT" }).catch(() => {});
  applyTheme = () => { paint(); bars(); };
  bars();

  // Android back: close the event window, then go to Today, then leave the app
  App.addListener("backButton", () => {
    if (!$("overlay").hidden) closeForm();
    else if (curPage()[0] !== "today") location.hash = "#today";
    else App.minimizeApp();
  });

  // Save when you leave. If you come back on a new day, start fresh so "today" is really today
  let day = todayKey();
  App.addListener("pause", () => save());
  App.addListener("resume", () => { if (todayKey() !== day) { day = todayKey(); save(); location.reload(); } });
})();
