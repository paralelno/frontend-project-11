// Точка входа: композиция слоёв MVC.
// Модель (store) + Представление (view) + Контроллер (controller).
// Глобальных объектов не создаём (требование шага 8).
import './i18n.js';
import FeedsView from './view.js';
import FeedsController from './controller.js';

const view = new FeedsView();
// eslint-disable-next-line no-unused-vars
const controller = new FeedsController(view);
