/**
 * Static Site Generator — Nallıhan MYO OCW
 * Usage: npm run build
 */
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const hljs = require('highlight.js');

const ROOT = path.resolve(__dirname, '..');
const OUT = __dirname;
const pad = n => String(n).padStart(2, '0');

// marked v17: custom renderer for syntax highlighting
const renderer = new marked.Renderer();
renderer.code = function({ text, lang }) {
    const language = (lang && hljs.getLanguage(lang)) ? lang : null;
    const highlighted = language
        ? hljs.highlight(text, { language }).value
        : hljs.highlightAuto(text).value;
    return `<pre><code class="hljs language-${language || 'text'}">${highlighted}</code></pre>`;
};
marked.use({ renderer });

// ─── Data ──────────────────────────────────────────────────
const semesters = [{ num: 1, label: '1. Dönem' }, { num: 2, label: '2. Dönem' }, { num: 3, label: '3. Dönem' }];

const courses = [
    { code: 'NBP119', name: 'Web Tasarım Temelleri', semester: 1, semesterLabel: '1. Dönem', credits: '2T+2U, 4 AKTS',
      description: 'HTML ve CSS ile web sayfası oluşturma, temel etiketler, formlar, kutu modeli ve mini blog projesi.',
      weeks: [
        { num: 1, title: "HTML'ye giriş, VS Code, ilk HTML sayfası" }, { num: 2, title: 'Elementler, nitelikler, başlıklar, paragraflar' },
        { num: 3, title: 'Metin biçimlendirme, semantik etiketler' }, { num: 4, title: 'Bağlantılar, görseller, dosya yolları' },
        { num: 5, title: 'Listeler, tablolar' }, { num: 6, title: 'Formlar: input, label, select, textarea' },
        { num: 7, title: 'Bloklar, sınıflar, id, semantik sayfa iskeleti' }, { num: 8, title: 'ARA SINAV', exam: true },
        { num: 9, title: 'CSS giriş: söz dizimi, seçiciler, renkler' }, { num: 10, title: 'Kutu modeli: margin, padding, border' },
        { num: 11, title: 'Metin/font stilleri, bağlantı stillendirme' }, { num: 12, title: 'iframe, multimedya, erişilebilirlik' },
        { num: 13, title: 'Mini proje: blog HTML+CSS yapısı' }, { num: 14, title: 'Mini proje: tamamlama, sunum' }
    ]},
    { code: 'NBP124', name: 'Veri Tabanı Yönetim Sistemleri', semester: 2, semesterLabel: '2. Dönem', credits: '2T+0U, 3 AKTS',
      description: 'İlişkisel veri tabanı temelleri, SQL sorgulama, JOIN işlemleri, aggregate fonksiyonlar.',
      weeks: [
        { num: 1, title: 'Veri tabanına giriş, dosya sistemi vs VTYS' }, { num: 2, title: 'Temel kavramlar: tablo, alan, kayıt, anahtar' },
        { num: 3, title: 'Varlık-Bağıntı (ER) diyagramı' }, { num: 4, title: 'CREATE DATABASE, CREATE TABLE, kısıtlamalar' },
        { num: 5, title: 'DML: INSERT, UPDATE, DELETE' }, { num: 6, title: 'Temel sorgulama: SELECT, WHERE, ORDER BY' },
        { num: 7, title: 'SELECT: LIKE, IN, NOT IN, BETWEEN' }, { num: 8, title: 'ARA SINAV', exam: true },
        { num: 9, title: 'SELECT: DISTINCT, TOP/LIMIT, AS' }, { num: 10, title: 'JOIN I: INNER JOIN' },
        { num: 11, title: 'JOIN II: LEFT/RIGHT JOIN' }, { num: 12, title: 'Aggregate: COUNT, SUM, AVG' },
        { num: 13, title: 'GROUP BY ve HAVING' }, { num: 14, title: 'Genel tekrar ve kapsamlı uygulama' }
    ]},
    { code: 'NBP134', name: 'Web Arayüz Tasarımı ve Programlama', semester: 2, semesterLabel: '2. Dönem', credits: '2T+2U, 4 AKTS',
      description: 'Flexbox, Grid, responsive tasarım, animasyonlar, JavaScript giriş, DOM ve olay yönetimi.',
      weeks: [
        { num: 1, title: 'Gelişmiş CSS seçiciler, CSS değişkenleri' }, { num: 2, title: 'Flexbox: yön, hizalama, sarmalama' },
        { num: 3, title: 'CSS Grid: template, gap, area' }, { num: 4, title: 'Responsive tasarım: media queries, mobile-first' },
        { num: 5, title: 'Geçişler, animasyonlar, transform' }, { num: 6, title: 'Bileşen tasarımı: navbar, card, hero' },
        { num: 7, title: 'ARA SINAV', exam: true }, { num: 8, title: 'JavaScript giriş: değişkenler, veri tipleri' },
        { num: 9, title: 'Koşullar, döngüler, fonksiyonlar' }, { num: 10, title: 'DOM: querySelector, createElement, removeChild' },
        { num: 11, title: 'Olay yönetimi: addEventListener, click, submit' }, { num: 12, title: 'Form doğrulama, Bootstrap/Tailwind giriş' },
        { num: 13, title: 'Mini proje: responsive blog tasarım + kodlama' }, { num: 14, title: 'Mini proje: tamamlama, test, sunum' }
    ]},
    { code: 'NMS239', name: 'Veri Tabanı Uygulamaları', semester: 3, semesterLabel: '3. Dönem', credits: '2T+2U, 4 AKTS',
      description: 'Normalizasyon, stored procedure, trigger, PHP PDO, transaction ve web-DB entegrasyonu.',
      weeks: [
        { num: 1, title: 'Tekrar: temel VT kavramları, CRUD' }, { num: 2, title: 'Normalizasyon: 1NF, 2NF, 3NF' },
        { num: 3, title: 'Stored procedure, indeksler' }, { num: 4, title: 'Triggers, cursors' },
        { num: 5, title: 'VT güvenliği: GRANT, REVOKE, SQL Injection' }, { num: 6, title: 'Bağlantılı katman: PHP PDO ile DB bağlantısı' },
        { num: 7, title: 'Bağlantısız katman, transaction, ACID' }, { num: 8, title: 'ARA SINAV', exam: true },
        { num: 9, title: 'Gelişmiş VT nesneleri: VIEW, CTE' }, { num: 10, title: 'İstemci taraf: Windows Form + DB' },
        { num: 11, title: 'Hata yönetimi, parameterized query' }, { num: 12, title: "Web'de VT: PHP+MySQL (PDO ile CRUD)" },
        { num: 13, title: 'XML, JSON işleme' }, { num: 14, title: 'Proje: blog backend entegrasyonu' }
    ]},
    { code: 'NMS247', name: 'İstemci Tabanlı Web Programlama', semester: 3, semesterLabel: '3. Dönem', credits: '2T+2U, 5 AKTS',
      description: 'JavaScript ileri konular, DOM, Fetch API, localStorage, ES6+ ve API entegrasyonlu proje.',
      weeks: [
        { num: 1, title: 'JS tekrar: veri tipleri, operatörler, koşullar, döngüler' }, { num: 2, title: 'Fonksiyonlar, scope, arrow functions, diziler' },
        { num: 3, title: 'DOM manipülasyonu: createElement, classList' }, { num: 4, title: 'Olay yönetimi: event object, bubbling, delegation' },
        { num: 5, title: 'Form doğrulama: regex, gerçek zamanlı kontrol' }, { num: 6, title: 'Fetch API: GET/POST, JSON parse/stringify' },
        { num: 7, title: 'ARA SINAV', exam: true }, { num: 8, title: 'localStorage, sessionStorage, JSON' },
        { num: 9, title: 'Dinamik arayüz: tab panel, modal, accordion' }, { num: 10, title: "API projesi: harici API'den veri çekme, arama" },
        { num: 11, title: 'API projesi: sayfalama, detay, favoriler' }, { num: 12, title: 'ES6+: template literals, destructuring, map/filter/reduce' },
        { num: 13, title: 'Final projesi: API entegrasyonlu blog kodlama' }, { num: 14, title: 'Final projesi: tamamlama, code review, sunum' }
    ]},
    { code: 'NMS269', name: 'Sunucu Tarafı Web Programlama', semester: 3, semesterLabel: '3. Dönem', credits: '2T+2U, 5 AKTS',
      description: 'PHP temelleri, form işleme, oturum yönetimi, MySQL+PDO, güvenlik, MVC ve blog backend projesi.',
      weeks: [
        { num: 1, title: "PHP'ye giriş: söz dizimi, değişkenler, veri tipleri" }, { num: 2, title: 'Koşullar, döngüler, fonksiyonlar' },
        { num: 3, title: 'Diziler, string işlemleri, tarih/saat' }, { num: 4, title: 'Form işleme: GET/POST, süper globaller' },
        { num: 5, title: 'Dosya işlemleri, include/require' }, { num: 6, title: 'Oturum yönetimi: session, cookie' },
        { num: 7, title: 'ARA SINAV', exam: true }, { num: 8, title: 'MySQL + PHP (PDO): bağlantı, SELECT' },
        { num: 9, title: 'CRUD işlemleri: INSERT, UPDATE, DELETE' }, { num: 10, title: 'Güvenlik: SQL Injection, XSS, CSRF önleme' },
        { num: 11, title: 'Dosya yükleme, görsel işleme' }, { num: 12, title: 'MVC temelleri, proje yapılandırma' },
        { num: 13, title: 'Final projesi: blog backend kodlama' }, { num: 14, title: 'Final projesi: tamamlama, deploy, sunum' }
    ]}
];

