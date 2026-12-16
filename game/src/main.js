// Amber Signal: the page's entry module. boot() owns the canvas, the loop and the screens.
import { boot } from './boot.js';

boot(document.getElementById('game'), document.getElementById('status'));
