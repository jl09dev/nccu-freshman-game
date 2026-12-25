import { BootScene } from './scenes/BootScene.js';
import { WorldScene } from './scenes/WorldScene.js';
import { MinigameScene } from './scenes/MinigameScene.js';
import { showTitle, setupTouch } from './ui/ui.js';
import { setupHandbook } from './ui/handbook.js';
import { setupMinimap } from './ui/minimap.js';
import { setupFoodmap } from './ui/foodmap.js';
import { unlockOnFirstInput } from './ui/sound.js';

setupTouch();
setupHandbook();
unlockOnFirstInput();

showTitle(() => {
  ['hud', 'top-btns', 'touch'].forEach((id) => (document.getElementById(id).hidden = false));
  setupMinimap();
  setupFoodmap();
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#1d2b1f',
    pixelArt: true,
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    scene: [BootScene, WorldScene, MinigameScene],
  });
});