// ─── Icons (inline SVG) ────────────────────────────────────
const svg = (d, cls = 'w-4 h-4') => `<svg class="${cls}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">${d}</svg>`;
const I = {
    logo:  '<svg class="w-6 h-6 text-brand-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 19.5v-15A2.5 2.5 0 016.5 2H20v20H6.5a2.5 2.5 0 010-5H20" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 7h6M8 11h4" stroke-linecap="round"/></svg>',
    sun:   svg('<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'),
    moon:  svg('<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>'),
    print: svg('<path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
    chev:  svg('<path d="M9 5l7 7-7 7"/>', 'w-3 h-3 text-slate-400'),
    copy:  svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>'),
    search:svg('<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>'),
    menu:  svg('<path d="M4 6h16M4 12h16M4 18h16"/>', 'w-5 h-5'),
};

// ─── Post-process HTML ─────────────────────────────────────
function postProcess(html) {
    // Code blocks: wrap with header (lang label + copy btn)
    const codeWrap = (lang) => `<div class="code-block"><div class="code-header"><span class="code-lang">${lang}</span><button type="button" class="copy-btn" onclick="copyCode(this)" title="Kopyala">${I.copy} Kopyala</button></div>`;
    html = html.replace(/<pre><code class="hljs language-(\w+)">/g, (_, lang) => codeWrap(lang) + `<pre><code class="hljs language-${lang}">`);
    html = html.replace(/<pre><code class="hljs">/g, codeWrap('kod') + '<pre><code class="hljs">');
    // Close only the ones we opened (count matched opens)
    let openCount = (html.match(/<div class="code-block">/g) || []).length;
    let closeCount = 0;
    html = html.replace(/<\/code><\/pre>/g, (match) => {
        if (closeCount < openCount) { closeCount++; return match + '</div>'; }
        return match;
    });

    // Answer choices: detect consecutive a) b) c)... lines in a single <p>
    html = html.replace(/<p>((?:[a-e]\)[\s\S]*?))<\/p>/g, (match, inner) => {
        const lines = inner.split(/<br\s*\/?>|\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length >= 2 && lines.every(l => /^[a-e]\)/.test(l))) {
            return '<div class="choice-list">' + lines.map(l => `<div class="choice-item">${l}</div>`).join('') + '</div>';
        }
        return match;
    });

    // Answers: hide behind toggle button
    html = html.replace(/<p><strong>Cevap:<\/strong>(.*?)<\/p>/g, (_, ans) =>
        `<div class="answer-block"><button type="button" class="answer-btn" onclick="this.parentElement.classList.toggle('open')">Cevap</button><div class="answer-content"><p><strong>Cevap:</strong>${ans}</p></div></div>`
    );

    return html;
}

