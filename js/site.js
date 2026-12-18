// Plutão Pet Shop: abertura da marca, casinha que vira janela, prateleiras, álbum e pedido pelo WhatsApp
import Lenis from '../vendor/lenis.mjs';
import { logo, svg, cachorro, gato } from './marca.js';
import { FOTOS } from './fotos.js';

const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const toque = matchMedia('(pointer: coarse)').matches;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ZAP = 'https://wa.me/5562981668102?text=';
const CAO = svg(cachorro, '55 360 620 410'), GATO = svg(gato, '495 440 365 335');
const { interpolate: lerp, clamp } = gsap.utils;
const trecho = (a, b, v) => clamp(0, 1, (v - a) / (b - a));
const entraForte = gsap.parseEase('power2.in'), saiForte = gsap.parseEase('power3.out');

/* ---------- Rolagem ---------- */
let lenis = null;
if (!calmo) {
  lenis = new Lenis({ lerp: .1, autoRaf: false });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), alvo = a && $(a.getAttribute('href'));
  if (!alvo || a.classList.contains('pular')) return;
  e.preventDefault();
  if (a.dataset.quero) marcarItem(a.dataset.quero);
  if (lenis) lenis.scrollTo(a.hash === '#inicio' ? 0 : alvo, { duration: 1.4 }); else alvo.scrollIntoView();
  alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true });
  history.replaceState(null, '', a.hash);
});
const topo = $('#topo'), zapFixo = $('[data-zap-fixo]');
let antes = 0, noPedido = false;
const mostraZap = () => zapFixo.classList.toggle('ve', scrollY > innerHeight * 1.6 && !noPedido);
new IntersectionObserver(([e]) => { noPedido = e.isIntersecting; mostraZap(); }, { rootMargin: '-30% 0px -20% 0px' }).observe($('#pedido'));
addEventListener('scroll', () => {
  const y = scrollY;
  topo.classList.toggle('rolou', y > innerHeight * 1.4);
  if (y < 300 || y < antes - 2) topo.classList.remove('some');
  else if (y > antes + 2) topo.classList.add('some');
  mostraZap();
  antes = y;
}, { passive: true });

