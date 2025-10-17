// content/modules/actions.js
import { SELECTORS } from "./selectors.js";
import { waitForElement, waitForElementsCount, sleep, log } from "./dom.js";

const DELAY_BETWEEN_CLICKS_MS = 500; // 0.5s

export async function openNotificationsThenLikes() {
  // 1) Ouvrir panneau Notifications
  log("Recherche du bouton Notifications…");
  const notifBtn = await waitForElement(SELECTORS.notificationsBtn);
  notifBtn.click();
  log("Notifications cliquées ✔");

  // 2) Délai "humain"
  await sleep(DELAY_BETWEEN_CLICKS_MS);

  // 3) Cliquer l’onglet Likes
  log("Attente du bouton Likes…");
  const likesBtn = await waitForElement(SELECTORS.likesBtn);
  likesBtn.click();
  log("Likes cliqué ✔");

  // 4) Attendre la présence de la liste + au moins 1 item
  log("Attente du conteneur de liste des likes…");
  await waitForElement(SELECTORS.inboxList, { timeout: 20000 });

  log("Attente d'au moins 1 item dans la liste…");
  await waitForElementsCount(`${SELECTORS.inboxList} ${SELECTORS.inboxItem}`, {
    min: 1,
    timeout: 20000
  });

  log("La liste de likes est prête.");
}