// ─── Sidebar ───────────────────────────────────────────────
function sidebar(depth, activeCode, activeWeek) {
    const home = depth === 0 ? 'index.html' : '../index.html';
    const href = (code) => depth === 0 ? `${code}/index.html` : `../${code}/index.html`;

    let h = `<aside class="sidebar print:hidden" id="sidebar" role="navigation" aria-label="Ders navigasyonu">
    <div class="sidebar-inner">
        <a href="${home}" class="sidebar-home${!activeCode ? ' active' : ''}">${I.logo} <span>Tüm Dersler</span></a>`;

    for (const sem of semesters) {
        h += `<div class="sidebar-semester">${sem.label}</div>`;
        for (const c of courses.filter(x => x.semester === sem.num)) {
            const active = c.code === activeCode;
            h += `<a href="${href(c.code)}" class="sidebar-course${active ? ' active' : ''}">${c.code} <span class="sidebar-cname">${c.name}</span></a>`;
            if (active) {
                h += '<div class="sidebar-weeks">';
                for (const w of c.weeks) {
                    const wp = pad(w.num);
                    const wHref = depth === 0 ? `${c.code}/W${wp}.html` : `W${wp}.html`;
                    const cls = [w.num === activeWeek && 'active', w.exam && 'exam'].filter(Boolean).join(' ');
                    h += `<a href="${wHref}" class="sidebar-week ${cls}" onclick="closeSidebar()">W${wp} <span>${w.title}</span></a>`;
                }
                h += '</div>';
            }
        }
    }
    h += '</div></aside>';
    return h;
}

