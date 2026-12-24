const $ = (id) => document.getElementById(id);
const strings = JSON.parse($("strings").textContent);
const unknown = $("sender").textContent;
const requested = $("status").textContent;
const fill = (text, key, value) => text.replace(`{${key}}`, () => value);

// Toast

let toastTimer;

function showToast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2800);
}

// Try it out

let reply = $("reply").textContent;
const greeting = reply;
let replyTimer;

function getReply(name, how) {
  if (name && how) return fill(strings.both, "name", name);
  if (name) return strings.nameOnly;
  if (how) return strings.howOnly;
  return greeting;
}

function sendReply(text, isFriend) {
  if (text === reply) return;
  reply = text;

  $("reply").hidden = true;
  $("typing").hidden = false;

  clearTimeout(replyTimer);
  replyTimer = setTimeout(() => {
    $("typing").hidden = true;
    $("reply").hidden = false;
    $("reply").textContent = text;
    $("status").textContent = isFriend ? strings.friends : requested;
    $("status").classList.toggle("friend", isFriend);
  }, 800);
}

function updateChat() {
  const name = $("name").value.trim();
  const how = $("how").value.trim();
  const initial = name ? [...name][0].toUpperCase() : "?";

  $("sender").textContent = name || unknown;
  $("avatar").textContent = initial;
  $("sent-avatar").textContent = initial;
  $("message").textContent = [name && fill(strings.itsMe, "name", name), how].filter(Boolean).join(", ");
  $("sent").hidden = !name && !how;

  sendReply(getReply(name, how), Boolean(name && how));
}

$("form").addEventListener("input", updateChat);

$("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await navigator.clipboard.writeText($("message").textContent);
    showToast(strings.copied);
  } catch {
    getSelection().selectAllChildren($("message"));
    showToast(strings.failed);
  }
});

// browsers can keep what you typed after a refresh
updateChat();

// Friend request badge

let requests = 1;
let requestTimer = setTimeout(addRequest, 2000);

function addRequest() {
  const badge = $("badge");
  requests++;
  badge.textContent = requests > 9 ? "9+" : requests;

  badge.classList.remove("ignored", "bump");
  void badge.offsetWidth; // restarts the animation
  badge.classList.add("bump");

  if (requests <= 9) {
    requestTimer = setTimeout(addRequest, 1500 + Math.random() * 1500);
  }
}

$("badge").addEventListener("click", () => {
  if (requests === 0) return;

  showToast(fill(requests === 1 ? strings.ignoredOne : strings.ignored, "n", $("badge").textContent));
  $("badge").classList.add("ignored");
  requests = 0;

  clearTimeout(requestTimer);
  requestTimer = setTimeout(addRequest, 5000);
});

// House's drawing

const prices = [strings.p1, strings.p2, strings.p3, strings.p4];
let clicks = 0;

$("drawing").addEventListener("click", () => {
  showToast(prices[clicks % prices.length]);
  clicks++;
});

// Console

// the art is the first comment in index.html
const art = [...document.head.childNodes].find((node) => node.nodeType === Node.COMMENT_NODE)?.data ?? "";
const colors = [];

// every pixel in the art is 2x2 characters, the console only needs one of them
const lines = art
  .split("\n")
  .filter((line, y) => y % 2)
  .slice(1, 9)
  .map((line) => line.replace(/(.)./g, "$1"));

// a docked console is too narrow for the whole word, so it's STR, ANG, ER stacked up
const rainbow = [[2, 27], [27, 54], [54, 70]]
  .flatMap(([start, end]) => lines.map((line) => line.slice(start, end)))
  .map((line, y) =>
    line.replace(/.{1,2}/g, (chunk, x) => {
      const hue = (x * 10 + y * 12) % 360;
      colors.push(`color: hsl(${hue}, 95%, 62%); font: 14px/1.15 monospace; text-shadow: 0 0 10px hsla(${hue}, 95%, 62%, 0.6)`);
      return `%c${chunk}`;
    })
  )
  .join("\n");

console.log(rainbow, ...colors);
console.log("%cyou opened the console and why are you here???", "font: 700 16px sans-serif");
