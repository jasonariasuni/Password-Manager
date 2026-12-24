// scroll animations for the home page.
// this file only works out how far you have scrolled and saves it in css variables.
// style.css uses those variables to move things

const scene = document.getElementById("scene");
const cipher = document.getElementById("cipher");
const letters = document.getElementById("letters");
const reels = document.getElementById("reels");
const spinner = document.querySelector(".spin");
const steps = [...scene.querySelectorAll(".steps li")];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const clamp = (n) => Math.min(1, Math.max(0, n));
// how far value is between start and end, from 0 to 1
const between = (value, start, end) => clamp((value - start) / (end - start));

// the sample password and its encrypted bytes. gcm encrypts one byte at a time,
// so letter 1 becomes byte 1, letter 2 becomes byte 2, and so on
const plain = [..."sunny-Maple-42!"];
const bytes = "45c40cdff641c3424ba4c02c2076f7".match(/../g);
const cells = plain.map((letter) => {
  const cell = document.createElement("span");
  cell.textContent = letter;
  letters.append(cell);
  return cell;
});

// columns of characters that stop on this sample, like a slot machine
const filler = "Qr7$mZ2&xK9!bT4#";
[..."Vk8&rTq2!mZe"].forEach((last, i) => {
  const reel = document.createElement("div");
  const start = (i * 5) % filler.length;
  reel.textContent = [...filler.slice(start), ...filler.slice(0, start), last].join("\n");
  reel.style.setProperty("--n", i);
  reels.append(reel);
});

// 0 when the top of the element enters the screen, 1 when it is most of the way up
function progress(el) {
  return between(innerHeight - el.getBoundingClientRect().top, 0, innerHeight * 0.85);
}

function update() {
  const box = scene.getBoundingClientRect();
  const t = clamp(-box.top / (box.height - innerHeight)); // 0 to 1 through the pinned scene

  // the dial goes right, left, then right again, like a real combination
  const turn = 280 * between(t, 0.04, 0.18) - 220 * between(t, 0.2, 0.32) + 130 * between(t, 0.34, 0.42);
  scene.style.setProperty("--turn", `${turn}deg`);
  scene.style.setProperty("--bolt", between(t, 0.46, 0.6));
  scene.style.setProperty("--open", between(t, 0.66, 0.92));

  const step = t < 0.06 ? 0 : t < 0.44 ? 1 : t < 0.64 ? 2 : 3;
  scene.dataset.step = step;
  steps.forEach((li, i) => li.classList.toggle("on", i === step - 1));

  // encrypt the letters one by one
  const done = between(progress(letters), 0.35, 1) * cells.length;
  cells.forEach((cell, i) => {
    const locked = i < done;
    if (cell.classList.toggle("locked", locked) !== (cell.textContent === bytes[i])) {
      cell.textContent = locked ? bytes[i] : plain[i];
    }
  });
  cipher.classList.toggle("sealed", done >= cells.length);

  reels.style.setProperty("--p", progress(reels));
  spinner.style.setProperty("--p", progress(spinner));
}

// at most one update per frame, however many scroll events arrive
let queued = false;
function queue() {
  if (queued || calm.matches) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    update();
  });
}

// visitors who ask for less motion get the same page with everything standing still
function setMotion() {
  document.documentElement.classList.toggle("motion", !calm.matches);
  if (calm.matches) {
    cells.forEach((cell, i) => { cell.textContent = bytes[i]; });
    cipher.classList.add("sealed");
  } else {
    update();
  }
}

addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
calm.addEventListener("change", setMotion);
setMotion();
