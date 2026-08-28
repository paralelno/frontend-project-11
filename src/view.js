// Слой представления: рендер DOM на основе модели.
// DOM-ссылки выбираются один раз, обновления — точечные.

class FeedsView {
  constructor(root) {
    this.root = root;
    this.form = root.querySelector('#feed-form');
    this.urlInput = root.querySelector('#feed-url');
    this.addButton = root.querySelector('#feed-add-button');
    this.errorEl = root.querySelector('#feed-error');
    this.list = root.querySelector('#feeds-list');
    this.emptyEl = root.querySelector('#feeds-empty');
  }

  showError(message) {
    this.errorEl.textContent = message;
    this.errorEl.classList.remove('hidden');
  }

  clearError() {
    this.errorEl.textContent = '';
    this.errorEl.classList.add('hidden');
  }

  setSubmitting(isSubmitting) {
    this.addButton.disabled = isSubmitting;
    this.urlInput.disabled = isSubmitting;
    this.addButton.textContent = isSubmitting ? 'Добавляю…' : 'Добавить';
  }

  renderFeeds(feeds) {
    this.list.textContent = '';
    this.emptyEl.classList.toggle('hidden', feeds.length > 0);

    feeds.forEach((feed) => {
      const li = document.createElement('li');
      li.dataset.feedId = feed.id;
      li.className = 'flex items-center justify-between py-3 gap-3';

      const link = document.createElement('a');
      link.href = feed.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'text-blue-600 hover:underline break-all';
      link.textContent = feed.url;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.dataset.removeFeedId = feed.id;
      removeBtn.className =
        'shrink-0 rounded-md border border-gray-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50';
      removeBtn.textContent = 'Удалить';

      li.appendChild(link);
      li.appendChild(removeBtn);
      this.list.appendChild(li);
    });
  }
}

export default FeedsView;
