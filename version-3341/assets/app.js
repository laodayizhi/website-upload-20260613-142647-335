(function () {
  var menuButton = document.querySelector('[data-menu-button]');
  var mobilePanel = document.querySelector('[data-mobile-panel]');

  if (menuButton && mobilePanel) {
    menuButton.addEventListener('click', function () {
      mobilePanel.classList.toggle('open');
    });
  }

  document.querySelectorAll('[data-site-search]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = form.querySelector('input[name="q"]');
      var query = input ? input.value.trim() : '';
      var suffix = query ? '?q=' + encodeURIComponent(query) : '';
      window.location.href = './search.html' + suffix;
    });
  });

  var carousel = document.querySelector('[data-hero-carousel]');
  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll('[data-hero-dot]'));
    var current = 0;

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

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showSlide(Number(dot.getAttribute('data-hero-dot')) || 0);
      });
    });

    if (slides.length > 1) {
      setInterval(function () {
        showSlide(current + 1);
      }, 5200);
    }
  }

  var filterInput = document.querySelector('[data-filter-input]');
  var searchList = document.querySelector('[data-search-list]');
  if (filterInput && searchList) {
    var cards = Array.prototype.slice.call(searchList.querySelectorAll('[data-movie-card]'));
    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get('q') || '';

    function normalize(value) {
      return String(value || '').toLowerCase().replace(/\s+/g, '');
    }

    function applyFilter(value) {
      var query = normalize(value);
      cards.forEach(function (card) {
        var haystack = normalize(card.getAttribute('data-search'));
        card.style.display = !query || haystack.indexOf(query) !== -1 ? '' : 'none';
      });
    }

    if (initialQuery) {
      filterInput.value = initialQuery;
      applyFilter(initialQuery);
    }

    filterInput.addEventListener('input', function () {
      applyFilter(filterInput.value);
    });

    document.querySelectorAll('[data-filter-chip]').forEach(function (button) {
      button.addEventListener('click', function () {
        var value = button.getAttribute('data-filter-chip') || '';
        document.querySelectorAll('[data-filter-chip]').forEach(function (item) {
          item.classList.remove('active');
        });
        button.classList.add('active');
        filterInput.value = value === '全部' ? '' : value;
        applyFilter(filterInput.value);
      });
    });
  }
})();
