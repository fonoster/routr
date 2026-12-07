/* EXPERIMENT (started December 2026): does making the handbook prominent on routr.io sell more copies?
   If it doesn't, delete it. "Handbook card" in site/README.md lists everything to remove.

   A small card bottom-right (a full-width bar on phones) linking to the handbook on Gumroad. Once shown,
   it stays for the page view; only ✕ removes it, for 30 days.
   - Never together with the live benchmark card. live-card.js checks for a run after a 120px scroll and
     fires "routr:no-live-card" when it has no card to draw; only then does this one show.
     Load this file before live-card.js, so the event isn't missed.
   - GA4 events: handbook_card_view, handbook_card_click, handbook_card_dismiss.
   Design: designs/website.pen, "Handbook Card" and "Handbook Bar (mobile)". */
(() => {
  "use strict";

  const LINK =
    "https://fonoster.gumroad.com/l/the-future-of-programmable-sip-servers" +
    "?utm_source=routr.io&utm_medium=website&utm_campaign=handbook-card";
  const DISMISS_KEY = "routr.handbookCard.dismissedAt";
  const DISMISS_FOR = 30 * 24 * 60 * 60 * 1000;

  const ICONS = document.body.dataset.icons;
  const COVER = ICONS.replace("icons.svg", "handbook-cover.webp");
  const phone = window.matchMedia("(max-width: 639px)");

  const isDismissed = () => {
    try {
      return Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < DISMISS_FOR;
    } catch (e) {
      return false;
    }
  };

  const track = (action) => {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", `handbook_card_${action}`, { page: document.body.dataset.page });
  };

  const icon = (name) =>
    `<svg class="icon" aria-hidden="true"><use href="${ICONS}#i-${name}"></use></svg>`;

  const show = () => {
    if (isDismissed()) return;

    const card = document.createElement("aside");
    card.className = "handbook-card";
    card.setAttribute("aria-label", "The Routr handbook");
    card.innerHTML = `
      <img class="handbook-card__cover" src="${COVER}" width="84" height="112" alt="" />
      <strong class="handbook-card__title">The Routr handbook</strong>
      <p class="handbook-card__pitch">Customize and extend your VoIP network with Routr. 83 pages, PDF.</p>
      <a class="handbook-card__link" href="${LINK}" target="_blank" rel="noopener">Get the eBook${icon("arrow-up-right")}</a>
      <button class="handbook-card__close" type="button" aria-label="Dismiss handbook notice">${icon("x")}</button>`;

    /* On phones the bar covers the end of the page, so make room for it. */
    const pad = () => {
      document.body.style.paddingBottom = phone.matches ? `${card.offsetHeight}px` : "";
    };

    card.querySelector(".handbook-card__link").addEventListener("click", () => track("click"));

    const close = card.querySelector(".handbook-card__close");
    close.addEventListener("click", () => {
      const hadFocus = document.activeElement === close;
      try {
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
      } catch (e) {
        /* storage unavailable: the next page view shows it again */
      }
      track("dismiss");
      window.removeEventListener("resize", pad);
      card.remove();
      document.body.style.paddingBottom = "";
      const main = document.querySelector("main");
      if (hadFocus && main) main.focus({ preventScroll: true });
    });

    document.body.appendChild(card);
    pad();
    window.addEventListener("resize", pad, { passive: true });
    track("view");
  };

  window.addEventListener("routr:no-live-card", show, { once: true });
})();
