chrome.action.onClicked.addListener(async () => {
  const url = "https://www.tiktok.com/@ohboyrecop?lang=en";
  await chrome.tabs.create({ url });
});