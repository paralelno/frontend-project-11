// Интернационализация: все интерфейсные тексты хранятся в i18next.
// Локаль по умолчанию — ru (требование шага 8).
import i18next from 'i18next';

const resources = {
  ru: {
    translation: {
      app: {
        title: 'RSS Reader',
        formLabel: 'Ссылка RSS',
        formPlaceholder: 'https://example.com/feed',
        add: 'Добавить',
        feeds: 'Фиды',
        posts: 'Посты',
        preview: 'Просмотр',
        close: 'Закрыть',
        readFull: 'Читать полностью',
      },
      messages: {
        success: 'RSS успешно загружен',
        exists: 'RSS уже существует',
        empty: 'Не должно быть пустым',
        invalidUrl: 'Ссылка должна быть валидным URL',
        invalidRss: 'Ресурс не содержит валидный RSS',
        network: 'Ошибка сети',
      },
    },
  },
};

// Инициализация выполняется синхронно (i18next.init возвращает промис,
// но мы не используем async/await — подписываемся через then).
i18next.init({
  lng: 'ru',
  fallbackLng: 'ru',
  resources,
  interpolation: { escapeValue: false },
});

export default i18next;
