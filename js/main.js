import { Game } from './game.js';

const canvas = document.getElementById('gameCanvas');
const screens = {
  menu: document.getElementById('menuScreen'),
  level: document.getElementById('levelScreen'),
  help: document.getElementById('helpScreen'),
  gameover: document.getElementById('gameOverScreen'),
  victory: document.getElementById('victoryScreen'),
};

const ui = {
  showScreen(name) {
    Object.values(screens).forEach((el) => el.classList.add('hidden'));
    if (name === 'menu') screens.menu.classList.remove('hidden');
    if (name === 'level') screens.level.classList.remove('hidden');
    if (name === 'help') screens.help.classList.remove('hidden');
    if (name === 'gameover') screens.gameover.classList.remove('hidden');
    if (name === 'victory') screens.victory.classList.remove('hidden');
  },
  hideAllScreens() {
    Object.values(screens).forEach((el) => el.classList.add('hidden'));
  },
  updateHud(collected, carrying) {
    document.getElementById('collectedCount').textContent = String(collected);
    document.getElementById('carryCount').textContent = String(carrying);
  },
  setLevelName(name) {
    document.getElementById('levelName').textContent = name;
  },
};

const game = new Game(canvas, ui);
game.run();

function bindMenus() {
  document.body.addEventListener('click', (e) => {
    const action = e.target.dataset.action;
    if (e.target.dataset.level !== undefined) {
      const level = Number(e.target.dataset.level);
      game.start(level);
      ui.hideAllScreens();
      return;
    }
    if (!action) return;

    switch (action) {
      case 'start':
        game.start(0);
        ui.hideAllScreens();
        break;
      case 'level-select':
        ui.showScreen('level');
        break;
      case 'help':
        ui.showScreen('help');
        break;
      case 'sound':
        e.target.textContent = e.target.textContent.includes('Off') ? 'Sound: On (stub)' : 'Sound: Off (stub)';
        break;
      case 'back':
      case 'menu':
        ui.showScreen('menu');
        break;
      case 'restart':
        game.restartLevel();
        ui.hideAllScreens();
        break;
      default:
        break;
    }
  });
}

bindMenus();
ui.showScreen('menu');
