import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
const en = {
  sections: ['Hero', 'Profile', 'Architecture', 'Projects'],
  invert: 'Invert',
  online: 'Online',
  offline: 'Offline',
  portfolio: 'Developer portfolio',
  hello: 'Hello, I am',
  name: 'Okami!',
  role: 'Web & CLI Developer',
  about: 'About',
  object: 'Wireframe study',
  mesh: 'Mesh view',
  scroll: 'Scroll to explore',
  index: 'Section',
  location: 'Remote',
  age: 'Age',
  bio: '16 y.o. Web & CLI Developer. Focused on building fast, automated terminal utilities and clean, responsive web interfaces. Obsessed with performance optimization, clean architecture, and Linux-native efficiency.',
  pillars: ['Responsive frontends, modern SPAs, and lightweight backend systems built with strict attention to UI motion and clarity.', 'Fast, zero-bloat Command Line Interface tools that automate repetitive developer workflows directly in the terminal.', 'Software architecture, low-level performance optimization, and open-source craft.'],
  pillarNames: ['Web', 'CLI', 'Focus'],
  groups: ['Languages', 'Web & UI', 'OS & tooling'],
  stack: 'System manifest',
  projects: 'Selected projects',
  descriptions: ['Minimalist workspace for notes & checklists featuring a live CSS editor, drag-and-drop file tree, and deep customization.', 'Interactive dashboard visualizing GitHub activity over a 14-day timeline using the Public Events API and animated SVG spline charts.', 'Fast Python terminal utility for instant HEX <-> RGB color conversion with live ANSI color visualization in the CLI.'],
  tagline: 'Built for speed, clarity, and terminal efficiency.',
  top: 'Back to top',
  rights: 'All rights reserved.',
  social: 'Social links',
  nav: 'Navigation',
  banner: 'Terrain study',
  light: 'Light',
  dark: 'Dark'
};
const ru: typeof en = {
  sections: ['Главная', 'Профиль', 'Архитектура', 'Проекты'],
  invert: 'Инверсия',
  online: 'В сети',
  offline: 'Нет сети',
  portfolio: 'Портфолио разработчика',
  hello: 'Привет, я',
  name: 'Оками!',
  role: 'Web и CLI разработчик',
  about: 'Обо мне',
  object: 'Каркасная модель',
  mesh: 'Сетка',
  scroll: 'Листайте вниз',
  index: 'Раздел',
  location: 'Удалённо',
  age: 'Возраст',
  bio: '16-летний Web и CLI разработчик. Создаю быстрые консольные утилиты для автоматизации и чистые, отзывчивые веб-интерфейсы. Увлечён оптимизацией производительности, чистой архитектурой и эстетикой Linux.',
  pillars: ['Адаптивные интерфейсы, современные SPA и лёгкие серверные системы с вниманием к анимации и ясности.', 'Быстрые и лёгкие консольные утилиты для автоматизации повседневной работы прямо в терминале.', 'Архитектура ПО, низкоуровневая оптимизация производительности и разработка открытого кода.'],
  pillarNames: ['Веб', 'CLI', 'Фокус'],
  groups: ['Языки', 'Веб и UI', 'ОС и инструменты'],
  stack: 'Системный манифест',
  projects: 'Избранные проекты',
  descriptions: ['Минималистичное рабочее пространство для заметок и чек-листов с живым CSS-редактором и кастомизацией.', 'Интерактивный дашборд визуализации активности GitHub за 14 дней с кастомными SVG-графиками.', 'Быстрая консольная утилита на Python для конвертации HEX <-> RGB с live-визуализацией ANSI в терминале.'],
  tagline: 'Скорость, ясность и эффективность терминала.',
  top: 'Наверх',
  rights: 'Все права защищены.',
  social: 'Социальные сети',
  nav: 'Навигация',
  banner: 'Модель рельефа',
  light: 'Светлая',
  dark: 'Тёмная'
};
type Lang = 'en' | 'ru';
const Context = createContext({
  lang: 'en' as Lang,
  t: en,
  setLang: (_lang: Lang) => {}
});
export function Language({
  children
}: {
  children: ReactNode;
}) {
  const [lang, setLang] = useState<Lang>(() => localStorage.getItem('language') === 'ru' ? 'ru' : 'en');
  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('language', lang);
  }, [lang]);
  return <Context.Provider value={{
    lang,
    setLang,
    t: lang === 'en' ? en : ru
  }}>{children}</Context.Provider>;
}
export const useLanguage = () => useContext(Context);
