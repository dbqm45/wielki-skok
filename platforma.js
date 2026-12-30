// Tylko wersja instalowana: praca bez sieci, dźwięk na iPhonie, powrót do przerwanej gry.
(() => {
  const K = 'wielki-skok-przerwa', ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), aplikacja = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone === true;
  document.documentElement.classList.toggle('aplikacja', aplikacja);
  // wysokość gry to zawsze to, co telefon naprawdę rysuje; iPhone powiększa ją chwilę po starcie
  const wys = () => document.documentElement.style.setProperty('--wys', aplikacja ? innerHeight + 'px' : '100dvh');
  wys(); ['resize', 'orientationchange', 'pageshow'].forEach(n => addEventListener(n, () => { wys(); setTimeout(wys, 350); })); visualViewport?.addEventListener('resize', wys); if (aplikacja) [100, 400, 800, 1500, 3000].forEach(t => setTimeout(wys, t)); addEventListener('DOMContentLoaded', wys);
  // iOS potrafi zamknąć aplikację w tle: zapamiętaj miejsce i wróć do niego, jeśli przerwa była krótka
  let zdjecie = null, dane; try { const d = JSON.parse(localStorage.getItem(K) || 'null'); if (d && Date.now() - d.kiedy < 2 * 36e5) dane = d; localStorage.removeItem(K); } catch { }
  const zapisz = () => { try { const d = zdjecie?.(); if (d?.save) localStorage.setItem(K, JSON.stringify({ save: d.save, kiedy: Date.now() })); else localStorage.removeItem(K); } catch { } };
  window.claude = { hot: { snapshot: f => { zdjecie = f; }, data: dane } };
  addEventListener('pagehide', zapisz); document.addEventListener('visibilitychange', () => { if (document.hidden) zapisz(); });
  // telefon może odebrać grze kartę graficzną; wtedy wczytaj ją od nowa w tym samym miejscu
  addEventListener('DOMContentLoaded', () => { document.getElementById('view').addEventListener('webglcontextlost', e => { e.preventDefault(); zapisz(); const wroc = () => { if (!document.hidden) location.reload(); }; document.addEventListener('visibilitychange', wroc); setTimeout(wroc, 300); });
    const t = document.getElementById('instaluj'); if (t && !aplikacja && ios) t.hidden = false; });
  // dźwięk gry ma grać także przy wyciszonym dzwonku, jak w innych grach
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
  // bez powiększania szczypaniem i podwójnym stuknięciem, bez menu po przytrzymaniu
  ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu'].forEach(n => document.addEventListener(n, e => e.preventDefault(), { passive: false }));
  // przewijać wolno tylko panel, który się nie mieści, i tylko do jego końca; inaczej iPhone przesuwa całą planszę pod spodem
  let y0 = 0; document.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchmove', e => { const p = e.target.closest?.('.panel,.plan'), y = e.touches[0].clientY, w = y - y0; y0 = y; const jest = p && p.scrollHeight > p.clientHeight + 1 && (w > 0 ? p.scrollTop > 0 : p.scrollTop + p.clientHeight < p.scrollHeight - 1); if ((e.touches.length > 1 || !jest) && e.cancelable) e.preventDefault(); }, { passive: false });
  addEventListener('scroll', () => { if (scrollX || scrollY) scrollTo(0, 0); }, { passive: true });
  navigator.storage?.persist?.().catch(() => { });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(r => { if (!navigator.connection?.saveData) setTimeout(() => r.active?.postMessage('muzyka'), 8000); }).catch(e => console.warn('Tryb bez sieci niedostępny:', e.message)); });
})();
