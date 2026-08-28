// Слой загрузки и парсинга RSS-потоков.
// HTTP — axios, обход CORS — прокси All Origins (Hexlet), парсинг — DOMParser.
// Все операции построены на промисах (async/await не используется).
import axios from 'axios';

const PROXY = 'https://allorigins.hexlet.app/get';

// Генерация уникального id для сущности (фид/пост).
let counter = 0;
const genId = (prefix) => {
  counter += 1;
  return `${prefix}-${counter}-${Date.now().toString(36)}`;
};

// Чистая функция: парсит XML-строку RSS в объект { title, description, posts }.
// Принимает только XML-текст — ничего не знает про сеть.
export const parseRss = (xml) => {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  if (doc.querySelector('parsererror')) {
    const err = new Error('invalid-rss');
    err.code = 'invalidRss';
    throw err;
  }

  const channel = doc.querySelector('channel');
  if (!channel) {
    const err = new Error('no-channel');
    err.code = 'invalidRss';
    throw err;
  }

  const title = channel.querySelector('title')?.textContent?.trim() || '';
  const description = channel.querySelector('description')?.textContent?.trim() || '';

  const items = [...doc.querySelectorAll('item')];
  const posts = items.map((item) => {
    const link = item.querySelector('link')?.textContent?.trim() || '';
    const guid = item.querySelector('guid')?.textContent?.trim() || link;
    return {
      id: genId('post'),
      guid,
      title: item.querySelector('title')?.textContent?.trim() || link,
      description: item.querySelector('description')?.textContent?.trim() || '',
      link,
    };
  });

  if (posts.length === 0) {
    const err = new Error('empty-feed');
    err.code = 'invalidRss';
    throw err;
  }

  return { title, description, posts };
};

// Загрузка RSS-потока: прокси -> JSON -> XML -> парсинг.
// Возвращает промис с { title, description, posts }.
export const fetchRss = (url) => {
  const proxyUrl = `${PROXY}?disableCache=true&url=${encodeURIComponent(url)}`;

  return axios
    .get(proxyUrl)
    .then((response) => response.data)
    .then((data) => {
      // Прокси вернул содержимое — это XML (или HTML, который не распарсится)
      if (data && typeof data.contents === 'string' && data.contents.length > 0) {
        return data.contents;
      }
      // Прокси не смог получить ресурс (сеть/хост недоступен) — ошибка сети
      const err = new Error('network');
      err.code = 'network';
      throw err;
    })
    .then((xml) => parseRss(xml))
    .catch((e) => {
      // Классифицированная ошибка парсинга — пропускаем как есть
      if (e && e.code === 'invalidRss') throw e;
      if (e && e.code === 'network') throw e;
      const net = new Error('network');
      net.code = 'network';
      throw net;
    });
};