// ─── Inline JS ─────────────────────────────────────────────
const JS_HEAD = `<script>(function(){var t=localStorage.getItem('ocw-theme');if(t==='dark')document.documentElement.classList.replace('light','dark')})()</script>`;

const JS_BODY = `<script>
// Theme
function toggleTheme(){var d=document.documentElement.classList.toggle('dark');document.documentElement.classList.toggle('light',!d);localStorage.setItem('ocw-theme',d?'dark':'light');document.getElementById('icon-sun').classList.toggle('hidden',!d);document.getElementById('icon-moon').classList.toggle('hidden',d)}
(function(){var d=document.documentElement.classList.contains('dark');document.getElementById('icon-sun').classList.toggle('hidden',!d);document.getElementById('icon-moon').classList.toggle('hidden',d)})();

// Zoom — CSS zoom property, 80%-200%, step 20%
var _z=parseInt(localStorage.getItem('ocw-zoom')||'100',10);
function applyZoom(){var m=document.getElementById('content-area');if(!m)return;m.style.zoom=(_z/100);var l=document.getElementById('zoom-level');if(l)l.textContent=_z+'%'}
function zoomIn(){_z=Math.min(200,_z+20);localStorage.setItem('ocw-zoom',String(_z));applyZoom()}
function zoomOut(){_z=Math.max(80,_z-20);localStorage.setItem('ocw-zoom',String(_z));applyZoom()}
function zoomReset(){_z=100;localStorage.setItem('ocw-zoom','100');applyZoom()}
applyZoom();

// Copy code
function copyCode(btn){try{var c=btn.closest('.code-block').querySelector('code');navigator.clipboard.writeText(c.textContent).then(function(){btn.textContent='Kopyalandi';setTimeout(function(){btn.innerHTML='${I.copy.replace(/'/g,"\\'")} Kopyala'},1200)})}catch(e){}}

// Sidebar toggle
function toggleSidebar(){document.getElementById('sidebar').classList.toggle('open');document.getElementById('sidebar-overlay').classList.toggle('hidden')}
function closeSidebar(){document.getElementById('sidebar').classList.remove('open');document.getElementById('sidebar-overlay').classList.add('hidden')}

// Search
var _si=null;
function loadSearchIndex(cb){
    if(_si)return cb(_si);
    var depth=document.querySelector('meta[name="depth"]');
    var prefix=(depth&&depth.content==='1')?'../':'';
    var s=document.createElement('script');
    s.src=prefix+'search-index.js';
    s.onload=function(){_si=window.SEARCH_INDEX;cb(_si)};
    document.head.appendChild(s);
}
function doSearch(q){
    var box=document.getElementById('search-results');
    if(!q||q.length<2){box.classList.add('hidden');return}
    loadSearchIndex(function(idx){
        var terms=q.toLowerCase().split(/\\s+/);
        var hits=idx.filter(function(item){
            var hay=(item.code+' '+item.week+' '+item.title+' '+item.text).toLowerCase();
            return terms.every(function(t){return hay.indexOf(t)!==-1});
        }).slice(0,12);
        if(!hits.length){box.innerHTML='<div class=\"search-empty\">Sonuç bulunamadı</div>';box.classList.remove('hidden');return}
        box.innerHTML=hits.map(function(h){
            return '<a href=\"'+h.url+'\" class=\"search-hit\" onclick=\"closeSearch()\"><span class=\"search-hit-badge\">'+h.code+' W'+h.week+'</span><span class=\"search-hit-title\">'+h.title+'</span><span class=\"search-hit-text\">'+h.text.substring(0,100)+'...</span></a>'
        }).join('');
        box.classList.remove('hidden');
    });
}
function closeSearch(){document.getElementById('search-results').classList.add('hidden');document.getElementById('search-input').value=''}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSearch();if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();document.getElementById('search-input').focus()}});
<\/script>`;

