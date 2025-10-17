// content/index.js
(async () => {
  const log = (...a) => console.log("[TikTok Manager Helper]", ...a);

  try {
    // 1) Si on arrive sur une page avec simulation flag, exécute la simulation
    const simBase = chrome.runtime.getURL("content/modules/");
    const { runSimulationIfNeeded } = await import(simBase + "simulateMessaging.js");
    const didSimulation = await runSimulationIfNeeded();
    if (didSimulation) {
      // la simulation naviguera de retour vers returnUrl si nécessaire
      return;
    }

    // 2) Sinon, on est sur la page profil d'origine (ou autre page) : on extrait les hrefs
    const { extractLikeUsersFromInbox } = await import(simBase + "extractLikes.js");

    // targetCount facultatif; on récupère au moins ce que tu voulais
    const hrefs = await extractLikeUsersFromInbox({ targetCount: 50 });

    if (!hrefs || hrefs.length === 0) {
      log("Aucun user extrait — fin du flow.");
      return;
    }

    // On ne traite QUE le premier user (mode safety)
    const first = hrefs[0];
    log("Simulation: on ne traitera que le premier user pour l'instant :", first);

    // Navigation vers le premier user (même onglet)
    log("Navigation vers la page du premier user (SIMULATION) :", first);
    window.location.href = first;

  } catch (err) {
    log("Erreur dans index.js :", err?.message || err);
  }
})();