// Состояние приложения: нормализованное хранение фидов и постов.
// Реактивность в View — valtio vanilla API: proxy (создание) + subscribe (подписка).
//
// Нормализация (урок "shape of state"):
//   feeds   — объект { id: feed }, feedOrder — массив id фидов;
//   posts   — объект { id: post }, postOrder — массив id постов;
//   seen    — объект { postId: true } прочитанных постов.
// Ссылки фидов на посты — только id (без дублирования данных).
import { proxy } from 'valtio/vanilla';

let feedSeq = 0;
let postSeq = 0;
const nextFeedId = () => `feed-${++feedSeq}`;
const nextPostId = () => `post-${++postSeq}`;

export const store = proxy({
  feeds: {},
  feedOrder: [],
  posts: {},
  postOrder: [],
  seen: {},
  loading: false,
});

// Добавить фид (feed = { url, title, description }). Возвращает id.
export const addFeed = (feed) => {
  const id = nextFeedId();
  store.feeds[id] = { id, ...feed, postIds: [] };
  store.feedOrder.push(id);
  return id;
};

// Добавить посты к фидам. Возвращает массив id только новых (без дублей по guid).
export const addPosts = (feedId, posts) => {
  const added = [];
  const feed = store.feeds[feedId];
  const existing = new Set(feed ? feed.postIds.map((p) => store.posts[p]?.guid) : []);
  posts.forEach((p) => {
    const key = p.guid || p.link;
    if (existing.has(key)) return;
    const id = nextPostId();
    store.posts[id] = { id, ...p };
    store.postOrder.unshift(id); // новые — сверху
    if (feed) {
      feed.postIds.unshift(id);
      existing.add(key);
    }
    added.push(id);
  });
  return added;
};

// Отметить пост прочитанным.
export const markSeen = (postId) => {
  store.seen[postId] = true;
};

export const isSeen = (postId) => Boolean(store.seen[postId]);
