// src/utils/i18n.js
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationES from '../locales/es/translation.json';
import translationEN from '../locales/en/translation.json';
import translationQU from '../locales/qu/translation.json';
import translationAY from '../locales/ay/translation.json';

const resources = {
  es: { translation: translationES },
  en: { translation: translationEN },
  qu: { translation: translationQU },
  ay: { translation: translationAY }
};

i18next
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('yalu_lang') || 'es',
    fallbackLng: 'es',
    interpolation: { escapeValue: false }
  });

// Exportación de la función 't' que envuelve a i18next.t
export const t = (key, lang = 'es') => i18next.t(key, { lng: lang });

// Exportación de la lógica de alias
export const obtenerNombreClaveTraducido = (indices, lang = 'es') => {
  // 1. Validación estricta
  if (!Array.isArray(indices) || indices.length < 2) {
    return "Invitado";
  }

  const [adjIndex, aniIndex] = indices;

  // 2. Validar que sean números válidos
  if (
    typeof adjIndex !== 'number' ||
    typeof aniIndex !== 'number' ||
    Number.isNaN(adjIndex) ||
    Number.isNaN(aniIndex)
  ) {
    return "Invitado";
  }

  // 3. Seguridad contra índices fuera de rango
  const adj = i18next.t(`adjectives.${adjIndex}`, { lng: lang });
  const ani = i18next.t(`animals.${aniIndex}`, { lng: lang });

  // 4. Fallback por si i18n devuelve vacío o undefined
  if (!adj || !ani) {
    return "Invitado";
  }

  return `${ani} ${adj}`;
};

export const cambiarIdioma = (lng) => {
  i18next.changeLanguage(lng);
  localStorage.setItem('yalu_lang', lng);
};

export default i18next;