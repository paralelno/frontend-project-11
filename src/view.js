// Слой представления: рендер DOM на основе store (reactivity — valtio vanilla).
// Тексты — через i18next. DOM-ссылки выбираются один раз.
import { subscribe } from 'valtio/vanilla';
import { store, isSeen } from './store.js';
import i18next from './i18n.js';

const $ = (sel) => document.querySelector(sel);

// Ссылка на пост: если link не URL — оставляем '#'.
const safeHref = (link) => {
  try {
    const u = new URL(link);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : '#';
  } catch {
    return '#';
  }
};

class FeedsView {
  constructor() {
    this.form = $('#add-feed-form');
    this.input = $('#rss-url');
    this.addBtn = this.form.querySelector('button[type=submit]');
    this.errorEl = $('#form-error');
    this.successEl = $('#form-success');
    this.feedsList = $('#feeds-list');
    this.postsList = $('#posts-list');
    this.dialog = $('#post-dialog');
    this.dialogTitle = $('#dialog-title');
    this.dialogBody = $('#dialog-body');
    this.dialogLink = $('#dialog-link');
    this.dialogClose = $('#dialog-close');

    this._unsubscribe = null;
    this._lastMessage = null;
  }

  // Подписка на store: при изменении состояния — точечный перерендер.
  // valtio vanilla API: subscribe(proxy, listener) — listener получает снапшот.
  subscribe = () => {
    if (this._unsubscribe) return;
    this._unsubscribe = subscribe(store, (snapshot) => this.render(snapshot));
    this.render(store);
  };

  // ---- Форма ----
  showFormError(code) {
    const key = code ? `messages.${code}` : null;
    this.errorEl.textContent = key ? i18next.t(key) : '';
    this.errorEl.classList.remove('hidden');
    this.successEl.classList.add('hidden');
    this.input.classList.add('border-red-500', 'ring-red-500');
    this.input.focus();
  }

  showFormSuccess(messageCode) {
    this.successEl.textContent = i18next.t(`messages.${messageCode}`);
    this.successEl.classList.remove('hidden');
    this.errorEl.classList.add('hidden');
    this.input.classList.remove('border-red-500', 'ring-red-500');
  }

  resetForm() {
    // Форма принимает первоначальный вид: очищается инпут, устанавливается фокус.
    // Сообщение об успехе остаётся видимым (его заменяет только новое событие).
    this.input.value = '';
    this.errorEl.classList.add('hidden');
    this.input.classList.remove('border-red-500', 'ring-red-500');
    this.input.focus();
  }

  setLoading(loading) {
    this.addBtn.disabled = loading;
  }

  // ---- Рендер ----
  render() {
    const snap = store; // valtio proxy читается реактивно внутри useSnapshot
    this.renderFeeds(snap);
    this.renderPosts(snap);
  }

  renderFeeds(snap) {
    const list = this.feedsList;
    list.textContent = '';
    snap.feedOrder.forEach((id) => {
      const feed = snap.feeds[id];
      if (!feed) return;
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between rounded-md border border-zinc-200 bg-white px-4 py-3';
      const info = document.createElement('div');
      info.className = 'min-w-0';
      const h = document.createElement('h3');
      h.className = 'truncate font-medium';
      h.textContent = feed.title || feed.url;
      const p = document.createElement('p');
      p.className = 'truncate text-sm text-zinc-500';
      p.textContent = feed.description || feed.url;
      info.appendChild(h);
      info.appendChild(p);
      li.appendChild(info);
      list.appendChild(li);
    });
  }

  renderPosts(snap) {
    const list = this.postsList;
    list.textContent = '';
    snap.postOrder.forEach((id) => {
      const post = snap.posts[id];
      if (!post) return;
      const seen = isSeen(id);
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between gap-3 rounded-md border border-zinc-200 bg-white px-4 py-3';
      li.dataset.postId = id;

      const a = document.createElement('a');
      a.href = safeHref(post.link);
      a.target = '_blank';
      a.rel = 'noopener';
      a.className = `min-w-0 truncate text-sm ${seen ? 'text-zinc-500' : 'font-bold text-zinc-900'}`;
      a.dataset.seen = seen ? 'true' : 'false';
      a.textContent = post.title;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shrink-0 rounded-md border border-zinc-300 px-3 py-1 text-xs font-medium hover:bg-zinc-50';
      btn.textContent = i18next.t('app.preview');
      btn.addEventListener('click', () => {
        if (this._onPreviewPost) this._onPreviewPost(id);
        else this.openDialog(id);
      });

      li.appendChild(a);
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  // ---- Модальное окно ----
  openDialog(postId) {
    const post = store.posts[postId];
    if (!post) return;
    this.dialogTitle.textContent = post.title;
    this.dialogBody.innerHTML = '';
    const p = document.createElement('p');
    p.textContent = post.description || '';
    this.dialogBody.appendChild(p);
    this.dialogLink.href = safeHref(post.link);
    if (typeof this.dialog.showModal === 'function') {
      this.dialog.showModal();
    } else {
      this.dialog.setAttribute('open', '');
    }
  }

  closeDialog() {
    if (typeof this.dialog.close === 'function') {
      this.dialog.close();
    } else {
      this.dialog.removeAttribute('open');
    }
  }

  // События
  bindEvents(onAddFeed, onPreviewPost) {
    this._onPreviewPost = onPreviewPost;
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = this.input.value.trim();
      onAddFeed(value);
    });
    this.dialogClose.addEventListener('click', () => this.closeDialog());
    this.dialog.addEventListener('click', (e) => {
      // Клик вне окна закрывает
      const rect = this.dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        this.closeDialog();
      }
    });
  }
}

export default FeedsView;