// ─── HTML Shell ────────────────────────────────────────────
function shell(title, content, opts = {}) {
    const { depth = 0, activeCode = '', activeWeek = null } = opts;
    const css = depth === 0 ? 'style.css' : '../style.css';
    const home = depth === 0 ? 'index.html' : '../index.html';

    return `<!DOCTYPE html>
<html lang="tr" class="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="depth" content="${depth}">
<title>${title} — Nallıhan MYO OCW</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${css}">
${JS_HEAD}
</head>
<body class="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans antialiased">

<header class="header print:hidden">
    <button type="button" class="hamburger lg:hidden" onclick="toggleSidebar()" aria-label="Menü aç/kapat">${I.menu}</button>
    <a href="${home}" class="header-brand">${I.logo} <span>Nallıhan MYO <small>OCW</small></span></a>

    <div class="search-wrap">
        <div class="search-box">
            ${I.search}
            <input type="text" id="search-input" class="search-input" placeholder="Ders notlarında ara... (Ctrl+K)" autocomplete="off" oninput="doSearch(this.value)">
        </div>
        <div id="search-results" class="search-results hidden"></div>
    </div>

    <div class="header-tools">
        <button type="button" onclick="toggleTheme()" aria-label="Tema değiştir">
            <span id="icon-sun" class="hidden">${I.sun}</span><span id="icon-moon">${I.moon}</span>
        </button>
        <div class="zoom-group">
            <button type="button" onclick="zoomOut()" aria-label="Küçült" class="font-mono font-bold">&minus;</button>
            <span id="zoom-level" class="zoom-label" onclick="zoomReset()" title="Sıfırla">100%</span>
            <button type="button" onclick="zoomIn()" aria-label="Büyüt" class="font-mono font-bold">+</button>
        </div>
        <button type="button" onclick="window.print()" aria-label="Yazdır">${I.print}</button>
    </div>
</header>

<div id="sidebar-overlay" class="sidebar-overlay hidden" onclick="closeSidebar()"></div>
${sidebar(depth, activeCode, activeWeek)}

<main class="main-content" id="content-area">
${content}
</main>

${JS_BODY}
</body>
</html>`;
}

// ─── Breadcrumb helper ─────────────────────────────────────
const bc = (...parts) => `<nav class="breadcrumb" aria-label="Breadcrumb">${parts.join(` ${I.chev} `)}</nav>`;
const bcLink = (href, text) => `<a href="${href}">${text}</a>`;
const bcText = (text) => `<span>${text}</span>`;

// ─── Pages ─────────────────────────────────────────────────
function homePage() {
    let body = `<div class="content-wrap">
    <div class="pt-6 pb-4">
        <h1 class="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Açık Ders Malzemeleri</h1>
        <p class="text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">Nallıhan MYO Bilgisayar Programcılığı — 6 ders, 14 hafta, entegre müfredat.</p>
    </div>`;

    for (const sem of semesters) {
        body += `<section class="mb-8">
        <h2 class="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-600 mb-3">${sem.label}</h2>
        <div class="grid gap-3">
            ${courses.filter(c => c.semester === sem.num).map(c => `
            <a href="${c.code}/index.html" class="card-course">
                <span class="badge">${c.code}</span>
                <div class="min-w-0">
                    <h3 class="text-sm md:text-base font-semibold text-slate-800 dark:text-slate-100">${c.name}</h3>
                    <p class="text-xs text-slate-400 mt-0.5">${c.credits}</p>
                    <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">${c.description}</p>
                </div>
            </a>`).join('')}
        </div></section>`;
    }
    body += '</div>';
    return shell('Ana Sayfa', body, { depth: 0 });
}

