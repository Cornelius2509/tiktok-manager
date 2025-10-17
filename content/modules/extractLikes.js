// content/modules/extractLikes.js
import { SELECTORS } from "./selectors.js";
import {
  waitForElement,
  waitForElementsCount,
  toAbsoluteUrl,
  sleep,
  log,
  getScrollableAncestor,
  ensureFocus,
  wheel,
  fireScroll
} from "./dom.js";

function hrefFromItem(item) {
  const link = item.querySelector('a[href]');
  if (!link) return null;
  return toAbsoluteUrl(link.getAttribute('href'));
}

// ... (fonctions de scroll robustes exactement comme précédemment) ...

/* Pour la clarté je réutilise la fonction scrollUntilCount présente précédemment.
   Implémente ici la version robuste déjà testée (tryOneScrollStep/getScrollableAncestor/etc.)
   ou réutilise la version que tu as validée. */

async function tryOneScrollStep(scrollEl) {
  const beforeTop = scrollEl.scrollTop;
  scrollEl.scrollTop = Math.min(scrollEl.scrollTop + scrollEl.clientHeight, scrollEl.scrollHeight);
  fireScroll(scrollEl);
  await sleep(50);
  if (scrollEl.scrollTop === beforeTop) wheel(scrollEl, 800);
  await sleep(50);
  if (scrollEl.scrollTop === beforeTop) window.scrollBy(0, 600);
  await sleep(800);
}

async function scrollUntilCount(listEl, targetCount = 50, selectorItemsInList) {
  const scrollEl = getScrollableAncestor(listEl);
  ensureFocus(scrollEl);

  let prevCount = listEl.querySelectorAll(selectorItemsInList).length;
  let stableRounds = 0;

  while (true) {
    const items = listEl.querySelectorAll(selectorItemsInList);
    const count = items.length;

    if (count >= targetCount) {
      log(`✅ ${count} items atteints, arrêt du scroll.`);
      break;
    }

    if (count === prevCount) stableRounds++;
    else stableRounds = 0;

    if (stableRounds >= 2) {
      log(`⚠️ Aucun nouvel item après 2 scrolls (bloqué à ${count}). On arrête.`);
      break;
    }

    prevCount = count;
    log(`Scrolling... (${count}/${targetCount})`);

    await tryOneScrollStep(scrollEl);
    await tryOneScrollStep(scrollEl);

    try {
      await waitForElementsCount(
        `${SELECTORS.inboxList} ${SELECTORS.inboxItem}`,
        { min: Math.min(targetCount, count + 1), timeout: 2000, pollMs: 100 }
      );
    } catch {}
  }
}

export async function extractLikeUsersFromInbox({ targetCount = 50 } = {}) {
  log("Recherche de la liste des likes…");
  const list = await waitForElement(SELECTORS.inboxList, { timeout: 20000 });

  const itemSelectorInList = `${SELECTORS.inboxList} ${SELECTORS.inboxItem}`;
  await waitForElementsCount(itemSelectorInList, { min: 1, timeout: 20000 });

  // Scroll jusqu'à targetCount (ou ce que la page peut fournir)
  await scrollUntilCount(list, targetCount, SELECTORS.inboxItem);

  // Récupérer les hrefs des items single users (skip multiples)
  const items = list.querySelectorAll(SELECTORS.inboxItem);
  log(`Nombre total d'items trouvés: ${items.length}`);

  const hrefs = [];
  items.forEach((item, idx) => {
    const isMultiple = !!item.querySelector(SELECTORS.multipleAvatar);
    if (isMultiple) {
      // on skip
      log(`Item #${idx}: multiple users → SKIP`);
      return;
    }
    const href = hrefFromItem(item);
    if (href) {
      hrefs.push(href);
      log(`Item #${idx}: like from → ${href}`);
    } else {
      log(`Item #${idx}: aucun href → SKIP`);
    }
  });

  log("Extraction terminée (items single users uniquement).");
  return hrefs;
}