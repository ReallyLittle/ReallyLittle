const windows = [...document.querySelectorAll(".window")];
const dockItems = [...document.querySelectorAll(".dock-item")];
const appLabel = document.querySelector("[data-app-label]");
let topZ = 20;

const appNames = {
  finder: "Finder",
  notes: "Notes",
  terminal: "Terminal",
  photos: "Photos",
};

function updateClock() {
  const clock = document.querySelector("#clock");
  const now = new Date();
  clock.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(now);
}

function focusWindow(windowEl) {
  windows.forEach((candidate) => candidate.classList.remove("active"));
  windowEl.classList.add("open", "active");
  windowEl.style.zIndex = ++topZ;
  const app = windowEl.dataset.app;
  appLabel.textContent = appNames[app] ?? "Finder";
  dockItems.forEach((item) => item.classList.toggle("running", item.dataset.open === app));
}

function openApp(app) {
  const windowEl = document.querySelector(`.window[data-app="${app}"]`);
  if (windowEl) focusWindow(windowEl);
}

function closeWindow(windowEl) {
  windowEl.classList.remove("open", "active");
  const nextWindow = [...windows].reverse().find((candidate) => candidate.classList.contains("open"));
  if (nextWindow) focusWindow(nextWindow);
}

function startDrag(event, windowEl) {
  if (!event.target.closest(".titlebar") || event.target.closest("button")) return;
  if (windowEl.classList.contains("maximized")) return;
  const rect = windowEl.getBoundingClientRect();
  const offsetX = event.clientX - rect.left;
  const offsetY = event.clientY - rect.top;
  focusWindow(windowEl);

  function moveWindow(moveEvent) {
    const maxLeft = window.innerWidth - windowEl.offsetWidth - 10;
    const maxTop = window.innerHeight - windowEl.offsetHeight - 84;
    const left = Math.max(8, Math.min(maxLeft, moveEvent.clientX - offsetX));
    const top = Math.max(38, Math.min(maxTop, moveEvent.clientY - offsetY));
    windowEl.style.left = `${left}px`;
    windowEl.style.top = `${top}px`;
  }

  function stopDrag() {
    document.removeEventListener("pointermove", moveWindow);
    document.removeEventListener("pointerup", stopDrag);
  }

  document.addEventListener("pointermove", moveWindow);
  document.addEventListener("pointerup", stopDrag);
}

document.addEventListener("click", (event) => {
  const opener = event.target.closest("[data-open]");
  if (opener) openApp(opener.dataset.open);

  const windowEl = event.target.closest(".window");
  if (windowEl) focusWindow(windowEl);

  if (event.target.matches("[data-close]")) closeWindow(event.target.closest(".window"));
  if (event.target.matches("[data-minimize]")) closeWindow(event.target.closest(".window"));
  if (event.target.matches("[data-zoom]")) event.target.closest(".window").classList.toggle("maximized");
});

windows.forEach((windowEl) => {
  windowEl.addEventListener("pointerdown", (event) => startDrag(event, windowEl));
});

updateClock();
setInterval(updateClock, 1000 * 30);
focusWindow(document.querySelector('.window[data-app="finder"]'));
