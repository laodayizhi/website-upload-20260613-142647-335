(function () {
    function qs(selector, root) {
        return (root || document).querySelector(selector);
    }

    function qsa(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    var navToggle = qs('[data-nav-toggle]');
    var mobileNav = qs('[data-mobile-nav]');
    if (navToggle && mobileNav) {
        navToggle.addEventListener('click', function () {
            mobileNav.classList.toggle('open');
        });
    }

    qsa('img').forEach(function (image) {
        image.addEventListener('error', function () {
            image.style.display = 'none';
            if (image.parentElement) {
                image.parentElement.classList.add('no-cover');
            }
        }, { once: true });
    });

    var hero = qs('[data-hero-carousel]');
    if (hero) {
        var slides = qsa('[data-hero-slide]', hero);
        var dots = qsa('[data-hero-dot]', hero);
        var index = 0;
        var timer = null;

        function showSlide(next) {
            if (!slides.length) {
                return;
            }
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }

        function startTimer() {
            if (slides.length < 2) {
                return;
            }
            clearInterval(timer);
            timer = setInterval(function () {
                showSlide(index + 1);
            }, 5200);
        }

        qsa('[data-hero-prev]', hero).forEach(function (button) {
            button.addEventListener('click', function () {
                showSlide(index - 1);
                startTimer();
            });
        });

        qsa('[data-hero-next]', hero).forEach(function (button) {
            button.addEventListener('click', function () {
                showSlide(index + 1);
                startTimer();
            });
        });

        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                showSlide(i);
                startTimer();
            });
        });

        showSlide(0);
        startTimer();
    }

    function normalize(value) {
        return String(value || '').trim().toLowerCase();
    }

    function setupFilters() {
        var form = qs('[data-filter-form]');
        var grid = qs('[data-filter-grid]');
        if (!form || !grid) {
            return;
        }

        var queryInput = qs('[data-filter-query]', form);
        var typeSelect = qs('[data-filter-type]', form);
        var categorySelect = qs('[data-filter-category]', form);
        var yearSelect = qs('[data-filter-year]', form);
        var noResults = qs('[data-no-results]');
        var cards = qsa('[data-card]', grid);
        var params = new URLSearchParams(window.location.search);
        var initialQuery = params.get('q');

        if (initialQuery && queryInput) {
            queryInput.value = initialQuery;
        }

        function matches(card) {
            var query = normalize(queryInput ? queryInput.value : '');
            var type = normalize(typeSelect ? typeSelect.value : '');
            var category = normalize(categorySelect ? categorySelect.value : '');
            var year = normalize(yearSelect ? yearSelect.value : '');
            var haystack = normalize([
                card.getAttribute('data-title'),
                card.getAttribute('data-region'),
                card.getAttribute('data-type'),
                card.getAttribute('data-year'),
                card.getAttribute('data-genre'),
                card.getAttribute('data-tags'),
                card.getAttribute('data-category')
            ].join(' '));

            if (query && haystack.indexOf(query) === -1) {
                return false;
            }
            if (type && normalize(card.getAttribute('data-type')) !== type) {
                return false;
            }
            if (category && normalize(card.getAttribute('data-category')) !== category) {
                return false;
            }
            if (year && normalize(card.getAttribute('data-year')) !== year) {
                return false;
            }
            return true;
        }

        function applyFilters() {
            var shown = 0;
            cards.forEach(function (card) {
                var ok = matches(card);
                card.hidden = !ok;
                if (ok) {
                    shown += 1;
                }
            });
            if (noResults) {
                noResults.classList.toggle('show', shown === 0);
            }
        }

        qsa('input, select', form).forEach(function (control) {
            control.addEventListener('input', applyFilters);
            control.addEventListener('change', applyFilters);
        });
        applyFilters();
    }

    setupFilters();

    function startPlayer(shell) {
        if (!shell || shell.classList.contains('is-playing')) {
            return;
        }
        var video = qs('video', shell);
        if (!video) {
            return;
        }
        var src = video.getAttribute('data-video-src');
        if (!src) {
            return;
        }
        shell.classList.add('is-playing');
        if (window.Hls && window.Hls.isSupported()) {
            var hls = new window.Hls({ enableWorker: true });
            hls.loadSource(src);
            hls.attachMedia(video);
            hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                video.play().catch(function () {});
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = src;
            video.play().catch(function () {});
        } else {
            video.src = src;
            video.play().catch(function () {});
        }
    }

    qsa('[data-player]').forEach(function (shell) {
        var overlay = qs('.player-overlay', shell);
        if (overlay) {
            overlay.addEventListener('click', function (event) {
                event.preventDefault();
                startPlayer(shell);
            });
        }
        shell.addEventListener('click', function (event) {
            if (event.target && event.target.tagName && event.target.tagName.toLowerCase() === 'video') {
                return;
            }
            startPlayer(shell);
        });
    });
})();
