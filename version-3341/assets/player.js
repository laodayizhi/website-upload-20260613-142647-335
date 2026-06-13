(function () {
  window.initMoviePlayer = function (videoId, sourceUrl) {
    var video = document.getElementById(videoId);
    if (!video || !sourceUrl) {
      return;
    }

    var shell = video.closest('.player-shell');
    var startButton = shell ? shell.querySelector('[data-player-start]') : null;
    var hls = null;
    var attached = false;

    function attachSource() {
      if (attached) {
        return;
      }
      attached = true;

      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = sourceUrl;
        return;
      }

      if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(sourceUrl);
        hls.attachMedia(video);
        hls.on(window.Hls.Events.ERROR, function (event, data) {
          if (data && data.fatal) {
            try {
              hls.destroy();
            } catch (error) {}
            hls = null;
            attached = false;
          }
        });
        return;
      }

      video.src = sourceUrl;
    }

    function hideStart() {
      if (startButton) {
        startButton.hidden = true;
      }
    }

    function showStart() {
      if (startButton && video.paused && video.currentTime === 0) {
        startButton.hidden = false;
      }
    }

    function startPlay() {
      attachSource();
      var playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(hideStart).catch(showStart);
      } else {
        hideStart();
      }
    }

    attachSource();

    if (startButton) {
      startButton.addEventListener('click', startPlay);
    }

    video.addEventListener('click', function () {
      if (video.paused) {
        startPlay();
      }
    });

    video.addEventListener('playing', hideStart);
    video.addEventListener('pause', showStart);
    video.addEventListener('ended', showStart);
  };
})();
