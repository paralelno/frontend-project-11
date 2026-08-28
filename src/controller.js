// Слой контроллера: связывает модель и представление, управляет событиями.
// Проект построен на промисах (async/await не используется).

class FeedsController {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    this.bindEvents();
  }

  bindEvents() {
    // Добавление ленты
    this.view.form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.addFeed();
    });

    // Удаление ленты — делегирование на списке
    this.view.list.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-remove-feed-id]');
      if (!btn) return;
      this.removeFeed(btn.dataset.removeFeedId);
    });
  }

  validateUrl(raw) {
    const url = raw.trim();
    if (!url) return { ok: false, error: 'Введите адрес RSS-ленты.' };
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return { ok: false, error: 'Некорректный URL. Пример: https://example.com/feed.xml' };
    }
    if (!/^https?:$/.test(parsed.protocol)) {
      return { ok: false, error: 'Поддерживаются только http/https ссылки.' };
    }
    return { ok: true, url };
  }

  addFeed() {
    const { ok, url, error } = this.validateUrl(this.view.urlInput.value);
    if (!ok) {
      this.view.showError(error);
      return;
    }

    this.view.clearError();
    this.view.setSubmitting(true);

    // В последующих шагах здесь появится загрузка ленты (fetch + промисы).
    // Пока шаг 1: локальное добавление, но имитируем асинхронность промисом,
    // чтобы форма уже работала в promise-стиле.
    Promise.resolve()
      .then(() => {
        const feed = this.model.addFeed(url);
        this.view.renderFeeds(this.model.all());
        this.view.urlInput.value = '';
        this.view.urlInput.focus();
        return feed;
      })
      .catch(() => {
        this.view.showError('Не удалось добавить ленту. Попробуйте ещё раз.');
      })
      .finally(() => {
        this.view.setSubmitting(false);
      });
  }

  removeFeed(id) {
    this.model.removeFeed(id);
    this.view.renderFeeds(this.model.all());
  }
}

export default FeedsController;