/* ---------- Início: a casinha do logo é a janela ---------- */
const palco = $('.inicio__palco'), janela = $('[data-janela]'), capa = $('img', janela), vao = $('[data-vao]');
const cao = $('[data-cao]'), gat = $('[data-gato]'), casaEl = $('[data-casa]'), texto = $('[data-texto]'), dentro = $('[data-dentro]');
cao.innerHTML = CAO; gat.innerHTML = GATO;
casaEl.innerHTML = '<svg aria-hidden="true"><path fill="none" stroke="#231511" stroke-linejoin="round"/></svg>';
const contorno = $('path', casaEl);
// Contorno da casinha com origem no centro: beiral largo e corpo reto.
const CASA = [[0, -1], [1.08, -.42], [1.04, -.3], [.8, -.3], [.8, 1], [-.8, 1], [-.8, -.3], [-1.04, -.3], [-1.08, -.42]];
const est = { p: 0, entra: calmo ? 1 : 0, mx: 0, my: 0 };
let M;
function medir() {
  const b = palco.getBoundingClientRect(), v = vao.getBoundingClientRect(), r = v.height / 2, W = b.width, H = b.height;
  // fim: escala em que o corpo da casa já cobre a tela inteira
  cao.style.width = `${r * 1.2}px`; gat.style.width = `${r * .84}px`;
  // a foto é maior que a tela: guarda a medida real para enquadrar sem sobrar borda
  M = { W, H, r, fw: capa.offsetWidth, fh: capa.offsetHeight, cx: v.left - b.left + v.width / 2, cy: v.top - b.top + r, fim: Math.max(W / 1.6, H / .6) / r * 1.06 };
}
// Deslocamento mais próximo do desejado que ainda mantém a foto cobrindo o trecho visível da janela.
function encaixe(quer, tela, foto, ini, fim) {
  const max = Math.max(0, ini) + (foto - tela) / 2, min = Math.min(tela, fim) - (foto + tela) / 2;
  return min > max ? (min + max) / 2 : clamp(min, max, quer);
}
function desenhar() {
  const { W, H, r, fw, fh, cx, cy, fim } = M, { p, entra } = est;
  const abre = entraForte(trecho(.04, .62, p)), s = entra * Math.pow(fim, abre), m = trecho(0, .6, p), R = r * s;
  const x = lerp(cx, W / 2, m), y = lerp(cy, H / 2, m);
  if (abre >= 1) { janela.style.clipPath = 'none'; casaEl.style.visibility = 'hidden'; } else {
    const pts = CASA.map(([a, b]) => [(x + a * R).toFixed(1), (y + b * R).toFixed(1)]);
    janela.style.clipPath = `polygon(${pts.map(q => `${q[0]}px ${q[1]}px`).join(',')})`;
    casaEl.style.visibility = 'visible';
    contorno.setAttribute('d', 'M' + pts.map(q => q.join(' ')).join('L') + 'Z');
    contorno.setAttribute('stroke-width', clamp(4, 26, r * .035 * Math.sqrt(s)));
  }
  // a foto cresce com a janela até cobrir a tela e depois assenta devagar
  const z0 = Math.max(2.3 * r / fh, 2.3 * r / fw), z = Math.min(1.14 - trecho(.5, 1, p) * .1, z0 * Math.max(1, s));
  const dx = encaixe(x - W / 2, W, fw * z, x - 1.1 * R, x + 1.1 * R), dy = encaixe(y - H / 2, H, fh * z, y - R, y + R);
  capa.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${z.toFixed(4)})`;
  // cachorro e gato espiam nos cantos de baixo, como no logo, e saem de cena
  const sai = entraForte(trecho(.03, .4, p));
  cao.style.transform = `translate(${cx - r * 1.2 - sai * W * .9 + est.mx * 10}px,${cy + r * .36 + (1 - entra) * r + est.my * 6}px) rotate(${-3 + est.mx * 4 - sai * 30}deg)`;
  gat.style.transform = `translate(${cx + r * .3 + sai * W * .9 + est.mx * 16}px,${cy + r * .4 + (1 - entra) * r * 1.3 + est.my * 9}px) rotate(${2 + est.mx * 6 + sai * 34}deg)`;
  cao.style.visibility = gat.style.visibility = entra > .05 && sai < 1 ? 'visible' : 'hidden';
  const t = trecho(.02, .34, p);
  texto.style.transform = `translate3d(0,${(-t * H * .4).toFixed(1)}px,0)`;
  texto.style.opacity = 1 - trecho(.1, .3, p);
  texto.style.visibility = t >= 1 ? 'hidden' : 'visible';
  const d = saiForte(trecho(.56, .82, p));
  dentro.style.opacity = d;
  dentro.style.visibility = d > 0 ? 'visible' : 'hidden';
  dentro.firstElementChild.style.transform = `translateY(${(1 - d) * 120}%)`;
}
medir(); desenhar();
let largura = innerWidth;
addEventListener('resize', () => {
  // no celular, a barra do navegador muda só a altura: não redesenha para não pular
  if (innerWidth === largura && matchMedia('(pointer:coarse)').matches) return;
  largura = innerWidth; medir(); desenhar();
});
if (!calmo) {
  gsap.to(est, { p: 1, ease: 'none', onUpdate: desenhar, scrollTrigger: { trigger: '.inicio', start: 'top top', end: 'bottom bottom', scrub: .5 } });
  if (matchMedia('(hover:hover)').matches) {
    const mx = gsap.quickTo(est, 'mx', { duration: .9, ease: 'power3' }), my = gsap.quickTo(est, 'my', { duration: .9, ease: 'power3', onUpdate: desenhar });
    palco.addEventListener('pointermove', e => { if (est.p < .4) { mx(e.clientX / innerWidth * 2 - 1); my(e.clientY / innerHeight * 2 - 1); } });
  }
  // a orelha mexe de vez em quando, só com o início na tela
  const orelhas = gsap.timeline({ repeat: 1, repeatDelay: 2, delay: 1.5 })
    .to('.bicho .m-orelha-d', { rotation: -9, svgOrigin: '455 447', duration: .16, yoyo: true, repeat: 3, ease: 'sine.inOut' })
    .to('.bicho--gato svg', { rotation: 5, transformOrigin: '50% 90%', duration: .5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, .5);
  ScrollTrigger.create({ trigger: '.inicio', start: 'top top', end: 'bottom top', onToggle: s => (s.isActive ? orelhas.play() : orelhas.pause()) });
}
function entrada() {
  return gsap.timeline()
    .to(est, { entra: 1, duration: 1.5, ease: 'elastic.out(1,.75)', onUpdate: desenhar }, 0)
    .from('.inicio h1 .l > span', { yPercent: 125, duration: 1.1, stagger: .08, ease: 'expo.out' }, .15)
    .from('.inicio [data-entra]', { y: 24, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out' }, .65);
}
function abrir() {
  const caixa = $('#abertura');
  let viu = false;
  try { viu = !!sessionStorage.getItem('plutao_abriu'); sessionStorage.setItem('plutao_abriu', '1'); } catch { /* sem armazenamento */ }
  if (calmo || viu || scrollY > 50) { caixa.remove(); if (!calmo) entrada(); return; }
  const atras = $$('main, .topo, .zap, .rodape, .pular');
  caixa.innerHTML = logo(); lenis.stop(); atras.forEach(x => { x.inert = true; });
  const tl = gsap.timeline({ defaults: { transformOrigin: '50% 100%' } })
    .from('.abertura .m-casa', { scaleY: 0, duration: .75, ease: 'back.out(1.7)' }, .1)
    .from('.abertura .m-cachorro', { x: -260, rotation: -28, opacity: 0, duration: .75, ease: 'back.out(1.5)' }, .45)
    .from('.abertura .m-gato', { x: 240, rotation: 30, opacity: 0, duration: .75, ease: 'back.out(1.5)' }, .6)
    .from('.abertura .m-coracao', { scale: 0, transformOrigin: '50% 50%', duration: .4, ease: 'back.out(3)' }, .95)
    .to('.abertura .m-coracao', { scale: 1.22, transformOrigin: '50% 50%', duration: .16, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 1.4)
    .to('.abertura svg', { scale: .6, yPercent: 30, opacity: 0, transformOrigin: '50% 50%', duration: .4, ease: 'power2.in' }, 2.05)
    .fromTo(caixa, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .7, ease: 'expo.inOut' }, 2.2)
    .add(entrada(), 2.5)
    .add(() => { caixa.remove(); lenis.start(); atras.forEach(x => { x.inert = false; }); }, 2.95);
  caixa.addEventListener('pointerdown', () => tl.timeScale(4), { once: true });
}
document.fonts.ready.then(() => { medir(); desenhar(); ScrollTrigger.refresh(); abrir(); window.__plutao = true; })
  .catch(() => { $('#abertura')?.remove(); $$('[inert]').forEach(x => { x.inert = false; }); lenis?.start(); });

/* ---------- Álbum ---------- */
const album = $('#album'), faixa = $('[data-faixa]');
faixa.innerHTML = FOTOS.map(f => `<figure class="ft ft--${f.t}"><img src="img/${f.n}-1200.webp" srcset="img/${f.n}-600.webp 600w, img/${f.n}-1200.webp 1200w" sizes="(min-width:900px) 45vw, 85vw" width="${f.w}" height="${f.h}" alt="${f.alt}" loading="lazy"></figure>`).join('');
if (calmo) album.classList.add('album--livre');
else {
  faixa.removeAttribute('tabindex');
  const anda = () => Math.max(0, faixa.scrollWidth - document.documentElement.clientWidth);
  const altura = () => { album.style.height = `calc(100svh + ${Math.round(anda() * (innerWidth < 900 ? .9 : 1))}px)`; };
  altura(); ScrollTrigger.addEventListener('refreshInit', altura);
  const fotos = $$('.ft img', faixa), inclina = gsap.quickTo(faixa, 'skewX', { duration: .5, ease: 'power3' });
  gsap.to(faixa, { x: () => -anda(), ease: 'none', scrollTrigger: { trigger: album, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true, onUpdate: s => {
    if (toque) return; // no celular só a faixa anda, para não perder quadros
    inclina(clamp(-4, 4, s.getVelocity() / -500));
    fotos.forEach((f, i) => { f.style.transform = `translateX(${((.5 - s.progress) * (i % 2 ? 10 : -10)).toFixed(2)}%)`; });
  } } });
  ScrollTrigger.addEventListener('scrollEnd', () => inclina(0));
}

/* ---------- Movimento das seções ---------- */
if (!calmo) {
  // títulos sobem de trás da linha
  $$('[data-sobe]').forEach(t => gsap.fromTo(t, { clipPath: 'inset(0% 0% 100% 0%)', y: '.7em' }, { clipPath: 'inset(0% 0% -20% 0%)', y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: t.parentElement, start: 'top 72%' } }));
  // cada prateleira cobre a anterior
  const folhas = $$('.folha');
  folhas.forEach((f, i) => {
    // pelo teclado, traz para a frente a folha que recebeu o foco
    f.addEventListener('focusin', e => {
      if (e.target.matches(':focus-visible')) lenis.scrollTo(f.parentElement.offsetTop + folhas.slice(0, i).reduce((t, x) => t + x.offsetHeight, 0), { immediate: true });
    });
    gsap.fromTo($('img', f), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    if (folhas[i + 1]) gsap.to(f, { scale: .9, rotation: i % 2 ? 1.6 : -1.6, ...(toque ? {} : { borderRadius: 40 }), ease: 'none', scrollTrigger: { trigger: folhas[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
  });
  // a citação acende palavra por palavra
  const c = $('[data-palavras]'), frase = c.textContent;
  c.innerHTML = `<span class="so-leitor">${frase}</span><span aria-hidden="true">${frase.split(' ').map(w => `<span class="pl">${w}</span>`).join(' ')}</span>`;
  gsap.fromTo('.pl', { opacity: .6 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: c, start: 'top 82%', end: 'bottom 60%', scrub: .4 } });
  // a fachada abre até as bordas
  const foto = { trigger: '[data-fachada]', scrub: .4 };
  gsap.fromTo('[data-fachada]', { clipPath: 'inset(12% 14% 0% 14% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { ...foto, start: 'top 95%', end: 'top 15%' } });
  gsap.fromTo('[data-fachada] img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { ...foto, start: 'top bottom', end: 'bottom top' } });
}

/* ---------- Pedido ---------- */
const ficha = $('[data-ficha]'), balao = $('[data-balao]'), enviar = $('[data-enviar]'), bairro = $('[data-bairro]'), bichoPedido = $('[data-pedido-bicho]');
let petAtual = '', espera;
function mensagem(d) {
  const itens = d.getAll('item').map(i => i.toLowerCase()), det = d.get('detalhe').trim(), b = d.get('bairro').trim();
  const lista = itens.length ? new Intl.ListFormat('pt-BR').format(itens) : 'um produto';
  return `Oi, Plutão! Preciso de ${lista} para meu ${d.get('pet')}${det ? `: ${det}` : ''}. ${d.get('modo') === 'entrega' ? `Quero receber em casa${b ? `, bairro ${b}` : ''}.` : 'Vou buscar na loja.'}`;
}
function atualizar() {
  const d = new FormData(ficha), m = mensagem(d), pet = d.get('pet');
  bairro.hidden = d.get('modo') !== 'entrega';
  balao.textContent = m; enviar.href = ZAP + encodeURIComponent(m);
  clearTimeout(espera); espera = setTimeout(() => ScrollTrigger.refresh(), 300);
  if (pet === petAtual) return;
  petAtual = pet;
  bichoPedido.innerHTML = pet === 'cachorro' ? CAO : pet === 'gato' ? GATO : logo();
  if (!calmo) gsap.from(bichoPedido.firstElementChild, { y: 70, rotation: -10, scale: .8, duration: .7, ease: 'back.out(1.8)' });
}
function marcarItem(v) { $$('[name=item]', ficha).forEach(i => { i.checked = i.value === v; }); atualizar(); }
ficha.addEventListener('input', atualizar);
ficha.addEventListener('submit', e => { e.preventDefault(); enviar.click(); });
atualizar();
$$('[data-zap]').forEach(a => { a.href = ZAP + encodeURIComponent('Oi, Plutão! Vim pelo site.'); a.target = '_blank'; a.rel = 'noopener'; a.insertAdjacentHTML('beforeend', '<span class="so-leitor"> (abre em nova aba)</span>'); });
addEventListener('load', () => ScrollTrigger.refresh());
