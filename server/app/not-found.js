/* 404: Next сам отдаёт код 404 и noindex */
export const metadata = { title: 'Page not found | Feiluna' };
const T = [['', 'en', 'Page not found', 'Home', 'Universities', 'Scholarships'], ['/ru', 'ru', 'Страница не найдена', 'На главную', 'Вузы', 'Гранты'], ['/kk', 'kk', 'Бет табылмады', 'Басты бет', 'ЖОО', 'Гранттар']];
const pick = "try{var S=JSON.parse(localStorage.getItem('china-uni-v1')||'{}'),l=(/^\\/(ru|kk)(\\/|$)/.exec(location.pathname)||[])[1]||S.lang||'en',d=document.documentElement;d.lang=l;d.dataset.theme=S.theme==='dark'?'dark':'light';d.dataset.l=l}catch(e){}";
export default function NotFound() {
  return <>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..600&display=swap" />
    <link rel="stylesheet" href="/css/pages.css" />
    <script dangerouslySetInnerHTML={{ __html: pick }} />
    <main className="nf"><img src="/img/icon.svg" alt="" width="96" height="96" />
      {T.map(x => <div key={x[1]} data-l={x[1]} lang={x[1]}><h1>{x[2]}</h1><p><a className="btn big" href={x[0] || '/'}>{x[3]}</a></p><p><a href={x[0] + '/universities'}>{x[4]}</a><a href={x[0] + '/scholarships'}>{x[5]}</a></p></div>)}
    </main>
  </>;
}
