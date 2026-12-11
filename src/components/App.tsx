import { useEffect, useLayoutEffect, useRef, useState, lazy, Suspense } from 'react';
import { useEntrance } from '../hooks/useEntrance';
import { useLanguage } from '../i18n';
import { Atmosphere, Terrain } from './Field';
import { Specimen, Plate } from './Art';
const Sculpture = lazy(() => import('./Sculpture'));
const ids = ['hero', 'profile', 'architecture', 'projects'];
const socials = ['GitHub', 'Telegram', 'TikTok', 'Discord'];
const urls = ['https://github.com/OkamiCoder', 'https://t.me/OkamiCoder', '#tiktok-placeholder', '#discord-placeholder'];
const names = ['Okami-Notes', 'GithubGraph', 'ColorExtract'];
const tags = ['VANILLA JS // WEB APP', 'VUE.JS // SVG DATA', 'PYTHON // CLI TOOL'];
const stacks = [['JavaScript', 'TypeScript', 'Python', 'Bash'], ['React', 'VueJS', 'HTML5', 'CSS3 / SCSS', 'Tailwind CSS'], ['CachyOS (Linux)', 'Docker', 'Git', 'Neovim / Vim', 'Zed', 'VS Code']];
function Decode({
  text
}: {
  text: string;
}) {
  const ref = useRef<HTMLSpanElement>(null),
    timer = useRef(0);
  useEffect(() => () => clearInterval(timer.current), [text]);
  function play() {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearInterval(timer.current);
    let n = 0;
    const symbols = '01+/XYZ<>:';
    timer.current = window.setInterval(() => {
      n += 1.8;
      el.textContent = Array.from(text, (c, i) => i < n || c === ' ' ? c : symbols[Math.floor(Math.random() * symbols.length)]).join('');
      if (n >= text.length) clearInterval(timer.current);
    }, 25);
  }
  return <span ref={ref} onPointerEnter={play} aria-label={text}>{text}</span>;
}
function SocialIcon({
  n
}: {
  n: number;
}) {
  const d = ['M12 2a10 10 0 0 0-3.16 19.49c.5.09.69-.22.69-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.45-1.11-1.45-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.55 9.55 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.73c0 .26.18.58.69.48A10 10 0 0 0 12 2Z', 'm2 11 19-8-3 18-6-5-3 3v-5l9-8-11 7z', 'M14 3h3c0 3 2 5 5 5v3a9 9 0 0 1-5-2v8a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3z', 'M5 5l4-1 1 2h4l1-2 4 1c2 3 3 7 3 11-2 2-4 3-6 3l-1-2H9l-1 2c-2 0-4-1-6-3 0-4 1-8 3-11Zm3 6a1.6 2 0 1 0 0 4 1.6 2 0 1 0 0-4Zm8 0a1.6 2 0 1 0 0 4 1.6 2 0 1 0 0-4Z'];
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={d[n]} /></svg>;
}
function Brand() {
  return <a className="brand" href="#hero"><img src={`${import.meta.env.BASE_URL}assets/mark.svg`} alt="" /><b>OKAMICODER</b><span>// 狼</span></a>;
}
function SectionHead({
  n,
  kanji
}: {
  n: number;
  kanji: string;
}) {
  const {
    t
  } = useLanguage();
  return <header className="section-head"><span className="section-head__index">0{n} //</span><h2><Decode text={n === 3 ? t.projects : t.sections[n]} /></h2><span className="section-head__kanji">{kanji}</span></header>;
}
export default function App() {
  const {
    lang,
    t,
    setLang
  } = useLanguage();
  useEntrance(lang);
  const [light, setLight] = useState(() => localStorage.getItem('theme') === 'light'),
    [active, setActive] = useState(0);
  const banner = useRef<HTMLDivElement>(null);
  const [bannerSize, setBannerSize] = useState("640 × 360");
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    localStorage.setItem('theme', light ? 'light' : 'dark');
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', light ? '#fafafa' : '#050505');
  }, [light]);
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const sections = ids.map(id => document.getElementById(id)!);
      let index = 0;
      sections.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= innerHeight * .4) index = i;
      });
      setActive(index);
      if (banner.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const box = banner.current.getBoundingClientRect();
        if (box.top < innerHeight && box.bottom > 0) banner.current.style.setProperty('--shift', (innerHeight / 2 - box.top - box.height / 2) * .055 + 'px');
      }
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', queue, {
      passive: true
    });
    window.addEventListener('resize', queue);
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      cancelAnimationFrame(frame);
    };
  }, []);
  return <>
    <header className="hud">
      <Brand />
      <span className="hud__status" data-offline={!online}>
        <i /> SYS: {online ? t.online : t.offline} <span>// UTC+3</span>
      </span>
      <nav aria-label={t.nav}>
        {ids.map((id, i) => (
          <a href={'#' + id} key={id} aria-current={active === i ? 'location' : undefined}>
            <small>0{i}.</small> <Decode text={t.sections[i]} />
          </a>
        ))}
      </nav>
      <div className="hud__controls">
        <div className="languages">
          {(['en', 'ru'] as const).map(l => (
            <button key={l} aria-pressed={l === lang} onClick={() => setLang(l)}>{l}</button>
          ))}
        </div>
        <button
          className="invert"
          aria-label={t.invert + ' / ' + (light ? t.light : t.dark)}
          aria-pressed={light}
          onClick={() => setLight(v => !v)}
        >
          <span aria-hidden="true">◐</span> {t.invert}<small>{light ? t.light : t.dark}</small>
        </button>
      </div>
    </header>

    <main>
      <section className="hero" id="hero">
        <div className="hero__frame">
          <Terrain light={light} />
          <div className="hero__top">
            <span><b className="section-chip">00</b> // {t.sections[0]}</span>
            <span>PORTFOLIO_SYS <b>/ V.2026</b><i className="barcode" /></span>
          </div>
          <div className="hero__center" key={lang}>
            <div className="hero__copy">
              <div className="eyebrow"><i />{t.portfolio}</div>
              <Suspense fallback={
                <div className="sculpture"><h1><span>{t.hello}</span><strong>{t.name}</strong></h1></div>
              }>
                <Sculpture lines={[t.hello, t.name]} light={light} />
              </Suspense>
              <p className="hero__role"><span>⌁</span>{t.role}</p>
              <a className="cta" href="#profile"><span>{t.about} <b>// 01</b></span><i>↓</i></a>
            </div>
            <Specimen />
          </div>
          <div className="hero__bottom">
            <a href="#profile"><span>↓</span> {t.scroll}</a>
            <div className="hero__scale" aria-hidden="true" />
            <span id="coordinates">X: 0000 / Y: 0000</span>
          </div>
          <i className="corner corner--tl" /><i className="corner corner--tr" />
          <i className="corner corner--bl" /><i className="corner corner--br" />
        </div>
      </section>

      <div className="content">
        <section id="profile">
          <SectionHead n={1} kanji="人" />
          <div className="profile">
            <figure className="portrait">
              <div className="portrait__image">
                <Plate file="okami.jpg" kind={-1} alt="OkamiCoder" />
                <span>+</span>
              </div>
              <figcaption>ID: OKAMICODER // {t.age}: 16 // {t.location} [UTC+3]</figcaption>
            </figure>
            <div className="profile__copy">
              <h3><Decode text="OkamiCoder" /></h3>
              <p>{t.bio}</p>
              <div className="socials">
                {socials.map((s, i) => (
                  <a href={urls[i]} key={s}>
                    <SocialIcon n={i} /><Decode text={s} /><b aria-hidden="true">↗</b>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="architecture">
          <SectionHead n={2} kanji="道" />
          <div className="banner" ref={banner}>
            <Plate file="banner" kind={3} alt={t.banner} onDimensions={(width, height) => setBannerSize(width + " × " + height)} />
            <span>FIG. 002 // {t.banner}</span>
            <b>+ {bannerSize}</b>
          </div>
          <div className="pillars">
            {t.pillars.map((p, i) => (
              <article key={i}>
                <small>0{i + 1} / {t.pillarNames[i]}</small>
                <b>{['網', '端', '速'][i]}</b>
                <p>{p}</p>
              </article>
            ))}
          </div>
          <h3 className="manifest">{t.stack} <span>//</span></h3>
          <div className="matrix">
            {stacks.map((row, i) => (
              <div key={i}>
                <h4>{t.groups[i]}</h4>
                {row.map(s => <span key={s}>{s}</span>)}
              </div>
            ))}
          </div>
        </section>

        <section id="projects">
          <SectionHead n={3} kanji="創" />
          <div className="projects">
            {names.map((s, i) => (
              <a className="project" key={s} href={'https://github.com/OkamiCoder/' + s}>
                <div className="project__image">
                  <Plate file={'project-' + ['notes', 'githubgraph', 'colorextract'][i]} kind={i} alt={s} />
                </div>
                <div className="project__body">
                  <small>PRJ // 0{i + 1}</small>
                  <h3><Decode text={s} /><span aria-hidden="true">↗</span></h3>
                  <p>{t.descriptions[i]}</p>
                  <small>{tags[i]}</small>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>

    <footer>
      <div><Brand /><p>{t.tagline}</p></div>
      <nav className="footer-nav" aria-label={t.nav + ' / ' + t.social}>
        {ids.map((id, i) => <a href={'#' + id} key={id}>{t.sections[i]}</a>)}
        {socials.map((s, i) => <a href={urls[i]} key={s}>{s} ↗</a>)}
      </nav>
      <div><a className="back" href="#hero">{t.top} ↑</a><p>© 2026 OkamiCoder. {t.rights}</p></div>
    </footer>
    <Atmosphere light={light} />
  </>;
}
