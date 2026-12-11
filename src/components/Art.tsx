import { useId, useState } from 'react';
import { useLanguage } from '../i18n';
function Preview({
  kind,
  alt
}: {
  kind: number;
  alt: string;
}) {
  const id = useId().replace(/:/g, '');
  const color = '#d4d4d4';
  return <svg className="preview" viewBox="0 0 640 360" role="img" aria-label={alt} preserveAspectRatio="xMidYMid slice">
    <defs><pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#fafafa" opacity=".26" /></pattern></defs>
    <rect width="640" height="360" fill="#101010" /><rect width="640" height="360" fill={'url(#' + id + ')'} />
    {kind === 3 ? Array.from({
      length: 48
    }, (_, r) => <path key={r} fill="#101010" stroke="#999" strokeWidth=".7" d={'M-5 365 ' + Array.from({
      length: 100
    }, (_, i) => 'L' + (i * 6.6 - 5) + ' ' + (128 + r * 4.4 - 52 * Math.sin(i * .067 + r * .05) - 42 * Math.sin(i * .105 - r * .08))).join(' ') + ' L650 365Z'} />) : <g transform="translate(78 54)" fill={color} fontFamily="monospace">
      <rect width="484" height="250" fill="#161616" stroke="#777" /><path d="M0 30h484" stroke="#555" />
      <text x="14" y="20" fontSize="11">{['~/workspace/notes', '~/activity/graph', '~/bin/colorextract'][kind]}</text><text x="437" y="20" fontSize="12">− ×</text>
      {kind === 0 ? <><rect x="16" y="49" width="110" height="181" fill="#222" />{['FILES', '▸ workspace', '  / inbox', '  / notes.md', '  / tasks'].map((s, i) => <text key={s} x="26" y={70 + i * 28} fontSize="11">{s}</text>)}<text x="150" y="91" fontSize="27">Daily notes</text>{[186, 137, 201, 105].map((w, i) => <g key={w}><rect x="152" y={115 + 24 * i} width="9" height="9" fill="none" stroke="#aaa" /><rect x="175" y={118 + 24 * i} width={w} height="3" fill="#888" /></g>)}</> : kind === 1 ? <><text x="24" y="73" fontSize="20">Activity / 14d</text>{[0, 1, 2, 3].map(i => <path key={i} d={'M28 ' + (106 + i * 34) + 'h430'} stroke="#383838" />)}<path d="M28 194C67 201 70 144 102 153S144 214 181 180S223 97 258 134S310 186 343 133S400 152 453 86" fill="none" stroke="#fafafa" strokeWidth="4" /></> : <>{['$ colorextract --hex FAFAFA', '', '  HEX   #FAFAFA', '  RGB   250 250 250', '', '  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓', '', '$ ▌'].map((s, i) => <text key={i} x="27" y={65 + i * 21} fontSize="15">{s}</text>)}</>}
    </g>}
    <text x="610" y="344" textAnchor="end" fontSize="9" fontFamily="monospace" fill="#aaa">640 × 360</text>
    <g stroke="#aaa">{[[14, 14], [626, 14], [14, 346], [626, 346]].map(([x, y]) => <path key={x + '-' + y} d={`M${x - 4} ${y}h8m-4 -4v8`} />)}</g>
  </svg>;
}
export function Plate({
  file,
  kind,
  alt,
  onDimensions
}: {
  file: string;
  kind: number;
  alt: string;
  onDimensions?: (width: number, height: number) => void;
}) {
  const [failed, setFailed] = useState(false);
  return failed ? kind === -1 ? <img className="avatar-art" src={`${import.meta.env.BASE_URL}assets/wolf.svg`} alt={alt} /> : <Preview kind={kind} alt={alt} /> : <img src={import.meta.env.BASE_URL + 'assets/' + (file.includes('.') ? file : file + '.png')} alt={alt} loading="lazy" decoding="async" onLoad={({currentTarget}) => onDimensions?.(currentTarget.naturalWidth, currentTarget.naturalHeight)} onError={() => setFailed(true)} />;
}
export function Specimen() {
  const {
    t
  } = useLanguage();
  return <figure className="specimen">
    <div className="specimen__label"><b>FIG. 001</b><span>/</span>{t.object}</div>
    <div className="specimen__drawing">
      <svg className="scope" viewBox="0 0 420 380" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth=".7"><circle cx="210" cy="190" r="140" strokeDasharray="2 6" /><path d="M12 190h396M210 12v356" strokeDasharray="3 7" /><path d="M30 67v-12h12m336 0h12v12M30 311v12h12m336 0h12v-12" /><path d="M12 178v24m396-24v24" /></g></svg>
      <img className="specimen__figure" src={`${import.meta.env.BASE_URL}assets/girl.svg`} alt={t.object + ' — 少女'} />
      <span className="specimen__kanji" aria-hidden="true">少女</span>
    </div>
    <figcaption><i />ANIMA_001 <span>// {t.mesh}</span></figcaption>
  </figure>;
}
