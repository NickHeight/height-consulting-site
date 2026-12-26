/* Google Analytics for Nick's three sites. The same file runs on portfolio.heightconsultingfirm.com (bundled),
   heightconsultingfirm.com and nickheight.com (as /analytics.js or /js/analytics.js). Change all copies together:
   this one, in height-consulting-site src/shared/js, is the original.

   - One property for the three sites; the hostname in the reports separates them.
   - The Google script loads only on the live addresses. Local copies, *.netlify.app drafts and automated browsers
     ask Google for nothing, but every event still lands in window.dataLayer, so the wiring can be tested offline.
   - generate_lead = a click on an email or phone link, or a form that was really sent. An email click is a visitor
     opening a message, not proof that one was sent.
   - Never sent: what a visitor types, or the subject and body of an email link. */
(() => {
  if (window.__track) return;
  const GA_ID = "G-83V2DQ6T4T";
  const HOSTS = ["heightconsultingfirm.com", "portfolio.heightconsultingfirm.com", "nickheight.com"];
  const live = HOSTS.includes(location.hostname.replace(/^www\./, "")) && !navigator.webdriver;

  const q = (window.dataLayer = window.dataLayer || []);
  function gtag() {
    q.push(arguments);
  }

  if (live) {
    // Ads features stay off everywhere; visitors in Europe are counted without cookies.
    const ads = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
    gtag("consent", "default", { ...ads, analytics_storage: "granted" });
    gtag("consent", "default", {
      ...ads,
      analytics_storage: "denied",
      region:
        "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" "),
    });
    gtag("js", new Date());
    gtag("config", GA_ID, {
      linker: { domains: ["heightconsultingfirm.com", "nickheight.com"] },
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
  }

  window.__track = (event, props = {}) => {
    try {
      gtag("event", event, props);
      if (event === "lead_submit") gtag("event", "generate_lead", { method: "form", where: props.where || "form" });
    } catch {
      /* counting must never break a click */
    }
  };

  const place = (el) =>
    el.closest("[data-where]")?.dataset.where ||
    el.closest("section[id], header, nav, footer, dialog")?.id ||
    el.closest("header, nav, footer")?.tagName.toLowerCase() ||
    "page";

  document.addEventListener(
    "click",
    (e) => {
      const t = e.target.closest?.("[data-track]");
      if (t) window.__track(t.dataset.track, { where: t.dataset.where || "" });
      const a = e.target.closest?.('a[href^="mailto:"], a[href^="tel:"]');
      if (a) {
        const method = a.getAttribute("href").startsWith("tel:") ? "phone" : "email";
        window.__track("generate_lead", { method, where: place(a) });
      }
    },
    true,
  );
})();
