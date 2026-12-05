"use client";

import { useEffect } from "react";

/**
 * Gives every heading, paragraph, list item, button, image and card on the page a reveal as it scrolls
 * into view (blur + fade + rise). It uses the separate `translate` property plus filter and a class-level opacity,
 * so inline transform/opacity animations from framer-motion components keep working. Classes are
 * removed when the reveal finishes.
 */
const SELECTOR = [
  "main h1",
  "main h2",
  "main h3",
  "main h4",
  "main p",
  "main li",
  "main button",
  "main img",
  "main label",
  "main .rounded-3xl",
  "main .rounded-2xl",
  "main .rounded-xl",
].join(",");

export function AutoAnimate() {
  useEffect(() => {
    const seen = new WeakSet<Element>();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          el.classList.add("aa-in");
          const done = () => el.classList.remove("aa", "aa-in");
          el.addEventListener("transitionend", done, { once: true });
          setTimeout(done, 1600); // safety net
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    const prime = (root: ParentNode) => {
      root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (el.closest("#hero, nav, footer, [data-no-aa], .fixed, [role=dialog]")) return;
        const parent = el.parentElement;
        const idx = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
        el.style.setProperty("--aa-d", `${Math.min(idx, 7) * 70}ms`);
        el.classList.add("aa");
        io.observe(el);
      });
    };

    prime(document);
    const mo = new MutationObserver((muts) => {
      muts.forEach((m) =>
        m.addedNodes.forEach((n) => {
          if (n instanceof HTMLElement) {
            if (n.matches(SELECTOR)) prime(n.parentElement ?? document);
            else prime(n);
          }
        })
      );
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
