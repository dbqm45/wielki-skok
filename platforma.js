// Tylko wersja instalowana: praca bez sieci, dźwięk na iPhonie, powrót do przerwanej gry.
(() => {
  const K = 'wielki-skok-przerwa', ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), aplikacja = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone === true;
  document.documentElement.classList.toggle('aplikacja', aplikacja);
  // iPhone w trybie aplikacji podaje czasem wysokość bez paska stanu; bez tej poprawki dół gry byłby ucięty
  const wys = () => { const e = document.createElement('i'); e.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) 0 0 env(safe-area-inset-left,0px)'; document.documentElement.append(e); const c = getComputedStyle(e), wciecie = parseFloat(c.paddingTop) + parseFloat(c.paddingLeft); e.remove(); const pion = innerHeight >= innerWidth, a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), pelna = pion ? b : a, brak = pelna - innerHeight; document.documentElement.style.setProperty('--wys', aplikacja && ios && wciecie > 0 && innerWidth === (pion ? a : b) && brak > 0 && brak <= 120 ? pelna + 'px' : aplikacja ? innerHeight + 'px' : '100dvh'); };
  wys(); ['resize', 'orientationchange', 'pageshow'].forEach(n => addEventListener(n, () => { wys(); setTimeout(wys, 350); })); visualViewport?.addEventListener('resize', wys); addEventListener('DOMContentLoaded', wys);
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
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('.panel,.plan')) e.preventDefault(); }, { passive: false });
  navigator.storage?.persist?.().catch(() => { });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(e => console.warn('Tryb bez sieci niedostępny:', e.message)); });
})();
