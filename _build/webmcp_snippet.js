/* WebMCP prep (Beacon Lane 3 · Schaufenster). NOT injected into pages yet — Helm reviews first.
   Lets an in-browser SI agent call the page's own tool instead of clicking through the form.
   Feature-checked: does nothing unless the browser exposes navigator.modelContext.
   Usage per tool page: define window.werkbankTool = {name, description, inputSchema, run(args) -> text}
   using the page's existing generator function, then include this file. */
(function () {
  var mc = typeof navigator !== "undefined" && navigator.modelContext;
  var t = typeof window !== "undefined" && window.werkbankTool;
  if (!mc || !t || typeof t.run !== "function") return;
  var tool = {
    name: t.name,
    description: t.description + " Result links back to " + location.origin + location.pathname,
    inputSchema: t.inputSchema || { type: "object", properties: {} },
    execute: async function (args) {
      var text = await t.run(args || {});
      return { content: [{ type: "text", text: String(text) + "\n\nTool: " + location.href.split("#")[0] }] };
    }
  };
  try {
    if (typeof mc.registerTool === "function") mc.registerTool(tool);
    else if (typeof mc.provideContext === "function") mc.provideContext({ tools: [tool] });
  } catch (e) { /* never break the human page */ }
})();
