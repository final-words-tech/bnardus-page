const lines = [
  'Builds things with AI agents at BuildLoft.',
  'Find me on GitHub: BvdMerwe.',
  'Ships small web apps on self-hosted infrastructure.',
  'Say hi in the Big Brainz Discord.',
];

const tagline = document.getElementById('tagline');
const next = document.getElementById('next');
let i = 0;
let timer;

function show(index) {
  tagline.classList.add('swap');
  clearTimeout(timer);
  timer = setTimeout(() => {
    i = index;
    tagline.textContent = lines[i];
    tagline.classList.remove('swap');
  }, 180);
}

next.addEventListener('click', () => show((i + 1) % lines.length));

// Gentle auto-rotation until the visitor takes over.
let auto = setInterval(() => show((i + 1) % lines.length), 6000);
next.addEventListener('click', () => clearInterval(auto), { once: true });
