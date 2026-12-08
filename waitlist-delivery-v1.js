/* Waitlist transport. Never show success for HTTP failure or send email automatically. */
(function () {
  "use strict";
  const inbox = "ksystemnotifications@gmail.com";
  async function send(url, record) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {"Content-Type": "application/json", Accept: "application/json"},
        body: JSON.stringify(record),
        referrerPolicy: "origin",
        credentials: "omit",
        signal: controller.signal
      });
      if (!response.ok) throw new Error("Waitlist provider HTTP " + response.status);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }
  function fallback(error, record, button, label) {
    if (button) { button.disabled = false; button.textContent = label; }
    if (!error) return;
    const en = document.documentElement.lang.toLowerCase().startsWith("en");
    const lines = [
      en ? "Please send me the email confirmation for this waitlist." : "Bitte senden Sie mir die Bestätigungs-E-Mail für diese Warteliste.",
      (en ? "Product: " : "Produkt: ") + record.idea,
      "E-Mail: " + record.email
    ];
    if (record.tier) lines.push((en ? "Tier: " : "Tarif: ") + record.tier);
    lines.push((en ? "Consent: " : "Einwilligung: ") + record.consent);
    const subject = (en ? "Waitlist request: " : "Wartelistenanfrage: ") + record.idea;
    const link = document.createElement("a");
    link.id = "wlMail";
    link.className = "btn";
    link.style.marginTop = "8px";
    link.href = "mailto:" + inbox + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
    link.textContent = en ? "Open email draft" : "E-Mail-Entwurf öffnen";
    error.setAttribute("role", "status");
    error.replaceChildren(
      document.createTextNode(en ? "The form could not confirm receipt. " : "Das Formular konnte den Eingang nicht bestätigen. "),
      link,
      document.createTextNode(en
        ? " Send the draft from your email app, or write to " + inbox + ". This does not sign you up automatically."
        : " Senden Sie den Entwurf aus Ihrer E-Mail-App oder schreiben Sie an " + inbox + ". Das meldet Sie nicht automatisch an.")
    );
  }
  window.WerkbankWaitlist = {send, fallback};
})();
