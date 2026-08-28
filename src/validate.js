// Валидация формы добавления RSS-потока через yup (асинхронная, на промисах).
// Сообщения строятся через i18next — тексты не хардкодятся в коде.
// При ошибке отклоняется (reject) с объектом { code }, по которому view
// запрашивает текст сообщения из i18next.
import * as yup from 'yup';
import i18next from './i18n.js';

const { URL } = window;

const urlSchemeOk = (v) => {
  if (!v) return true;
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

const MSG = {
  empty: i18next.t('messages.empty'),
  invalidUrl: i18next.t('messages.invalidUrl'),
  exists: i18next.t('messages.exists'),
};

const CODE_BY_MESSAGE = Object.entries(MSG).reduce((acc, [code, message]) => {
  acc[message] = code;
  return acc;
}, {});

const schema = yup.object({
  value: yup
    .string()
    .test('not-empty', MSG.empty, (v) => v !== undefined && v !== null && String(v).trim() !== '')
    .url({ message: MSG.invalidUrl })
    .test('url-scheme', MSG.invalidUrl, urlSchemeOk),
});

// Определяет код ошибки по сообщению yup.
const codeFromYup = (e) => {
  const message = e && e.message ? e.message : '';
  if (CODE_BY_MESSAGE[message]) return CODE_BY_MESSAGE[message];
  const errors = e && e.errors ? e.errors : [];
  for (const msg of errors) {
    if (CODE_BY_MESSAGE[msg]) return CODE_BY_MESSAGE[msg];
  }
  return 'invalidUrl';
};

// Валидация: пустое поле, невалидный URL, дубликат в списке фидов.
// Возвращает промис: resolve — валидно, reject — { code: 'empty'|'invalidUrl'|'exists' }.
export const validateFeed = (value, existingFeeds) =>
  schema
    .validate({ value })
    .catch((e) => {
      const err = new Error(MSG.invalidUrl);
      err.code = codeFromYup(e);
      throw err;
    })
    .then(() => {
      const duplicated = existingFeeds.some((f) => f.url === value);
      if (duplicated) {
        const err = new Error(MSG.exists);
        err.code = 'exists';
        throw err;
      }
    });
