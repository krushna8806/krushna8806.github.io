// Visual effects only. The upload code is in script.js

// 1. Moving particles joined by lines, which also react to the mouse
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
const mouse = { x: -999, y: -999 };
let dots = [];

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  const count = Math.min(110, Math.floor(innerWidth * innerHeight / 11000));
  dots = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6
  }));
}

function line(a, b, limit) {
  const gap = Math.hypot(a.x - b.x, a.y - b.y);
  if (gap > limit) return;
  ctx.strokeStyle = `rgba(139, 92, 246, ${1 - gap / limit})`;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#67e8f9";
  dots.forEach((dot, i) => {
    dot.x += dot.vx;
    dot.y += dot.vy;
    if (dot.x < 0 || dot.x > canvas.width) dot.vx *= -1;
    if (dot.y < 0 || dot.y > canvas.height) dot.vy *= -1;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, 2, 0, Math.PI * 2);
    ctx.fill();
    dots.slice(i + 1).forEach(other => line(dot, other, 120));
    line(dot, mouse, 180);
  });
  requestAnimationFrame(draw);
}

addEventListener("resize", resize);
addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
resize();
draw();

// 2. Typing effect under the heading
const typing = document.getElementById("typing");
const words = typing.dataset.words.split("|");
let word = 0, letter = 0, step = 1;

function type() {
  letter += step;
  typing.textContent = words[word].slice(0, letter) + "|";
  let wait = step > 0 ? 80 : 40;
  if (letter === words[word].length) { step = -1; wait = 1500; }
  if (letter === 0) { step = 1; word = (word + 1) % words.length; }
  setTimeout(type, wait);
}
setTimeout(type, 1400); // start after your name has appeared

// 3. Sections fade in while scrolling
const watcher = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("show");
  });
});
document.querySelectorAll(".reveal").forEach(el => watcher.observe(el));
