import { CoffeeLoader } from '../src/index.js';

let currentDrink = 'espresso';
let reducedMotion = false;
let soundEnabled = false;
let autoTimer = null;

const loader = new CoffeeLoader({
  drink: currentDrink,
  onClose: () => {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      window.clearTimeout(autoTimer);
      autoTimer = null;
    }
  },
});

const btnIndeterminate = document.getElementById('btn-indeterminate');
const btnDeterminate = document.getElementById('btn-determinate');
const slider = document.getElementById('progress-slider');
const sliderLabel = document.getElementById('progress-value');
const toggleReduced = document.getElementById('toggle-reduced');
const toggleSound = document.getElementById('toggle-sound');
const drinkButtons = Array.from(document.querySelectorAll('.drink-btn'));

drinkButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentDrink = btn.dataset.drink || 'espresso';
    loader.setDrink(currentDrink);
    drinkButtons.forEach((other) => {
      const active = other === btn;
      other.setAttribute('aria-pressed', String(active));
      other.classList.toggle('secondary', !active);
    });
  });
});

toggleReduced.addEventListener('change', () => {
  reducedMotion = toggleReduced.checked;
  loader.setReducedMotion(reducedMotion);
});

toggleSound.addEventListener('change', () => {
  soundEnabled = toggleSound.checked;
});

btnIndeterminate.addEventListener('click', () => {
  if (autoTimer) {
    window.clearInterval(autoTimer);
    window.clearTimeout(autoTimer);
  }
  loader.start({
    determinate: false,
    drink: currentDrink,
    reducedMotion,
    sound: soundEnabled,
  });
  autoTimer = window.setTimeout(() => {
    loader.stop();
  }, 6000);
});

btnDeterminate.addEventListener('click', () => {
  if (autoTimer) {
    window.clearInterval(autoTimer);
    window.clearTimeout(autoTimer);
  }
  let pct = 0;
  slider.value = '0';
  sliderLabel.textContent = '0 %';

  loader.start({
    determinate: true,
    drink: currentDrink,
    reducedMotion,
    sound: soundEnabled,
  });

  autoTimer = window.setInterval(() => {
    pct = Math.min(100, pct + 10);
    slider.value = String(pct);
    sliderLabel.textContent = `${pct} %`;
    loader.setProgress(pct);
    if (pct >= 100) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
  }, 240);
});

slider.addEventListener('input', () => {
  const value = Number(slider.value);
  sliderLabel.textContent = `${value} %`;
  loader.start({
    determinate: true,
    drink: currentDrink,
    reducedMotion,
    sound: soundEnabled,
  });
  loader.setProgress(value);
});
