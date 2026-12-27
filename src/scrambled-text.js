let mouseX = -1000;
let mouseY = -1000;
let pointerListenersBound = false;

function ensurePointerListeners() {
  if (pointerListenersBound) return;
  pointerListenersBound = true;

  window.addEventListener('pointermove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  window.addEventListener('pointerleave', () => {
    mouseX = -1000;
    mouseY = -1000;
  });
}

export function initScrambledText(selector, options = {}) {
  const {
    radius = 120,
    speed = 0.6,
    scrambleChars = '01.:/\\|'
  } = options;

  const containers = document.querySelectorAll(selector);
  if (!containers || containers.length === 0) {
    return { rebuild: () => {}, destroy: () => {} };
  }

  ensurePointerListeners();

  const charArray = Array.from(scrambleChars);
  const hoverPalette = ['var(--xh-primary)', '#fff', '#999'];

  const rafIds = new Map();
  let generation = 0;

  function destroy() {
    generation += 1;
    rafIds.forEach((id) => cancelAnimationFrame(id));
    rafIds.clear();
  }

  function rebuild() {
    destroy();
    const currentGen = generation;

    const currentContainers = document.querySelectorAll(selector);
    currentContainers.forEach((container) => {
      const text = container.textContent.trim();
      if (!text) return;

      container.innerHTML = '';

      const codePoints = Array.from(text);
      const chars = [];
      codePoints.forEach((ch, i) => {
        const span = document.createElement('span');
        span.className = 'scramble-char';
        span.textContent = ch;
        span.dataset.content = ch;
        span.style.setProperty('--i', i);
        span.style.setProperty('--total', codePoints.length);

        if (ch === ' ') {
          span.innerHTML = '&nbsp;';
        }
        container.appendChild(span);
        chars.push(span);
      });

      const interval = 40 + (1 - speed) * 120;
      let hasActiveHover = false;

      const update = (now) => {
        if (currentGen !== generation || !container.isConnected) {
          rafIds.delete(container);
          return;
        }

        if (mouseX === -1000 && !hasActiveHover) {
          rafIds.set(container, requestAnimationFrame(update));
          return;
        }

        const box = container.getBoundingClientRect();
        if ((box.bottom < 0 || box.top > window.innerHeight) && !hasActiveHover) {
          rafIds.set(container, requestAnimationFrame(update));
          return;
        }

        // Pass 1: measure bounding rects to avoid layout thrashing
        const distances = chars.map((c) => {
          const rect = c.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) return Infinity;
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          return Math.hypot(mouseX - cx, mouseY - cy);
        });

        // Pass 2: apply mutations
        let nextHovered = false;
        chars.forEach((c, i) => {
          const dist = distances[i];

          if (dist < radius) {
            nextHovered = true;
            if (!c.isHovered) {
              c.isHovered = true;
              c.lastUpdate = now;
              c.style.setProperty('animation', 'none', 'important');
            }

            if (now - (c.lastUpdate || 0) > interval) {
              c.textContent = charArray[Math.floor(Math.random() * charArray.length)];
              c.style.setProperty('color', hoverPalette[Math.floor(Math.random() * hoverPalette.length)], 'important');
              c.lastUpdate = now;
            }
          } else if (c.isHovered) {
            c.isHovered = false;
            c.textContent = c.dataset.content;
            c.style.removeProperty('color');
            c.style.removeProperty('animation');
            if (c.dataset.content === ' ') c.innerHTML = '&nbsp;';
          }
        });
        hasActiveHover = nextHovered;

        rafIds.set(container, requestAnimationFrame(update));
      };

      rafIds.set(container, requestAnimationFrame(update));
    });
  }

  rebuild();

  return { rebuild, destroy };
}
