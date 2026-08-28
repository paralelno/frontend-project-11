// Слой модели: состояние приложения (ленты и посты).
// Нормализация: feeds хранятся в объекте по id, order — массив id.

class FeedsModel {
  constructor() {
    this.feeds = {}; // { id: { id, url, addedAt } }
    this.order = []; // [id, ...]
  }

  addFeed(url) {
    const id = `feed-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    this.feeds[id] = { id, url, addedAt: new Date().toISOString() };
    this.order.push(id);
    return this.feeds[id];
  }

  removeFeed(id) {
    if (!this.feeds[id]) return false;
    delete this.feeds[id];
    this.order = this.order.filter((f) => f !== id);
    return true;
  }

  all() {
    return this.order.map((id) => this.feeds[id]);
  }
}

export default FeedsModel;
