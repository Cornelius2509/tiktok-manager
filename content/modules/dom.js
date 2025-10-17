// content/modules/dom.js
export const log = (...a) => console.log("[TikTok Manager Helper]", ...a);

export function sleep(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

export function waitForElement(selector, { timeout = 15000 } = {}) {
  return new Promise((resolve, reject) => {
    const immediate = document.querySelector(selector);
    if (immediate) return resolve(immediate);

    const obs = new MutationObserver(() => {
      const el = document.querySelector(selector);
      if (el) {
        obs.disconnect();
        resolve(el);
      }
    });

    obs.observe(document.documentElement || document.body, {
      childList: true,
      subtree: true
    });

    setTimeout(() => {
      obs.disconnect();
      reject(new Error(`Timeout waiting for selector: ${selector}`));
    }, timeout);
  });
}

/**
 * Attend jusqu'à ce qu'au moins `min` éléments correspondant au sélecteur existent.
 */
export function waitForElementsCount(selector, { min = 1, timeout = 20000, pollMs = 100 } = {}) {
  return new Promise((resolve, reject) => {
    const doneIfReady = () => {
      const nodes = document.querySelectorAll(selector);
      if (nodes.length >= min) {
        cleanup();
        resolve(nodes);
      }
    };

    const cleanup = () => {
      clearTimeout(timer);
      observer.disconnect();
      clearInterval(poller);
    };

    const immediate = document.querySelectorAll(selector);
    if (immediate.length >= min) return resolve(immediate);

    const observer = new MutationObserver(doneIfReady);
    observer.observe(document.documentElement || document.body, { childList: true, subtree: true });

    const poller = setInterval(doneIfReady, pollMs);

    const timer = setTimeout(() => {
      cleanup();
      const current = document.querySelectorAll(selector).length;
      reject(new Error(`Timeout waiting for ${min}+ elements of ${selector} (found ${current})`));
    }, timeout);
  });
}

/**
 * Attend que le sélecteur disparaisse du DOM (utile après fermeture de modale).
 */
export function waitForGone(selector, { timeout = 15000, pollMs = 100 } = {}) {
  return new Promise((resolve, reject) => {
    const goneIfReady = () => {
      const el = document.querySelector(selector);
      if (!el) {
        cleanup();
        resolve(true);
      }
    };

    const cleanup = () => {
      clearTimeout(timer);
      observer.disconnect();
      clearInterval(poller);
    };

    if (!document.querySelector(selector)) return resolve(true);

    const observer = new MutationObserver(goneIfReady);
    observer.observe(document.documentElement || document.body, { childList: true, subtree: true });

    const poller = setInterval(goneIfReady, pollMs);

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Timeout waiting for disappearance of: ${selector}`));
    }, timeout);
  });
}

export function toAbsoluteUrl(href) {
  try {
    return new URL(href, location.origin).toString();
  } catch {
    return href;
  }
}

/**
 * Retourne le premier ancêtre scrollable (overflow-y: auto/scroll) avec scrollHeight > clientHeight.
 * Si rien n'est trouvé, renvoie l'élément d'origine.
 */
export function getScrollableAncestor(el) {
  let node = el;
  while (node && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    const canScroll = (overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight;
    if (canScroll) return node;
    node = node.parentElement;
  }
  // Fallback: si aucun ancêtre scrollable, on retourne l'élément
  return el;
}

/**
 * Force le focus clavier sur un élément (utile pour capter le wheel/scroll).
 */
export function ensureFocus(el) {
  try {
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  } catch {}
}

/**
 * Déclenche un WheelEvent sur un élément (certains frameworks utilisent ce signal).
 */
export function wheel(el, deltaY = 600) {
  const evt = new WheelEvent("wheel", { deltaY, bubbles: true, cancelable: true });
  el.dispatchEvent(evt);
}

/**
 * Envoie un event 'scroll' manuel (rarement utile, mais safe).
 */
export function fireScroll(el) {
  el.dispatchEvent(new Event("scroll", { bubbles: true }));
}