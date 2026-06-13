(function () {
    var menuButton = document.querySelector('[data-menu-toggle]');
    var mobileMenu = document.querySelector('[data-mobile-menu]');
    if (menuButton && mobileMenu) {
        menuButton.addEventListener('click', function () {
            mobileMenu.classList.toggle('is-open');
        });
    }

    var hero = document.querySelector('[data-hero]');
    if (hero) {
        var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
        var prev = hero.querySelector('[data-hero-prev]');
        var next = hero.querySelector('[data-hero-next]');
        var current = 0;
        var timer = null;

        function showSlide(index) {
            if (!slides.length) {
                return;
            }
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('active', slideIndex === current);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('active', dotIndex === current);
            });
        }

        function restart() {
            if (timer) {
                clearInterval(timer);
            }
            timer = setInterval(function () {
                showSlide(current + 1);
            }, 5200);
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                showSlide(Number(dot.getAttribute('data-hero-dot')) || 0);
                restart();
            });
        });

        if (prev) {
            prev.addEventListener('click', function () {
                showSlide(current - 1);
                restart();
            });
        }

        if (next) {
            next.addEventListener('click', function () {
                showSlide(current + 1);
                restart();
            });
        }

        showSlide(0);
        restart();
    }

    var filterInput = document.querySelector('.movie-filter-input');
    var filterSelect = document.querySelector('.movie-filter-select');
    var cards = Array.prototype.slice.call(document.querySelectorAll('.card-item'));

    function applyFilter() {
        var keyword = filterInput ? filterInput.value.trim().toLowerCase() : '';
        var type = filterSelect ? filterSelect.value.trim().toLowerCase() : '';

        cards.forEach(function (card) {
            var haystack = (card.getAttribute('data-search') || '').toLowerCase();
            var cardType = (card.getAttribute('data-type') || '').toLowerCase();
            var matchesKeyword = !keyword || haystack.indexOf(keyword) !== -1;
            var matchesType = !type || cardType.indexOf(type) !== -1;
            card.classList.toggle('is-hidden', !(matchesKeyword && matchesType));
        });
    }

    if (filterInput) {
        filterInput.addEventListener('input', applyFilter);
    }

    if (filterSelect) {
        filterSelect.addEventListener('change', applyFilter);
    }

    var shell = document.querySelector('[data-player-shell]');
    var video = shell ? shell.querySelector('video') : null;
    var startButton = shell ? shell.querySelector('[data-player-start]') : null;
    var status = shell ? shell.querySelector('[data-player-status]') : null;

    if (shell && video) {
        var source = video.getAttribute('data-video-url') || '';
        var hlsPlayer = null;

        function setStatus(text) {
            if (status) {
                status.textContent = text || '';
            }
        }

        function attachSource() {
            if (!source) {
                setStatus('视频暂时无法播放，请稍后重试。');
                return;
            }

            if (window.Hls && window.Hls.isSupported()) {
                hlsPlayer = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 90
                });
                hlsPlayer.loadSource(source);
                hlsPlayer.attachMedia(video);
                hlsPlayer.on(window.Hls.Events.MANIFEST_PARSED, function () {
                    setStatus('');
                });
                hlsPlayer.on(window.Hls.Events.ERROR, function (event, data) {
                    if (data && data.fatal) {
                        setStatus('视频暂时无法播放，请稍后重试。');
                    }
                });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = source;
            } else {
                setStatus('视频暂时无法播放，请稍后重试。');
            }
        }

        function playVideo() {
            attachSourceOnce();
            var promise = video.play();
            if (promise && typeof promise.catch === 'function') {
                promise.catch(function () {
                    setStatus('点击播放按钮即可继续观看。');
                });
            }
        }

        var sourceAttached = false;

        function attachSourceOnce() {
            if (!sourceAttached) {
                attachSource();
                sourceAttached = true;
            }
        }

        if (startButton) {
            startButton.addEventListener('click', playVideo);
        }

        video.addEventListener('play', function () {
            shell.classList.add('is-playing');
            setStatus('');
        });

        video.addEventListener('pause', function () {
            shell.classList.remove('is-playing');
        });

        video.addEventListener('ended', function () {
            shell.classList.remove('is-playing');
        });

        video.addEventListener('click', function () {
            attachSourceOnce();
        });

        attachSourceOnce();
    }
}());
