// Progressive enhancement for the static pages. Everything works on markup
// rendered by src/views; there is no client-side rendering.

// --- Theme toggle: the inline script in <head> sets html.dark before first paint

const themeToggles = document.querySelectorAll("[data-theme-toggle]");

function syncPressed(dark) {
  for (const button of themeToggles) {
    button.setAttribute("aria-pressed", String(dark));
  }
}

syncPressed(document.documentElement.classList.contains("dark"));
for (const button of themeToggles) {
  button.addEventListener("click", () => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", dark ? "dark" : "light");
    syncPressed(dark);
  });
}

// --- Mobile menu: Esc, focus trapping and focus return come from showModal()

const nativeLightDismiss = "closedBy" in HTMLDialogElement.prototype;

for (const dialog of document.querySelectorAll("dialog[data-mobile-nav]")) {
  document
    .querySelector(`[aria-controls="${dialog.id}"]`)
    ?.addEventListener("click", () => dialog.showModal());

  dialog.addEventListener("click", (event) => {
    // Safari lacks closedby; clicks on ::backdrop target the dialog itself but
    // land outside its box
    const rect = dialog.getBoundingClientRect();
    const onBackdrop =
      !nativeLightDismiss &&
      (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom);
    // Close before navigating so a page restored from bfcache isn't left open
    const onLink = event.target instanceof Element && event.target.closest("a");
    if (onBackdrop || onLink) dialog.close();
  });
}

// --- Post filter: aria-controls names the list whose children carry data-source

for (const group of document.querySelectorAll("[data-post-filter]")) {
  const buttons = group.querySelectorAll("[data-source]");
  for (const selected of buttons) {
    selected.addEventListener("click", () => {
      const { source } = selected.dataset;
      for (const button of buttons) {
        button.setAttribute("aria-pressed", String(button === selected));
      }
      const list = document.getElementById(
        selected.getAttribute("aria-controls"),
      );
      for (const item of list.children) {
        item.hidden = source !== "all" && item.dataset.source !== source;
      }
    });
  }
}

// --- Talks: load the Speaker Deck player only on demand; it ships ~1MB of scripts

for (const button of document.querySelectorAll("[data-speakerdeck-facade]")) {
  button.addEventListener(
    "click",
    () => {
      const iframe = document.createElement("iframe");
      iframe.src = button.dataset.embedUrl;
      iframe.title = button.dataset.title;
      iframe.className = "h-full w-full";
      iframe.allowFullscreen = true;
      button.replaceWith(iframe);
      iframe.focus();
    },
    { once: true },
  );
}

// --- X embeds: widgets.js reads data-theme only on first render

const tweets = document.querySelectorAll(".twitter-tweet");
if (tweets.length > 0) {
  const dark = document.documentElement.classList.contains("dark");
  for (const tweet of tweets) {
    tweet.setAttribute("data-theme", dark ? "dark" : "light");
  }
  const script = document.createElement("script");
  script.src = "https://platform.twitter.com/widgets.js";
  script.async = true;
  document.body.append(script);
}