function coursePage(course) {
    const weeks = course.weeks.map(w => {
        const p = pad(w.num);
        const exam = w.exam ? ' border-l-2 border-l-amber-400' : '';
        return `<a href="W${p}.html" class="card-week${exam}">
                <span class="badge-sm">W${p}</span>
                <span class="text-sm text-slate-700 dark:text-slate-200">${w.title}</span>
            </a>`;
    }).join('');

    return shell(`${course.code} — ${course.name}`, `<div class="content-wrap">
    ${bc(bcLink('../index.html', 'Ana Sayfa'), bcText(course.code))}
    <div class="pt-2 pb-4">
        <p class="badge mb-2">${course.code}</p>
        <h1 class="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">${course.name}</h1>
        <p class="text-sm text-slate-400 mt-1">${course.semesterLabel} / ${course.credits}</p>
    </div>
    <div class="grid gap-2">${weeks}</div>
</div>`, { depth: 1, activeCode: course.code });
}

function weekPage(course, week, md) {
    const p = pad(week.num);
    const content = md ? postProcess(marked.parse(md)) : '<div class="text-center py-16"><p class="text-slate-400">Bu haftanın ders notu henüz oluşturulmamış.</p></div>';
    const prev = course.weeks.find(w => w.num === week.num - 1);
    const next = course.weeks.find(w => w.num === week.num + 1);

    let nav = '<div class="week-nav">';
    nav += prev ? `<a href="W${pad(prev.num)}.html" class="week-nav-link">&larr; W${pad(prev.num)}: ${prev.title}</a>` : '<span></span>';
    nav += next ? `<a href="W${pad(next.num)}.html" class="week-nav-link">W${pad(next.num)}: ${next.title} &rarr;</a>` : '';
    nav += '</div>';

    return shell(`${course.code} W${p}`, `
    ${bc(bcLink('../index.html', 'Ana Sayfa'), bcLink('index.html', course.code), bcText(`W${p}`))}
    <article class="article-content">${content}</article>
    ${nav}`, { depth: 1, activeCode: course.code, activeWeek: week.num });
}

// ─── Build ─────────────────────────────────────────────────
console.log('Building...');
fs.writeFileSync(path.join(OUT, 'index.html'), homePage(), 'utf-8');
let total = 0;
for (const c of courses) {
    const dir = path.join(OUT, c.code);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), coursePage(c), 'utf-8');
    for (const w of c.weeks) {
        const p = pad(w.num);
        const f = path.join(ROOT, c.code, `${c.code}-W${p}.md`);
        const md = fs.existsSync(f) ? fs.readFileSync(f, 'utf-8') : null;
        if (md) total++;
        fs.writeFileSync(path.join(dir, `W${p}.html`), weekPage(c, w, md), 'utf-8');
    }
    console.log(`  ${c.code}/`);
}
// Build search index
const searchIndex = [];
for (const c of courses) {
    for (const w of c.weeks) {
        const p = pad(w.num);
        const f = path.join(ROOT, c.code, `${c.code}-W${p}.md`);
        if (fs.existsSync(f)) {
            const raw = fs.readFileSync(f, 'utf-8');
            // Strip markdown syntax for plain text
            const text = raw.replace(/^#{1,4}\s+/gm, '').replace(/\*\*/g, '').replace(/`[^`]*`/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[|>-]{2,}/g, ' ').replace(/\s+/g, ' ').trim();
            searchIndex.push({ code: c.code, week: p, title: w.title, text: text.substring(0, 500), url: `${c.code}/W${p}.html` });
        }
    }
}
fs.writeFileSync(path.join(OUT, 'search-index.js'), `var SEARCH_INDEX=${JSON.stringify(searchIndex)};`, 'utf-8');
console.log(`\n  96 HTML, ${total} md rendered, search index (${searchIndex.length} entries).\n`);
