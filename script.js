/* ============================================================
   Netflix Clone — Navbar Interactions
   ============================================================ */

(function () {
    'use strict';

    /* ---- Navbar: solid bg + hide-on-scroll-down / show-on-scroll-up ---- */
    const navbar = document.getElementById('main-navbar');
    let lastScrollY = 0;
    let ticking = false;

    function handleScroll() {
        const scrollY = window.scrollY;

        // Solid background after 40 px
        if (scrollY > 40) {
            navbar.classList.add('navbar--scrolled');
        } else {
            navbar.classList.remove('navbar--scrolled');
        }

        // Hide navbar when scrolling DOWN past hero; reveal on scroll UP
        if (scrollY > 500) {
            if (scrollY > lastScrollY + 8) {
                navbar.classList.add('navbar--hidden');
            } else if (scrollY < lastScrollY - 4) {
                navbar.classList.remove('navbar--hidden');
            }
        } else {
            navbar.classList.remove('navbar--hidden');
        }

        lastScrollY = scrollY;
        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            requestAnimationFrame(handleScroll);
            ticking = true;
        }
    }, { passive: true });

    handleScroll(); // run once on load

    /* ---- Generic dropdown toggle helper ---- */
    function bindDropdown(triggerId, openClass) {
        const trigger = document.getElementById(triggerId);
        if (!trigger) return;

        trigger.addEventListener('click', function (e) {
            e.stopPropagation();
            const isOpen = this.classList.toggle(openClass);
            this.setAttribute('aria-expanded', isOpen);
        });
    }

    bindDropdown('browse-trigger', 'open');
    bindDropdown('profile-trigger', 'open');

    /* ---- Close all dropdowns when clicking outside ---- */
    document.addEventListener('click', function () {
        document.getElementById('browse-trigger')?.classList.remove('open');
        document.getElementById('profile-trigger')?.classList.remove('open');
    });

    /* ---- Search button feedback ---- */
    const searchBtn = document.getElementById('search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', function () {
            this.style.color = '#E50914';
            setTimeout(() => { this.style.color = ''; }, 300);
        });
    }

    /* ---- Email CTA Form handling ---- */
    function handleCTAForm(formId, emailInputId) {
        const form = document.getElementById(formId);
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            const input = document.getElementById(emailInputId);
            const email = input.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            // Clear previous error state
            input.style.borderColor = '';

            if (!email || !emailRegex.test(email)) {
                input.style.borderColor = '#E50914';
                input.focus();
                input.setAttribute('aria-invalid', 'true');
                // Shake animation
                input.style.animation = 'none';
                requestAnimationFrame(() => {
                    input.style.animation = 'inputShake 0.35s ease';
                });
                return;
            }

            input.setAttribute('aria-invalid', 'false');

            // Success feedback on the button
            const btn = form.querySelector('.hero__get-started-btn');
            const originalHTML = btn.innerHTML;
            btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
        Redirecting…
      `;
            btn.style.background = '#1db954';
            btn.disabled = true;

            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.style.background = '';
                btn.disabled = false;
                input.value = '';
            }, 2500);
        });
    }

    handleCTAForm('hero-cta-form', 'hero-email');
    handleCTAForm('footer-cta-form', 'footer-email');

})();

/* ============================================================
   Movie Row — Scroll Buttons + Drag to Scroll
   ============================================================ */
(function () {
    'use strict';

    const SCROLL_AMOUNT = 600; // px per button click

    /* ---- Arrow button scrolling ---- */
    document.querySelectorAll('.row__nav').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const rowId = this.dataset.row;
            const row = document.getElementById(rowId);
            if (!row) return;
            const track = row.querySelector('.row__track');
            if (!track) return;
            const dir = this.classList.contains('row__nav--next') ? 1 : -1;
            track.scrollBy({ left: dir * SCROLL_AMOUNT, behavior: 'smooth' });
        });
    });

    /* ---- Drag-to-scroll on each track ---- */
    document.querySelectorAll('.row__track').forEach(function (track) {
        let isDown = false;
        let startX, scrollLeft;

        track.addEventListener('mousedown', function (e) {
            isDown = true;
            track.classList.add('dragging');
            startX = e.pageX - track.offsetLeft;
            scrollLeft = track.scrollLeft;
        });

        track.addEventListener('mouseleave', function () {
            isDown = false;
            track.classList.remove('dragging');
        });

        track.addEventListener('mouseup', function () {
            isDown = false;
            track.classList.remove('dragging');
        });

        track.addEventListener('mousemove', function (e) {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - track.offsetLeft;
            const walk = (x - startX) * 1.4;
            track.scrollLeft = scrollLeft - walk;
        });

        /* Touch support */
        let touchStartX, touchScrollLeft;

        track.addEventListener('touchstart', function (e) {
            touchStartX = e.touches[0].pageX;
            touchScrollLeft = track.scrollLeft;
        }, { passive: true });

        track.addEventListener('touchmove', function (e) {
            const dx = touchStartX - e.touches[0].pageX;
            track.scrollLeft = touchScrollLeft + dx;
        }, { passive: true });
    });

}());

/* ============================================================
   Movie Card Poster Loader
   Uses TMDB backdrop CDN (free, no API key needed).
   Falls back to Picsum if image fails to load.
   ============================================================ */
(function () {
    'use strict';

    // TMDB backdrop images (w780 size) — publicly accessible CDN
    const TMDB = 'https://image.tmdb.org/t/p/w780';
    const SEEDS = 'https://picsum.photos/seed'; // reliable fallback

    const posters = {
        /* Trending */
        'card-t1': { tmdb: '/56v2KjBlU4XaOv9rVYEQypROD7P.jpg', seed: 'strangerthings' },
        'card-t2': { tmdb: '/yzRKDQnLbVfBSH7TSBNrrN9ALHA.jpg', seed: 'wednesday' },
        'card-t3': { tmdb: '/jBJWaqoSCiARWtfV0GlqHrcdidd.jpg', seed: 'witcher' },
        'card-t4': { tmdb: '/luoKpgVwi1E5nQsi7W0UuKHu2Rq.jpg', seed: 'bridgerton' },
        'card-t5': { tmdb: '/qw3J9cNeLioOLoR68WX7z79aCdK.jpg', seed: 'squidgame' },
        'card-t6': { tmdb: '/by6HuBFKcaHOaHmqFRcGJFqCoB5.jpg', seed: 'ozark' },
        'card-t7': { tmdb: '/2pTxH3s0BNDomYhMtALHyTR0bR.jpg', seed: 'youshow' },
        'card-t8': { tmdb: '/7BpNtNfxuocYEVREzVMO75hso3l.jpg', seed: 'blackmirror' },
        /* New Releases */
        'card-n1': { tmdb: '/1M876KPjulVwppTc3qqPczkL9yz.jpg', seed: 'thecrown' },
        'card-n2': { tmdb: '/vUUqzWa2LnHIVqkaKVgCharJmwh.jpg', seed: 'peakyblinders' },
        'card-n3': { tmdb: '/apbrbWs5M6RKSA3YXFT4ClimDmH.jpg', seed: 'darkseries' },
        'card-n4': { tmdb: '/lKPFkFPCOMSMGvKeMHVlWCQ0kBu.jpg', seed: 'mindhunter' },
        'card-n5': { tmdb: '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg', seed: 'breakingbad' },
        'card-n6': { tmdb: '/rTmal9fDbwh5F0waol2hq35U4ah.jpg', seed: 'narcos' },
        /* Top Picks */
        'card-p1': { tmdb: '/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg', seed: 'moneyheist' },
        'card-p2': { tmdb: '/8MfgyFHf7XEboZJPZXCIDqqiz6e.jpg', seed: 'alteredcarbon' },
        'card-p3': { tmdb: '/6POBOBLjNNaoqHlVi6Cz7EtTEWb.jpg', seed: 'cobrakai' },
        'card-p4': { tmdb: '/9VHCzCHZnQUFkNv8HPYPkvUElem.jpg', seed: 'theoa' },
        'card-p5': { tmdb: '/sgxawbFB7oNqtJWRRfB1tFKRBxr.jpg', seed: 'lupin' },
        'card-p6': { tmdb: '/rHf0HCECDkMKTTWqpnCTq4h6dJm.jpg', seed: 'hilthouse' },
        'card-p7': { tmdb: '/QWbPaDxcMqHVzPuCEkPAohHLDR.jpg', seed: 'daredevil' },
        /* Continue Watching */
        'card-c1': { tmdb: '/56v2KjBlU4XaOv9rVYEQypROD7P.jpg', seed: 'strangerthings2' },
        'card-c2': { tmdb: '/apbrbWs5M6RKSA3YXFT4ClimDmH.jpg', seed: 'darkseries2' },
        'card-c3': { tmdb: '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg', seed: 'breakingbad2' },
        'card-c4': { tmdb: '/yzRKDQnLbVfBSH7TSBNrrN9ALHA.jpg', seed: 'wednesday2' },
        'card-c5': { tmdb: '/qw3J9cNeLioOLoR68WX7z79aCdK.jpg', seed: 'squidgame2' },
        /* Award Winners */
        'card-a1': { tmdb: '/7HW47XbkNQ5fiwQFYGWdw9gs144.jpg', seed: 'succession' },
        'card-a2': { tmdb: '/1M876KPjulVwppTc3qqPczkL9yz.jpg', seed: 'crownshow' },
        'card-a3': { tmdb: '/vUUqzWa2LnHIVqkaKVgCharJmwh.jpg', seed: 'peaky2' },
        'card-a4': { tmdb: '/qw3J9cNeLioOLoR68WX7z79aCdK.jpg', seed: 'squidgame3' },
        'card-a5': { tmdb: '/lKPFkFPCOMSMGvKeMHVlWCQ0kBu.jpg', seed: 'mindhunter2' },
        'card-a6': { tmdb: '/by6HuBFKcaHOaHmqFRcGJFqCoB5.jpg', seed: 'ozark2' },
    };

    function loadPoster(cardId, tmdbPath, fallbackSeed) {
        const card = document.getElementById(cardId);
        if (!card) return;
        const inner = card.querySelector('.card__inner');
        if (!inner) return;

        // Show shimmer while loading
        card.classList.add('card--loading');

        const img = new Image();
        img.onload = function () {
            inner.style.backgroundImage = 'url("' + TMDB + tmdbPath + '")';
            card.classList.remove('card--loading');
        };
        img.onerror = function () {
            // Fallback: picsum with seed (always works)
            inner.style.backgroundImage =
                'url("' + SEEDS + '/' + fallbackSeed + '/780/440")';
            card.classList.remove('card--loading');
        };
        img.src = TMDB + tmdbPath;
    }

    // Load all posters after DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadAll);
    } else {
        loadAll();
    }

    function loadAll() {
        Object.keys(posters).forEach(function (id) {
            loadPoster(id, posters[id].tmdb, posters[id].seed);
        });
    }

}());

/* ============================================================
   Card Hover Interactions
   — Injects action buttons into each card info panel
   — Click handler with toast notification
   — Full keyboard navigation (Tab + Enter/Space)
   ============================================================ */
(function () {
    'use strict';

    /* ---- 1. Inject action buttons into every .card__info ---- */
    document.querySelectorAll('.card').forEach(function (card) {
        const info = card.querySelector('.card__info');
        if (!info || info.querySelector('.card__actions')) return;

        const title = (card.querySelector('.card__name') || {}).textContent || 'this title';

        const actions = document.createElement('div');
        actions.className = 'card__actions';
        actions.setAttribute('aria-label', 'Card actions');
        actions.innerHTML = [
            // Play
            '<button class="card__action-btn card__action-btn--play" aria-label="Play ' + title + '">',
            '<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">',
            '<polygon points="5 3 19 12 5 21 5 3"/>',
            '</svg>',
            '</button>',
            // Add to list
            '<button class="card__action-btn card__action-btn--add" aria-label="Add ' + title + ' to My List" data-added="false">',
            '<svg class="icon-add" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">',
            '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
            '</svg>',
            '<svg class="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16" style="display:none">',
            '<polyline points="20 6 9 17 4 12"/>',
            '</svg>',
            '</button>',
            // Thumbs up
            '<button class="card__action-btn card__action-btn--like" aria-label="Like ' + title + '" data-liked="false">',
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">',
            '<path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14z"/>',
            '<path d="M7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3"/>',
            '</svg>',
            '</button>',
            // More info chevron
            '<button class="card__action-btn card__action-btn--info" aria-label="More info about ' + title + '" style="margin-left:auto">',
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">',
            '<polyline points="6 9 12 15 18 9"/>',
            '</svg>',
            '</button>',
        ].join('');

        // Insert before card__name
        info.insertBefore(actions, info.firstChild);
    });

    /* ---- 2. Add-to-list toggle ---- */
    document.addEventListener('click', function (e) {
        const addBtn = e.target.closest('.card__action-btn--add');
        if (!addBtn) return;
        e.stopPropagation();

        const isAdded = addBtn.dataset.added === 'true';
        addBtn.dataset.added = !isAdded;
        addBtn.querySelector('.icon-add').style.display = isAdded ? '' : 'none';
        addBtn.querySelector('.icon-check').style.display = isAdded ? 'none' : '';
        addBtn.classList.toggle('card__action-btn--active', !isAdded);

        const title = addBtn.closest('.card')?.querySelector('.card__name')?.textContent || 'Title';
        showToast(isAdded ? '\u2212 Removed from My List' : '\u2713 Added to My List: ' + title);
    });

    /* ---- 3. Like toggle ---- */
    document.addEventListener('click', function (e) {
        const likeBtn = e.target.closest('.card__action-btn--like');
        if (!likeBtn) return;
        e.stopPropagation();

        const isLiked = likeBtn.dataset.liked === 'true';
        likeBtn.dataset.liked = !isLiked;
        likeBtn.classList.toggle('card__action-btn--active', !isLiked);
        likeBtn.querySelector('svg').setAttribute('fill', isLiked ? 'none' : 'currentColor');
        showToast(isLiked ? 'Rating removed' : '\uD83D\uDC4D Rated: Loved it!');
    });

    /* ---- 4. Play button click ---- */
    document.addEventListener('click', function (e) {
        const playBtn = e.target.closest('.card__action-btn--play');
        if (!playBtn) return;
        e.stopPropagation();
        const title = playBtn.closest('.card')?.querySelector('.card__name')?.textContent || 'content';
        showToast('\u25B6 Now playing: ' + title);
    });

    /* ---- 5. Card click (whole card) ---- */
    document.addEventListener('click', function (e) {
        const card = e.target.closest('.card');
        if (!card) return;
        // Don't fire if clicking an action button
        if (e.target.closest('.card__actions')) return;
        const title = card.querySelector('.card__name')?.textContent || 'content';
        showToast('\u25B6 Now playing: ' + title);
    });

    /* ---- 6. Keyboard navigation for cards ---- */
    document.addEventListener('keydown', function (e) {
        const card = document.activeElement;
        if (!card || !card.classList.contains('card')) return;

        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const title = card.querySelector('.card__name')?.textContent || 'content';
            showToast('\u25B6 Now playing: ' + title);
        }

        // Arrow key navigation within a row
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const cards = Array.from(card.closest('.row__track')?.querySelectorAll('.card') || []);
            const idx = cards.indexOf(card);
            const next = e.key === 'ArrowRight' ? cards[idx + 1] : cards[idx - 1];
            if (next) {
                next.focus();
                next.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        }
    });

    /* ---- 7. Toast notification system ---- */
    let toastTimer;
    let toastEl = null;

    function showToast(message) {
        if (!toastEl) {
            toastEl = document.createElement('div');
            toastEl.id = 'nf-toast';
            toastEl.setAttribute('role', 'status');
            toastEl.setAttribute('aria-live', 'polite');
            document.body.appendChild(toastEl);
        }

        toastEl.textContent = message;
        toastEl.classList.remove('nf-toast--hide');
        toastEl.classList.add('nf-toast--show');

        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toastEl.classList.remove('nf-toast--show');
            toastEl.classList.add('nf-toast--hide');
        }, 2800);
    }

}());

/* ============================================================
   FULL INTERACTIVITY LAYER
   1. Expandable search + real-time card filter
   2. Sign-In modal
   3. Movie detail modal
   4. My List (localStorage)
   5. Notifications dropdown
   6. Nav active-state on scroll
   ============================================================ */
(function () {
    'use strict';

    /* =========================================================
       INJECT MODALS INTO DOM
       ========================================================= */
    document.body.insertAdjacentHTML('beforeend', `

    <!-- ===== SEARCH OVERLAY ===== -->
    <div class="nf-search-overlay" id="search-overlay" role="search" aria-label="Search Netflix" hidden>
      <div class="nf-search-inner">
        <button class="nf-search-close" id="search-close-btn" aria-label="Close search">&#10005;</button>
        <div class="nf-search-bar-wrap">
          <input type="search" id="search-input" class="nf-search-input"
            placeholder="Titles, people, genres" autocomplete="off" spellcheck="false" aria-label="Search" />
          <span class="nf-search-bar-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="22" height="22"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
        </div>
        <p class="nf-search-hint" id="search-hint">Search for movies, shows, and genres</p>
        <div class="nf-search-results" id="search-results" role="list"></div>
      </div>
    </div>

    <!-- ===== SIGN-IN MODAL ===== -->
    <div class="nf-modal-backdrop" id="signin-modal" role="dialog" aria-modal="true" aria-labelledby="signin-title" hidden>
      <div class="nf-modal nf-modal--signin">
        <button class="nf-modal-close" id="signin-modal-close" aria-label="Close">&#10005;</button>
        <div class="nf-modal-logo">
          <svg viewBox="0 0 111 30" fill="#E50914" width="100"><path d="M105.062 14.28L111 30c-1.75-.25-3.499-.563-5.28-.845l-3.345-8.686-3.437 7.969c-1.687-.282-3.344-.376-5.031-.595l6.031-13.75L94.468 0h5.063l3.062 7.874L105.875 0h5.124l-5.937 14.28zM90.47 0h-4.594v27.25c1.5.094 3.062.156 4.594.343V0zm-8.937 26.937c-4.187-.281-8.375-.53-12.656-.625V0h4.687v22.062c2.656.094 5.375.313 7.969.532v4.343zM64.25 10.657v4.25h-6.406V26H53.22V0H65.78v4.282h-7.937v6.375h6.406zm-18.906-6.375H38.97V26.25c-1.563 0-3.094 0-4.624.062V4.282h-6.375V0H45.28l.063 4.282zm-23.563 17c-3.812 0-7.843.125-11.625.5V0H14.78v16.937c2.188-.281 4.438-.375 6.657-.437V10.22h4.5v6c.687-.031 1.344-.031 1.937-.031.563 0 1.125 0 1.688.031V6.938H25V0h-3.22z"/></svg>
        </div>
        <h2 class="nf-modal-title" id="signin-title">Sign In</h2>
        <form class="nf-signin-form" id="signin-form" novalidate>
          <div class="nf-field">
            <input type="email" id="si-email" placeholder=" " autocomplete="email" required />
            <label for="si-email">Email or phone number</label>
          </div>
          <div class="nf-field">
            <input type="password" id="si-pass" placeholder=" " autocomplete="current-password" required />
            <label for="si-pass">Password</label>
          </div>
          <button type="submit" class="nf-signin-submit" id="si-submit-btn">Sign In</button>
          <div class="nf-signin-or"><span>OR</span></div>
          <button type="button" class="nf-signin-code-btn" id="si-code-btn">Use a sign-in code</button>
          <p class="nf-signin-forgot"><a href="#">Forgot password?</a></p>
          <p class="nf-signin-new">New to Netflix? <a href="#" id="si-join">Sign up now</a>.</p>
        </form>
      </div>
    </div>

    <!-- ===== MOVIE DETAIL MODAL ===== -->
    <div class="nf-modal-backdrop" id="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title" hidden>
      <div class="nf-modal nf-modal--detail">
        <button class="nf-modal-close nf-modal-close--detail" id="detail-modal-close" aria-label="Close">&#10005;</button>
        <div class="nf-detail-hero" id="detail-hero"></div>
        <div class="nf-detail-body">
          <div class="nf-detail-actions">
            <button class="nf-detail-btn nf-detail-btn--play" id="detail-play-btn">
              <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><polygon points="5 3 19 12 5 21 5 3"/></svg> Play
            </button>
            <button class="nf-detail-btn nf-detail-btn--add" id="detail-add-btn" aria-label="Add to My List">
              <svg class="icon-add" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <svg class="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18" style="display:none"><polyline points="20 6 9 17 4 12"/></svg>
            </button>
            <button class="nf-detail-btn nf-detail-btn--like" id="detail-like-btn" aria-label="Like">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14z"/><path d="M7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3"/></svg>
            </button>
          </div>
          <div class="nf-detail-info">
            <div class="nf-detail-meta" id="detail-meta"></div>
            <h2 class="nf-detail-title" id="detail-title"></h2>
            <p class="nf-detail-desc" id="detail-desc"></p>
            <p class="nf-detail-genres" id="detail-genres"></p>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== NOTIFICATIONS DROPDOWN ===== -->
    <div class="nf-notif-panel" id="notif-panel" role="dialog" aria-label="Notifications" hidden>
      <div class="nf-notif-header">
        <h3>Notifications</h3>
        <button class="nf-notif-mark-all" id="notif-mark-all">Mark all as read</button>
      </div>
      <ul class="nf-notif-list" role="list">
        <li class="nf-notif-item nf-notif-item--unread" id="notif-1">
          <div class="nf-notif-dot"></div>
          <div class="nf-notif-thumb" style="background:linear-gradient(135deg,#831010,#141414)"></div>
          <div class="nf-notif-text">
            <strong>Stranger Things</strong> — Season 5 is coming soon. <span class="nf-notif-time">2h ago</span>
          </div>
        </li>
        <li class="nf-notif-item nf-notif-item--unread" id="notif-2">
          <div class="nf-notif-dot"></div>
          <div class="nf-notif-thumb" style="background:linear-gradient(135deg,#7b3f00,#141414)"></div>
          <div class="nf-notif-text">
            <strong>Squid Game</strong> — New episodes available now! <span class="nf-notif-time">5h ago</span>
          </div>
        </li>
        <li class="nf-notif-item" id="notif-3">
          <div class="nf-notif-dot" style="opacity:0"></div>
          <div class="nf-notif-thumb" style="background:linear-gradient(135deg,#0f3460,#141414)"></div>
          <div class="nf-notif-text">
            <strong>Wednesday</strong> — Continue watching where you left off. <span class="nf-notif-time">1d ago</span>
          </div>
        </li>
      </ul>
    </div>

  `);

    /* =========================================================
       1. SEARCH — Netflix-style inline navbar expanding search
       ========================================================= */
    const searchWrap = document.getElementById('navbar-search-wrap');
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    let searchOpen = false;

    function openSearch() {
        searchOpen = true;
        searchWrap.classList.add('search-open');
        searchBtn.setAttribute('aria-expanded', 'true');
        setTimeout(function () { searchInput.focus(); }, 50);
    }

    function closeSearch() {
        searchOpen = false;
        searchWrap.classList.remove('search-open');
        searchResults.classList.remove('dropdown-open');
        searchBtn.setAttribute('aria-expanded', 'false');
        searchInput.value = '';
        searchResults.innerHTML = '';
    }

    searchBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (searchOpen) {
            closeSearch();
        } else {
            openSearch();
        }
    });

    // Close when clicking outside
    document.addEventListener('click', function (e) {
        if (searchOpen && !searchWrap.contains(e.target)) closeSearch();
    });

    // Esc closes search
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeSearch();
            closeModal('signin-modal');
            closeModal('detail-modal');
        }
    });

    // Real-time filter → show dropdown
    searchInput.addEventListener('input', function () {
        const q = this.value.trim().toLowerCase();
        searchResults.innerHTML = '';

        if (!q) {
            searchResults.classList.remove('dropdown-open');
            return;
        }

        const allCards = document.querySelectorAll('.card');
        const matches = [];
        allCards.forEach(function (card) {
            const name = card.querySelector('.card__name')?.textContent || '';
            const genres = card.querySelector('.card__genres')?.textContent || '';
            if (name.toLowerCase().includes(q) || genres.toLowerCase().includes(q)) {
                matches.push({ name, genres, card });
            }
        });

        if (!matches.length) {
            searchResults.innerHTML = '<div class="nf-nb-no-result">No results for "<strong>' + escHtml(q) + '</strong>"</div>';
            searchResults.classList.add('dropdown-open');
            return;
        }

        matches.slice(0, 8).forEach(function (m) {
            const bg = m.card.querySelector('.card__inner')?.style.backgroundImage || '';
            const color = m.card.style.getPropertyValue('--card-color') || '#222';
            const row = document.createElement('div');
            row.className = 'nf-nb-result';
            row.setAttribute('role', 'option');
            row.setAttribute('tabindex', '0');
            row.innerHTML =
                '<div class="nf-nb-result-thumb" style="background:' + color + ';' +
                (bg ? 'background-image:' + bg + ';background-size:cover;background-position:center' : '') + '">' +
                (!bg ? '🎬' : '') +
                '</div>' +
                '<div class="nf-nb-result-info">' +
                '<strong>' + escHtml(m.name) + '</strong>' +
                '<span>' + escHtml(m.genres) + '</span>' +
                '</div>' +
                '<button class="nf-nb-play-btn" aria-label="Play ' + escHtml(m.name) + '">' +
                '<svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12"><polygon points="5 3 19 12 5 21 5 3"/></svg>' +
                '</button>';

            row.addEventListener('click', function (e) {
                const isPlay = e.target.closest('.nf-nb-play-btn');
                closeSearch();
                if (isPlay) {
                    if (window.nfOpenPlayer) window.nfOpenPlayer(m.name);
                } else {
                    m.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    m.card.focus();
                }
            });
            row.addEventListener('keydown', function (e) { if (e.key === 'Enter') this.click(); });
            searchResults.appendChild(row);
        });

        searchResults.classList.add('dropdown-open');
    });

    /* =========================================================
       2. SIGN-IN MODAL
       ========================================================= */
    // Open
    const signinBtn = document.getElementById('signin-btn');
    if (signinBtn) signinBtn.addEventListener('click', function (e) { e.preventDefault(); openModal('signin-modal'); });

    const signoutBtn = document.getElementById('sign-out');
    if (signoutBtn) signoutBtn.addEventListener('click', function (e) { e.preventDefault(); openModal('signin-modal'); });

    // Close
    document.getElementById('signin-modal-close').addEventListener('click', function () { closeModal('signin-modal'); });
    document.getElementById('signin-modal').addEventListener('click', function (e) { if (e.target === this) closeModal('signin-modal'); });

    // Form submit
    document.getElementById('signin-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const email = document.getElementById('si-email').value.trim();
        const pass = document.getElementById('si-pass').value.trim();
        const btn = document.getElementById('si-submit-btn');
        if (!email || !pass) { showToastGlobal('Please fill in all fields'); return; }

        btn.textContent = 'Signing in…';
        btn.disabled = true;
        setTimeout(function () {
            closeModal('signin-modal');
            showToastGlobal('✓ Signed in as ' + email);
            // Update Sign In btn to show profile name
            if (signinBtn) signinBtn.textContent = 'My Account';
            btn.textContent = 'Sign In';
            btn.disabled = false;
        }, 1500);
    });

    // Sign-up redirect
    document.getElementById('si-join').addEventListener('click', function (e) {
        e.preventDefault();
        closeModal('signin-modal');
        document.getElementById('hero-email').focus();
        document.getElementById('hero-section').scrollIntoView({ behavior: 'smooth' });
    });

    /* =========================================================
       3. MOVIE DETAIL MODAL
       ========================================================= */
    // Open from "More Info" button on cards
    document.addEventListener('click', function (e) {
        const infoBtn = e.target.closest('.card__action-btn--info');
        if (!infoBtn) return;
        e.stopPropagation();
        openDetailModal(infoBtn.closest('.card'));
    });

    function openDetailModal(card) {
        if (!card) return;
        const title = card.querySelector('.card__name')?.textContent || 'Unknown';
        const meta = card.querySelector('.card__meta')?.innerHTML || '';
        const genres = card.querySelector('.card__genres')?.textContent || '';
        const color = card.style.getPropertyValue('--card-color') || '#222';
        const bg = card.querySelector('.card__inner')?.style.backgroundImage || '';
        const progress = card.querySelector('.card__progress-fill');

        const descriptions = {
            'Stranger Things': 'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces, and one very strange little girl.',
            'Wednesday': 'Smart, sarcastic and a little dead inside, Wednesday Addams investigates a murder spree while making new friends — and enemies — at Nevermore Academy.',
            'Squid Game': 'Hundreds of cash-strapped players accept a strange invitation to compete in children\'s games. Inside, a tempting prize awaits — with deadly high stakes.',
            'Breaking Bad': 'A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine to secure his family\'s future.',
            'Dark': 'A family saga with a supernatural twist, set in a German town where the disappearance of two young children exposes the double lives and fractured relationships among four families.',
            'Money Heist': 'Eight thieves take hostages and lock themselves in the Royal Mint of Spain as a criminal mastermind manipulates the police to carry out his plan.',
        };

        document.getElementById('detail-title').textContent = title;
        document.getElementById('detail-meta').innerHTML = meta;
        document.getElementById('detail-desc').textContent = descriptions[title] || 'An acclaimed ' + genres.split('·')[0].trim() + ' series that has captivated audiences worldwide with its gripping storyline and compelling characters.';
        document.getElementById('detail-genres').textContent = '🎬 ' + genres;

        const hero = document.getElementById('detail-hero');
        hero.style.background = color;
        if (bg) {
            hero.style.backgroundImage = bg;
            hero.style.backgroundSize = 'cover';
            hero.style.backgroundPosition = 'center';
        }

        // Sync add-to-list state
        const myList = getMyList();
        const addBtn = document.getElementById('detail-add-btn');
        syncAddBtn(addBtn, myList.includes(title));
        addBtn.dataset.title = title;

        openModal('detail-modal');

        // Play btn
        document.getElementById('detail-play-btn').onclick = function () {
            closeModal('detail-modal');
            showToastGlobal('▶ Now playing: ' + title);
        };
        // Like btn
        const likeBtn = document.getElementById('detail-like-btn');
        likeBtn.dataset.liked = 'false';
        likeBtn.querySelector('svg').setAttribute('fill', 'none');
        likeBtn.onclick = function () {
            const liked = this.dataset.liked === 'true';
            this.dataset.liked = !liked;
            this.querySelector('svg').setAttribute('fill', liked ? 'none' : 'currentColor');
            showToastGlobal(liked ? 'Rating removed' : '👍 Rated: Loved it!');
        };
    }

    // Detail modal add-to-list
    document.getElementById('detail-add-btn').addEventListener('click', function () {
        const title = this.dataset.title;
        if (!title) return;
        const list = getMyList();
        const inList = list.includes(title);
        if (inList) { setMyList(list.filter(t => t !== title)); }
        else { setMyList([...list, title]); }
        syncAddBtn(this, !inList);
        showToastGlobal(inList ? '− Removed: ' + title : '✓ Added to My List: ' + title);
        syncAllAddBtns(title, !inList);
    });

    /* =========================================================
       4. MY LIST — localStorage persistence
       ========================================================= */
    function getMyList() { try { return JSON.parse(localStorage.getItem('nf_mylist') || '[]'); } catch (e) { return []; } }
    function setMyList(arr) { try { localStorage.setItem('nf_mylist', JSON.stringify(arr)); } catch (e) { } }

    function syncAddBtn(btn, added) {
        if (!btn) return;
        btn.dataset.added = added;
        const iconAdd = btn.querySelector('.icon-add');
        const iconCheck = btn.querySelector('.icon-check');
        if (iconAdd) iconAdd.style.display = added ? 'none' : '';
        if (iconCheck) iconCheck.style.display = added ? '' : 'none';
        btn.classList.toggle('card__action-btn--active', added);
    }

    function syncAllAddBtns(title, added) {
        document.querySelectorAll('.card').forEach(function (card) {
            if ((card.querySelector('.card__name')?.textContent || '') === title) {
                const btn = card.querySelector('.card__action-btn--add');
                if (btn) syncAddBtn(btn, added);
            }
        });
    }

    // Restore My List state on load
    (function restoreMyList() {
        const list = getMyList();
        if (!list.length) return;
        document.querySelectorAll('.card').forEach(function (card) {
            const name = card.querySelector('.card__name')?.textContent || '';
            if (list.includes(name)) {
                const btn = card.querySelector('.card__action-btn--add');
                if (btn) syncAddBtn(btn, true);
            }
        });
    }());

    // Override card add button to also persist
    document.addEventListener('click', function (e) {
        const btn = e.target.closest('.card__action-btn--add');
        if (!btn) return;
        const title = btn.closest('.card')?.querySelector('.card__name')?.textContent || '';
        if (!title) return;
        const list = getMyList();
        const inList = list.includes(title);
        setMyList(inList ? list.filter(t => t !== title) : [...list, title]);
        syncAllAddBtns(title, !inList);
    });

    /* =========================================================
       5. NOTIFICATIONS DROPDOWN
       ========================================================= */
    const notifPanel = document.getElementById('notif-panel');
    const notifBtn = document.getElementById('notifications-btn');
    const notifBadge = document.querySelector('.navbar__bell-badge');

    if (notifBtn) {
        notifBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            const isOpen = notifPanel.hidden;
            notifPanel.hidden = !isOpen;
        });
    }

    document.getElementById('notif-mark-all').addEventListener('click', function () {
        document.querySelectorAll('.nf-notif-item--unread').forEach(function (el) {
            el.classList.remove('nf-notif-item--unread');
        });
        document.querySelectorAll('.nf-notif-dot').forEach(function (el) { el.style.opacity = '0'; });
        if (notifBadge) notifBadge.style.display = 'none';
        showToastGlobal('✓ All notifications marked as read');
        notifPanel.hidden = true;
    });

    document.addEventListener('click', function (e) {
        if (!notifPanel.contains(e.target) && e.target !== notifBtn) {
            notifPanel.hidden = true;
        }
    });

    /* =========================================================
       6. NAV LINKS — active highlight on scroll + anchor jump
       ========================================================= */
    const navLinks = document.querySelectorAll('.navbar__nav-link, .navbar__dropdown-link');

    // Map nav labels to section IDs
    const navMap = {
        'home': 'hero-section',
        'tv shows': 'row-new',
        'movies': 'row-picks',
        'new & popular': 'row-trending',
        'my list': 'row-continue',
        'browse by languages': 'footer-cta',
    };

    navLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const key = this.textContent.trim().toLowerCase();
            const targetId = navMap[key];
            if (targetId) {
                const el = document.getElementById(targetId);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            // Update active class
            navLinks.forEach(l => l.classList.remove('navbar__nav-link--active'));
            this.classList.add('navbar__nav-link--active');
        });
    });

    // Logo → scroll to top
    const logoLink = document.getElementById('logo-link');
    if (logoLink) logoLink.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // Kids link
    const kidsLink = document.getElementById('kids-link');
    if (kidsLink) kidsLink.addEventListener('click', function (e) { e.preventDefault(); showToastGlobal('🧒 Netflix Kids is available with your membership!'); });

    // Hero "More Info" btn → open Stranger Things detail
    const moreInfoBtn = document.getElementById('more-info-btn');
    if (moreInfoBtn) {
        moreInfoBtn.addEventListener('click', function () {
            const card = document.getElementById('card-t1');
            if (card) openDetailModal(card);
        });
    }

    // Hero "Play" btn
    const playBtn = document.getElementById('play-btn');
    if (playBtn) playBtn.addEventListener('click', function () { showToastGlobal('▶ Now playing: Stranger Things S4 E1'); });

    /* =========================================================
       HELPERS
       ========================================================= */
    function openModal(id) {
        const m = document.getElementById(id);
        if (!m) return;
        m.hidden = false;
        document.body.style.overflow = 'hidden';
        setTimeout(() => m.classList.add('nf-modal-backdrop--open'), 10);
    }

    function closeModal(id) {
        const m = document.getElementById(id);
        if (!m) return;
        m.classList.remove('nf-modal-backdrop--open');
        setTimeout(function () { m.hidden = true; document.body.style.overflow = ''; }, 250);
    }

    function escHtml(str) {
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // Global toast (reuses existing showToast if available)
    function showToastGlobal(msg) {
        let t = document.getElementById('nf-toast');
        if (!t) { t = document.createElement('div'); t.id = 'nf-toast'; document.body.appendChild(t); }
        t.textContent = msg;
        t.classList.remove('nf-toast--hide');
        t.classList.add('nf-toast--show');
        clearTimeout(window._toastTimer);
        window._toastTimer = setTimeout(function () {
            t.classList.remove('nf-toast--show');
            t.classList.add('nf-toast--hide');
        }, 2800);
    }

}());

/* ============================================================
   VIDEO PLAYER — opens YouTube trailer on any Play click
   ============================================================ */
(function () {
    'use strict';

    // YouTube trailer IDs for each show
    const trailers = {
        'Stranger Things': 'b9EkMc79ZSU',
        'Wednesday': 'Di310T_q64k',
        'The Witcher': 'ndl1W4ltcmg',
        'Bridgerton': 'gpv7ayf_tyE',
        'Squid Game': 'oqxAJKy0ii4',
        'Ozark': 'lbPKCsAjqyk',
        'You': 'jPEYpryMp2s',
        'Black Mirror': 'jDiYGjbFnpE',
        'The Crown': 'JWtnJjn6ng0',
        'Peaky Blinders': 'oVzVdvGIC7U',
        'Dark': 'rrwycJ08PSA',
        'Mindhunter': 'lKPFkFPCOMSMGvKeMHVlWCQ0kBu',
        'Breaking Bad': 'HhesaQXLuRY',
        'Narcos': 'xl8zdCY-abw',
        'Money Heist': 'mHsgOOBcqAQ',
        'Altered Carbon': '9J-F1A5OEus',
        'Cobra Kai': 'xKOaSSCFJTY',
        'Lupin': 'ga0iTWXCGa0',
        'Haunting of Hill House': 'pqeTQWmrMjg',
        'Daredevil': 'nP2A5RjBMH0',
        'Succession': 'OrmjOU7KoMo',
    };

    // Default fallback trailer (Big Buck Bunny — free)
    const DEFAULT_VIDEO = 'https://www.w3schools.com/html/mov_bbb.mp4';

    // Inject player modal once
    document.body.insertAdjacentHTML('beforeend', `
    <div class="nf-player-backdrop" id="player-backdrop" hidden>
      <div class="nf-player-modal" id="player-modal">
        <div class="nf-player-header">
          <div class="nf-player-title" id="player-title">Now Playing</div>
          <button class="nf-player-close" id="player-close" aria-label="Close player">&#10005;</button>
        </div>
        <div class="nf-player-frame" id="player-frame"></div>
      </div>
    </div>
  `);

    const backdrop = document.getElementById('player-backdrop');
    const frame = document.getElementById('player-frame');
    const titleEl = document.getElementById('player-title');

    document.getElementById('player-close').addEventListener('click', closePlayer);
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closePlayer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePlayer(); });

    function openPlayer(title) {
        const BBB_EMBED = 'https://video.blender.org/videos/embed/dmhvQNzwBnrWy1iYzVv5g7?autoplay=1&warningTitle=0&peertubeLink=0';
        const BBB_MP4 = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

        // ── YouTube video map ──
        const ytVideos = {
            'Wednesday': 'agveMsfnMsw',
        };

        titleEl.textContent = '▶  ' + (title || 'Now Playing');

        if (ytVideos[title]) {
            // ★ YouTube embed for mapped titles ★
            const ytId = ytVideos[title];
            frame.innerHTML =
                '<iframe src="https://www.youtube.com/embed/' + ytId + '?autoplay=1&rel=0&modestbranding=1" ' +
                'style="width:100%;height:100%;border:none;display:block;background:#000" ' +
                'allow="autoplay; encrypted-media; fullscreen" allowfullscreen>' +
                '</iframe>';
            backdrop.hidden = false;
            document.body.style.overflow = 'hidden';

        } else if (title === 'Big Buck Bunny') {
            // ★ Blender PeerTube embed ★
            frame.innerHTML =
                '<iframe src="' + BBB_EMBED + '" ' +
                'style="width:100%;height:100%;border:none;display:block;background:#000" ' +
                'allowfullscreen sandbox="allow-same-origin allow-scripts allow-popups">' +
                '</iframe>';
            backdrop.hidden = false;
            document.body.style.overflow = 'hidden';

        } else {
            // All other cards → free MP4 demo
            frame.innerHTML =
                '<video id="demo-video" src="' + BBB_MP4 + '" autoplay controls ' +
                'style="width:100%;height:100%;background:#000;display:block;outline:none" ' +
                'playsinline>' +
                '</video>';
            backdrop.hidden = false;
            document.body.style.overflow = 'hidden';
            setTimeout(function () {
                var vid = document.getElementById('demo-video');
                if (vid) {
                    vid.play().catch(function () { });
                    var req = vid.requestFullscreen || vid.webkitRequestFullscreen || vid.mozRequestFullScreen;
                    if (req) req.call(vid);
                }
            }, 200);
        }
    }


    function closePlayer() {

        backdrop.hidden = true;
        frame.innerHTML = ''; // stop video
        document.body.style.overflow = '';
    }

    // Intercept ALL play actions
    document.addEventListener('click', function (e) {
        // Card play action button
        const playBtn = e.target.closest('.card__action-btn--play');
        if (playBtn) {
            e.stopPropagation();
            const title = playBtn.closest('.card')?.querySelector('.card__name')?.textContent || '';
            openPlayer(title);
            return;
        }

        // Detail modal play button
        if (e.target.closest('#detail-play-btn')) {
            const title = document.getElementById('detail-title')?.textContent || '';
            // close detail first
            const detail = document.getElementById('detail-modal');
            if (detail) { detail.classList.remove('nf-modal-backdrop--open'); detail.hidden = true; document.body.style.overflow = ''; }
            openPlayer(title);
            return;
        }

        // Hero play button
        if (e.target.closest('#play-btn')) {
            openPlayer('Stranger Things');
            return;
        }

        // Search result click
        if (e.target.closest('.nf-search-result-item')) {
            // handled by search JS — will open detail or player
            return;
        }

        // Whole card click (not action buttons)
        const card = e.target.closest('.card');
        if (card && !e.target.closest('.card__actions')) {
            const title = card.querySelector('.card__name')?.textContent || '';
            openPlayer(title);
        }
    });

    // Expose so search result can call it
    window.nfOpenPlayer = openPlayer;

}());