// Слой контроллера: связывает модель (store) и представление (view),
// управляет событиями. Все асинхронные операции — на промисах (без async/await).
import { store, addFeed, addPosts, markSeen } from './store.js';
import { validateFeed } from './validate.js';
import { fetchRss } from './rss.js';

const POLL_INTERVAL = 5000; // шаг 6: проверка обновлений каждые 5 секунд

class FeedsController {
  constructor(view) {
    this.view = view;
    this._pollTimer = null;
    this._polling = false;
    this._init();
  }

  _init() {
    this.view.subscribe();
    this.view.bindEvents(
      (value) => this.onAddFeed(value),
      (postId) => this.onPreviewPost(postId),
    );
  }

  // Добавление RSS-потока: валидация -> загрузка -> парсинг -> обновление store.
  onAddFeed = (value) => {
    const existing = store.feedOrder.map((id) => store.feeds[id]);

    validateFeed(value, existing)
      .then(() => {
        this.view.setLoading(true);
        return fetchRss(value);
      })
      .then((parsed) => {
        const feedId = addFeed({ url: value, title: parsed.title, description: parsed.description });
        addPosts(feedId, parsed.posts);
        this.view.showFormSuccess('success');
        this.view.resetForm();
        this.startPolling();
      })
      .catch((e) => {
        const code = e && e.code ? e.code : 'network';
        this.view.showFormError(code);
      })
      .then(() => {
        // then: гарантированное сбрасывание блокировки (и в успехе, и в ошибке)
        this.view.setLoading(false);
      });
  };

  // Шаг 6: повторная проверка каждого фида каждые 5 секунд (только новые посты).
  // Используем setTimeout-цепочку, а не setInterval: сеть ненадёжна,
  // поэтому следующий опрос запускается только после завершения текущего.
  startPolling = () => {
    if (this._pollTimer) return;
    this.pollOnce();
  };

  pollOnce = () => {
    if (this._polling) return; // предыдущий опрос ещё не завершён
    this._polling = true;

    const feedIds = [...store.feedOrder];
    const checks = feedIds.map((id) => {
      const feed = store.feeds[id];
      if (!feed) return Promise.resolve();
      return fetchRss(feed.url)
        .then((parsed) => {
          // Обновить метаданные фида
          feed.title = parsed.title || feed.title;
          feed.description = parsed.description || feed.description;
          // Добавить только новые посты (addPosts сам отфильтрует дубли по guid)
          addPosts(id, parsed.posts);
        })
        .catch(() => {
          // Сеть ненадёжна: ошибочно игнорируем, следующий опрос повторит
        });
    });

    return Promise.all(checks)
      .then(() => {
        this._polling = false;
      })
      .finally(() => {
        this._polling = false;
        this._pollTimer = setTimeout(this.pollOnce, POLL_INTERVAL);
      });
  };

  // Шаг 7: просмотр поста в модальном окне + отметка как прочитанного.
  onPreviewPost = (postId) => {
    markSeen(postId);
    this.view.openDialog(postId);
  };
}

export default FeedsController;
