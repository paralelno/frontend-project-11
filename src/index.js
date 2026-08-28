// Точка входа: композиция слоёв MVC.
import FeedsModel from './model.js';
import FeedsView from './view.js';
import FeedsController from './controller.js';

const model = new FeedsModel();
const view = new FeedsView(document);
const controller = new FeedsController(model, view);

// Экспортируем для возможного внешнего использования (отладка, будущие шаги).
export { model, view, controller };
