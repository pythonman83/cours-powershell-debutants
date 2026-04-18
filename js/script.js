/* ============================================
       JS INTERACTIF — Cours PowerShell TSSR
       ============================================ */
    (function() {
      'use strict';

      // ------- 1. Barre de progression -------
      const progressBar = document.getElementById('progressBar');
      function updateProgress() {
        const scrollTop = window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = percent + '%';
        progressBar.setAttribute('aria-valuenow', Math.round(percent));
      }
      window.addEventListener('scroll', updateProgress, { passive: true });

      // ------- 2. Bouton retour en haut -------
      const scrollTopBtn = document.getElementById('scrollTop');
      window.addEventListener('scroll', () => {
        scrollTopBtn.classList.toggle('visible', window.pageYOffset > 500);
      }, { passive: true });
      scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      // ------- 3. Toggle thème clair / sombre -------
      const themeToggle = document.getElementById('themeToggle');
      const themeIcon = document.getElementById('themeIcon');
      const html = document.documentElement;

      // Charger la préférence sauvegardée
      const savedTheme = localStorage.getItem('ps-theme') || 'dark';
      html.setAttribute('data-bs-theme', savedTheme);
      updateThemeIcon(savedTheme);

      themeToggle.addEventListener('click', () => {
        const current = html.getAttribute('data-bs-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-bs-theme', next);
        localStorage.setItem('ps-theme', next);
        updateThemeIcon(next);
      });

      function updateThemeIcon(theme) {
        themeIcon.className = theme === 'dark'
          ? 'bi bi-moon-stars-fill'
          : 'bi bi-sun-fill';
      }

      // ------- 4. Copie du code en 1 clic -------
      document.querySelectorAll('.btn-copy').forEach(btn => {
        btn.addEventListener('click', async () => {
          const codeBlock = btn.closest('.code-block').querySelector('pre');
          const text = codeBlock.innerText;
          try {
            await navigator.clipboard.writeText(text);
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<i class="bi bi-check-lg" aria-hidden="true"></i> Copié !';
            btn.classList.add('copied');
            setTimeout(() => {
              btn.innerHTML = originalHTML;
              btn.classList.remove('copied');
            }, 2000);
          } catch (err) {
            console.error('Copie impossible', err);
            btn.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i> Erreur';
          }
        });
      });

      // ------- 5. Système de verrouillage des solutions -------
      //
      // CODE PAR DÉFAUT : MODE83
      // Pour changer le code, remplacez 'MODE83' dans sha256('MODE83') ci-dessous
      // par votre nouveau code (en majuscules). Les stagiaires devront saisir
      // ce code sur la page pour accéder aux solutions.
      //

      // Calcul SHA-256 via Web Crypto API
      async function sha256(str) {
        const buf = await crypto.subtle.digest(
          'SHA-256',
          new TextEncoder().encode(str)
        );
        return Array.from(new Uint8Array(buf))
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
      }

      let _realHash = '';
      sha256('MODE83').then(h => { _realHash = h; });

      // État déverrouillé persistant (session)
      let solutionsUnlocked = sessionStorage.getItem('ps-solutions-unlocked') === '1';

      const lockPanel     = document.getElementById('solutionLockPanel');
      const lockIconWrap  = document.getElementById('lockIconWrap');
      const lockTitle     = document.getElementById('lockTitle');
      const lockDesc      = document.getElementById('lockDesc');
      const lockInputRow  = document.getElementById('lockInputRow');
      const lockMessage   = document.getElementById('lockMessage');
      const accessInput   = document.getElementById('accessCodeInput');
      const unlockBtn     = document.getElementById('unlockBtn');

      function applyUnlockedState(animate) {
        // Panneau
        lockPanel.classList.add('unlocked');
        lockIconWrap.textContent = '🔓';
        lockTitle.textContent    = 'Solutions déverrouillées ✓';
        lockDesc.textContent     = 'Bravo ! Les solutions sont maintenant accessibles pour tous les exercices.';
        lockInputRow.style.display = 'none';
        lockMessage.className    = 'lock-message success';
        lockMessage.textContent  = animate ? '✅ Code accepté — Bonne révision !' : '✅ Session active — Solutions disponibles.';

        // Activer tous les boutons solutions
        document.querySelectorAll('.solution-toggle').forEach(btn => {
          btn.removeAttribute('disabled');
        });
      }

      function applyLockedState() {
        document.querySelectorAll('.solution-toggle').forEach(btn => {
          btn.setAttribute('disabled', 'true');
        });
        // Masquer toutes les solutions ouvertes
        document.querySelectorAll('.solution-content.visible').forEach(sc => {
          sc.classList.remove('visible');
        });
        document.querySelectorAll('.solution-toggle[aria-expanded="true"]').forEach(btn => {
          btn.setAttribute('aria-expanded', 'false');
          btn.innerHTML = '<i class="bi bi-eye-fill" aria-hidden="true"></i> Afficher la solution';
        });
      }

      // Initialisation
      if (solutionsUnlocked) {
        applyUnlockedState(false);
      } else {
        applyLockedState();
      }

      // Événement bouton déverrouiller
      unlockBtn.addEventListener('click', async () => {
        const input = accessInput.value.trim().toUpperCase();
        if (!input) {
          lockMessage.className = 'lock-message error-msg';
          lockMessage.textContent = '⚠️ Veuillez saisir un code.';
          return;
        }

        unlockBtn.disabled = true;
        unlockBtn.innerHTML = '<i class="bi bi-hourglass-split" aria-hidden="true"></i> Vérification…';

        const hash = await sha256(input);

        if (hash === _realHash) {
          sessionStorage.setItem('ps-solutions-unlocked', '1');
          solutionsUnlocked = true;
          applyUnlockedState(true);
        } else {
          accessInput.classList.add('error');
          lockMessage.className = 'lock-message error-msg';
          lockMessage.textContent = '❌ Code incorrect. Demandez le code à votre formateur.';
          setTimeout(() => accessInput.classList.remove('error'), 500);
          unlockBtn.disabled = false;
          unlockBtn.innerHTML = '<i class="bi bi-unlock-fill" aria-hidden="true"></i> Déverrouiller';
          accessInput.value = '';
          accessInput.focus();
        }
      });

      // Touche Entrée sur le champ
      accessInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') unlockBtn.click();
      });

      // Toggle solution (uniquement si déverrouillé)
      document.querySelectorAll('.solution-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!solutionsUnlocked) return; // sécurité
          const target = document.getElementById(btn.getAttribute('aria-controls'));
          const isVisible = target.classList.toggle('visible');
          btn.setAttribute('aria-expanded', isVisible);
          btn.innerHTML = isVisible
            ? '<i class="bi bi-eye-slash-fill" aria-hidden="true"></i> Masquer la solution'
            : '<i class="bi bi-eye-fill" aria-hidden="true"></i> Afficher la solution';
        });
      });

      // ------- 5b. Verrouillage de la correction du projet -------
      //
      // CODE PAR DÉFAUT : DIAG83  (différent du code exercices : MODE83)
      // Pour changer : remplacez 'DIAG83' dans sha256('DIAG83') ci-dessous.
      //

      let _realHashProjet = '';
      sha256('DIAG83').then(h => { _realHashProjet = h; });

      let projetUnlocked = sessionStorage.getItem('ps-projet-unlocked') === '1';

      const projetLockPanel    = document.getElementById('projetLockPanel');
      const projetLockIconWrap = document.getElementById('projetLockIconWrap');
      const projetLockTitle    = document.getElementById('projetLockTitle');
      const projetLockDesc     = document.getElementById('projetLockDesc');
      const projetLockInputRow = document.getElementById('projetLockInputRow');
      const projetLockMessage  = document.getElementById('projetLockMessage');
      const projetInput        = document.getElementById('projetAccessCodeInput');
      const projetUnlockBtn    = document.getElementById('projetUnlockBtn');
      const projetCodeContent  = document.getElementById('projetCodeContent');

      function applyProjetUnlockedState(animate) {
        projetLockPanel.classList.add('unlocked');
        projetLockIconWrap.textContent  = '🔓';
        projetLockTitle.textContent     = 'Correction projet déverrouillée ✓';
        projetLockDesc.innerHTML        = 'Le code complet de <strong>Diagnostic-TSSR.ps1</strong> est maintenant visible.';
        projetLockInputRow.style.display = 'none';
        projetLockMessage.className     = 'lock-message success';
        projetLockMessage.textContent   = animate ? '✅ Code accepté — Bonne correction !' : '✅ Session active — Correction disponible.';
        projetCodeContent.classList.add('visible');
      }

      function applyProjetLockedState() {
        projetCodeContent.classList.remove('visible');
      }

      // Initialisation projet
      if (projetUnlocked) {
        applyProjetUnlockedState(false);
      } else {
        applyProjetLockedState();
      }

      // Événement bouton projet
      projetUnlockBtn.addEventListener('click', async () => {
        const input = projetInput.value.trim().toUpperCase();
        if (!input) {
          projetLockMessage.className = 'lock-message error-msg';
          projetLockMessage.textContent = '⚠️ Veuillez saisir le code projet.';
          return;
        }

        projetUnlockBtn.disabled = true;
        projetUnlockBtn.innerHTML = '<i class="bi bi-hourglass-split" aria-hidden="true"></i> Vérification…';

        const hash = await sha256(input);

        if (hash === _realHashProjet) {
          sessionStorage.setItem('ps-projet-unlocked', '1');
          projetUnlocked = true;
          applyProjetUnlockedState(true);
        } else {
          projetInput.classList.add('error');
          projetLockMessage.className = 'lock-message error-msg';
          projetLockMessage.textContent = '❌ Code incorrect. Ce code est différent du code des exercices.';
          setTimeout(() => projetInput.classList.remove('error'), 500);
          projetUnlockBtn.disabled = false;
          projetUnlockBtn.innerHTML = '<i class="bi bi-unlock-fill" aria-hidden="true"></i> Déverrouiller';
          projetInput.value = '';
          projetInput.focus();
        }
      });

      // Touche Entrée
      projetInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') projetUnlockBtn.click();
      });

      // ------- 6. Navigation active (section visible) -------
      const navLinks = document.querySelectorAll('.nav-link-custom');
      const sections = document.querySelectorAll('main section[id]');

      function updateActiveNav() {
        const scrollPos = window.pageYOffset + 120;
        sections.forEach(section => {
          const top = section.offsetTop;
          const bottom = top + section.offsetHeight;
          const id = section.getAttribute('id');
          const link = document.querySelector('.nav-link-custom[href="#' + id + '"]');
          if (link) {
            if (scrollPos >= top && scrollPos < bottom) {
              navLinks.forEach(l => l.classList.remove('active'));
              link.classList.add('active');
            }
          }
        });
      }
      window.addEventListener('scroll', updateActiveNav, { passive: true });

      // ------- 7. Fermer le menu mobile après clic sur un lien -------
      const navCollapse = document.getElementById('mainNav');
      navLinks.forEach(link => {
        link.addEventListener('click', () => {
          if (navCollapse.classList.contains('show')) {
            new bootstrap.Collapse(navCollapse).hide();
          }
        });
      });

      // ------- 8. Animation d'apparition au scroll -------
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
      } else {
        // Fallback : tout afficher
        document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible'));
      }

      // ------- 9. Initialisation -------
      updateProgress();
      updateActiveNav();

      console.log('%c✓ Cours PowerShell TSSR chargé', 'color:#f0c674;font-weight:bold;font-size:14px;');
      console.log('%cFormation MODE 83 — Draguignan', 'color:#3b82f6;');
    })();


    // <!-- ============================================
    //    SONS BOUTON RETOUR EN HAUT
    //    Son départ : au clic   |   Son arrivée : quand scroll == 0
    //    ============================================ -->
    (function () {
      'use strict';

      const scrollTopBtn = document.getElementById('scrollTop');
      if (!scrollTopBtn) return;

      /* --- Contexte Web Audio unique (créé au 1er clic : évite le blocage navigateur) --- */
      let _ctx = null;
      function getCtx() {
        if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (_ctx.state === 'suspended') _ctx.resume();
        return _ctx;
      }

      /* Compresseur maître : maximise le volume perçu sans distorsion */
      function getMaster(ctx) {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -6;
        comp.knee.value      = 3;
        comp.ratio.value     = 4;
        comp.attack.value    = 0.001;
        comp.release.value   = 0.15;
        comp.connect(ctx.destination);
        return comp;
      }

      /* -------------------------------------------------------
         SON DÉPART — clic sur le bouton (fusée qui décolle)
         Whoosh sawtooth ascendant + punch grave + sifflement haut
         ------------------------------------------------------- */
      function playDepartSound() {
        const ctx  = getCtx();
        const out  = getMaster(ctx);
        const now  = ctx.currentTime;

        /* 1. Punch percussif grave (impact du départ) */
        const punch     = ctx.createOscillator();
        const punchGain = ctx.createGain();
        punch.type = 'sine';
        punch.frequency.setValueAtTime(120, now);
        punch.frequency.exponentialRampToValueAtTime(38, now + 0.18);
        punchGain.gain.setValueAtTime(0.85, now);
        punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        punch.connect(punchGain);
        punchGain.connect(out);
        punch.start(now);
        punch.stop(now + 0.25);

        /* 2. Sweep sawtooth ascendant large (whoosh principal) */
        const sweep     = ctx.createOscillator();
        const sweepGain = ctx.createGain();
        sweep.type = 'sawtooth';
        sweep.frequency.setValueAtTime(160, now + 0.02);
        sweep.frequency.exponentialRampToValueAtTime(1800, now + 0.42);
        sweepGain.gain.setValueAtTime(0.0, now);
        sweepGain.gain.linearRampToValueAtTime(0.55, now + 0.06);
        sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

        /* Filtre passe-haut pour un whoosh "aérien" */
        const hpf = ctx.createBiquadFilter();
        hpf.type = 'highpass';
        hpf.frequency.setValueAtTime(300, now);
        hpf.frequency.exponentialRampToValueAtTime(1400, now + 0.42);
        sweep.connect(hpf);
        hpf.connect(sweepGain);
        sweepGain.connect(out);
        sweep.start(now + 0.02);
        sweep.stop(now + 0.46);

        /* 3. Sifflement aigu final (accent "zoom") */
        const accent     = ctx.createOscillator();
        const accentGain = ctx.createGain();
        accent.type = 'sine';
        accent.frequency.setValueAtTime(1000, now + 0.15);
        accent.frequency.exponentialRampToValueAtTime(2800, now + 0.40);
        accentGain.gain.setValueAtTime(0.0, now + 0.15);
        accentGain.gain.linearRampToValueAtTime(0.45, now + 0.22);
        accentGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        accent.connect(accentGain);
        accentGain.connect(out);
        accent.start(now + 0.15);
        accent.stop(now + 0.46);
      }

      /* -------------------------------------------------------
         SON ARRIVÉE — déclenché UNIQUEMENT quand scroll == 0
         Arpège do-mi-sol ascendant + cloche basse résonante
         ------------------------------------------------------- */
      function playArrivalSound() {
        const ctx  = getCtx();
        const out  = getMaster(ctx);
        const now  = ctx.currentTime;

        /* Arpège C5 – E5 – G5 – C6 (victoire) */
        const arpFreqs   = [523.25, 659.25, 783.99, 1046.50];
        const arpDelays  = [0,      0.09,   0.18,   0.28   ];
        arpFreqs.forEach(function (freq, i) {
          const t        = now + arpDelays[i];
          const osc      = ctx.createOscillator();
          const gainNode = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          /* Légère vibrato pour sonorité "cloche" */
          osc.frequency.linearRampToValueAtTime(freq * 1.003, t + 0.05);
          osc.frequency.linearRampToValueAtTime(freq,         t + 0.1);
          gainNode.gain.setValueAtTime(0.0, t);
          gainNode.gain.linearRampToValueAtTime(0.65, t + 0.018);
          gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
          osc.connect(gainNode);
          gainNode.connect(out);
          osc.start(t);
          osc.stop(t + 1.0);
        });

        /* Cloche basse C4 pour profondeur et présence */
        const bell     = ctx.createOscillator();
        const bellGain = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(261.63, now);
        bellGain.gain.setValueAtTime(0.55, now);
        bellGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        bell.connect(bellGain);
        bellGain.connect(out);
        bell.start(now);
        bell.stop(now + 1.6);

        /* Harmonique douce C3 (fondamentale grave) */
        const sub     = ctx.createOscillator();
        const subGain = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(130.81, now);
        subGain.gain.setValueAtTime(0.35, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        sub.connect(subGain);
        subGain.connect(out);
        sub.start(now);
        sub.stop(now + 0.85);
      }

      /* -------------------------------------------------------
         LOGIQUE DÉPART / ARRIVÉE
         ------------------------------------------------------- */
      let _scrollingToTop = false; /* true uniquement après un clic sur le bouton */
      let _arrivalPlayed  = false; /* évite les doubles déclenchements             */

      /* Clic : son départ + activation du guet d'arrivée */
      scrollTopBtn.addEventListener('click', function () {
        _scrollingToTop = true;
        _arrivalPlayed  = false;
        playDepartSound();
      });

      /* Scroll : surveille l'arrivée à 0 (≤ 3 px de tolérance) */
      window.addEventListener('scroll', function () {
        if (!_scrollingToTop || _arrivalPlayed) return;

        const pos = Math.round(window.pageYOffset || document.documentElement.scrollTop);

        /* Arrivée confirmée au sommet */
        if (pos <= 3) {
          _arrivalPlayed  = true;
          _scrollingToTop = false;
          playArrivalSound();
          return;
        }

        /* Abandon si l'utilisateur re-scrolle manuellement vers le bas */
        if (pos > _lastPos) {
          _scrollingToTop = false;
        }
        _lastPos = pos;
      }, { passive: true });

      /* Mémorise la position précédente pour détecter un scroll inversé */
      let _lastPos = window.pageYOffset || 0;
      window.addEventListener('scroll', function () {
        _lastPos = Math.round(window.pageYOffset || 0);
      }, { passive: true });

    })();
    // <!-- ============================================
    //    SONS BOUTON RETOUR EN HAUT
    //    Son départ : au clic   |   Son arrivée : quand scroll == 0
    //    ============================================ -->




    // <!-- ═══ MÉTÉO EN TEMPS RÉEL — OpenWeatherMap ═══ -->
    (function () {
      'use strict';

      /* ── Configuration ── */
      const API_KEY  = 'a98b748d666d3943fe39fb54ad882d9e';
      const ENDPOINT = 'https://api.openweathermap.org/data/2.5/weather';
      const REFRESH  = 10 * 60 * 1000; // rafraîchissement toutes les 10 min

      /* ── Éléments DOM ── */
      const pill    = document.getElementById('weatherPill');
      const iconEl  = document.getElementById('weatherIcon');
      const tempEl  = document.getElementById('weatherTemp');
      const cityEl  = document.getElementById('weatherCity');
      const dotEl   = document.getElementById('weatherLiveDot');
      if (!pill || !iconEl || !tempEl || !cityEl) return;

      /* ── Correspondance code OWM → emoji ── */
      function getEmoji(id, icon) {
        const night = icon && icon.endsWith('n');
        if (id < 300) return '⛈️';
        if (id < 400) return '🌦️';
        if (id < 511) return '🌧️';
        if (id < 600) return '🌨️';
        if (id < 700) return '🌫️';
        if (id === 800) return night ? '🌙' : '☀️';
        if (id === 801) return night ? '🌤️' : '🌤️';
        if (id === 802) return '⛅';
        return '☁️';
      }

      /* ── Appel API OpenWeatherMap ── */
      async function fetchWeather(lat, lon) {
        const url = `${ENDPOINT}?lat=${lat}&lon=${lon}&units=metric&lang=fr&appid=${API_KEY}`;
        const r   = await fetch(url);
        if (!r.ok) throw new Error(`OWM: HTTP ${r.status}`);
        return r.json();
      }

      /* ── Mise à jour de l'interface ── */
      function render(data) {
        const { weather: [w], main: m, name } = data;
        const temp  = Math.round(m.temp);
        const feel  = Math.round(m.feels_like);
        const desc  = w.description;

        iconEl.textContent = getEmoji(w.id, w.icon);
        tempEl.textContent = `${temp}°C`;
        cityEl.textContent = name;

        pill.classList.remove('weather-loading', 'weather-error');

        const title = `${desc.charAt(0).toUpperCase() + desc.slice(1)} · `
                    + `Ressenti ${feel}°C · Humidité ${m.humidity}%`;
        pill.title = title;
        pill.setAttribute('aria-label', `Météo à ${name} : ${title}`);

        console.info(`%c[Météo] ${name} ${temp}°C — ${desc}`,
          'color:#06b6d4;font-weight:600;');
      }

      /* ── Affichage d'une erreur ── */
      function showError(msg) {
        iconEl.textContent = '⚠️';
        tempEl.textContent = '--°';
        cityEl.textContent = 'N/D';
        pill.classList.remove('weather-loading');
        pill.classList.add('weather-error');
        pill.title = msg;
        pill.setAttribute('aria-label', `Météo indisponible : ${msg}`);
        console.warn('[Météo TSSR]', msg);
      }

      /* ── Fallback géolocalisation par IP ──
           Utilisé si le navigateur refuse l'accès à la position
           ou si Geolocation n'est pas supporté (fichier local…)   */
      async function geoByIP() {
        const r = await fetch('https://ipapi.co/json/');
        if (!r.ok) throw new Error(`ipapi.co: HTTP ${r.status}`);
        const { latitude: lat, longitude: lon, city } = await r.json();
        if (!lat || !lon) throw new Error('Coordonnées IP vides');
        console.info(`%c[Météo] Géoloc IP : ${city} (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
          'color:#f59e0b;');
        return { latitude: lat, longitude: lon };
      }

      /* ── Chargement principal ── */
      async function load() {
        pill.classList.add('weather-loading');

        /* Pas de Geolocation API → fallback immédiat */
        if (!navigator.geolocation) {
          try {
            const { latitude, longitude } = await geoByIP();
            render(await fetchWeather(latitude, longitude));
          } catch (e) {
            showError('Géolocalisation non disponible.');
          }
          return;
        }

        /* Tentative avec la Geolocation du navigateur */
        navigator.geolocation.getCurrentPosition(

          /* Succès : position précise */
          async ({ coords: { latitude, longitude } }) => {
            try {
              render(await fetchWeather(latitude, longitude));
            } catch (e) {
              showError(`Erreur API météo : ${e.message}`);
            }
          },

          /* Échec (refus, timeout…) → fallback IP silencieux */
          async (geoErr) => {
            console.info('[Météo TSSR] Géoloc navigateur refusée — fallback IP…');
            try {
              const { latitude, longitude } = await geoByIP();
              render(await fetchWeather(latitude, longitude));
            } catch (e) {
              const reasons = {
                1: 'Accès à la position refusé.',
                2: 'Position introuvable.',
                3: 'Délai de géolocalisation dépassé.',
              };
              showError(reasons[geoErr.code] || 'Erreur de localisation.');
            }
          },

          /* Options */
          { timeout: 8000, maximumAge: 300000, enableHighAccuracy: false }
        );
      }

      /* ── Lancement + rafraîchissement automatique ── */
      load();
      setInterval(load, REFRESH);

    })();
    // <!-- ═══ MÉTÉO EN TEMPS RÉEL — OpenWeatherMap ═══ -->