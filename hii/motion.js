const $ = (selector) => document.querySelector(selector);
const curtain = $(".curtain"),
  home = $("#home"),
  gallery = $("#work"),
  card = $(".idcard");
const tiles = [...document.querySelectorAll(".projects article")];
const stats = [...document.querySelectorAll(".facts b")];
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => x * x * (3 - 2 * x);
const intro = !location.hash && !reduced.matches && !document.hidden;
let entry = intro ? 1 : 0;
function paintScroll() {
  $("#scene").classList.toggle("portrait-view", scrollY < innerHeight * 0.095);
  const h = innerHeight,
    mobile = innerWidth <= 760;
  const exit = clamp(
    -home.getBoundingClientRect().top / Math.max(1, home.offsetHeight - h),
  );
  home.style.setProperty(
    "--out",
    reduced.matches ? 0 : Math.max(entry, ease(exit) * 0.61),
  );
  const statsProgress = reduced.matches
    ? 1
    : clamp((h - $(".facts").getBoundingClientRect().top) / (0.3 * h));
  stats
    .slice(0, 2)
    .forEach(
      (el, i) =>
        (el.textContent = String(
          Math.round([6, 10][i] * statsProgress),
        ).padStart(2, "0")),
    );
  const progress = reduced.matches
    ? 1
    : clamp(
        -gallery.getBoundingClientRect().top /
          Math.max(1, gallery.offsetHeight - h),
      );
  tiles.forEach((tile, i) => {
    const p = ease(clamp((progress - 0.025 * i) / 0.85)),
      t = 1 - p;
    const angle = (i * Math.PI) / 3 + p * 3.3;
    const x =
      (Math.cos(angle) * innerWidth * 0.81 -
        ((i % (mobile ? 2 : 3)) - (mobile ? 0.5 : 1)) * tile.offsetWidth) *
      t;
    const y =
      (Math.sin(angle) * h * 0.51 -
        (Math.floor(i / (mobile ? 2 : 3)) - (mobile ? 1 : 0.5)) *
          tile.offsetHeight) *
      t;
    tile.style.transform =
      "translate3d(" +
      x +
      "px," +
      y +
      "px," +
      -1550 * t * t * t +
      "px) rotateY(" +
      Math.sin(angle) * 75 * t +
      "deg) rotateZ(" +
      Math.cos(angle) * 26 * t +
      "deg)";
    tile.style.opacity = clamp(0.26 + p * 3);
  });
  const swing = clamp((h - $("#about").getBoundingClientRect().top) / h);
  card.style.transform =
    "rotate(" +
    (reduced.matches ? 0 : 5 + Math.sin(swing * 10) * 19 * (1 - swing)) +
    "deg)";
}
if (intro) {
  curtain.hidden = false;
  const start = performance.now();
  function tick(now) {
    const ms = Math.max(0, now - start);
    $(".count").textContent = String(
      Math.min(100, Math.floor(ms / 17)),
    ).padStart(2, "0");
    if (ms >= 1920) curtain.classList.add("dismiss");
    entry = 1 - ease(clamp((ms - 1900) / 940));
    if (ms >= 1900) paintScroll();
    if (entry > 0) requestAnimationFrame(tick);
    else curtain.hidden = true;
  }
  requestAnimationFrame(tick);
}
addEventListener("resize", paintScroll);
addEventListener("scroll", paintScroll, { passive: true });
reduced.addEventListener("change", paintScroll);
paintScroll();
const menu = $("#menu"),
  links = $("#links");
function toggle(open) {
  links.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "Close" : "Menu";
}
menu.onclick = () => toggle(!links.classList.contains("open"));
document.querySelectorAll('a[href^="#"]').forEach(
  (link) =>
    (link.onclick = (e) => {
      toggle(false);
      if (link.hash === "#work") {
        e.preventDefault();
        scrollTo({
          top: gallery.offsetTop + gallery.offsetHeight - innerHeight,
          behavior: reduced.matches ? "instant" : "smooth",
        });
      }
    }),
);
const dialog = $("dialog");
tiles.forEach(
  (tile) =>
    (tile.querySelector("button").onclick = () => {
      dialog.querySelector("div").innerHTML =
        tile.querySelector(".info").innerHTML;
      dialog.querySelector("h3").id = "projectTitle";
      dialog.showModal();
    }),
);
$(".close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggle(false);
});
dialog.addEventListener("click", (event) => {
  if (event.target.closest("a")) dialog.close();
});
$("#message").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = encodeURIComponent(
    "Portfolio enquiry from " + data.get("sender"),
  );
  const message = encodeURIComponent(
    data.get("body") + "\n\n" + data.get("sender") + "\n" + data.get("email"),
  );
  location.href = $(".email").href + "?subject=" + subject + "&body=" + message;
});
