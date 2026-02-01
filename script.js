(function() {
  'use strict';

  if (typeof window.__app === 'undefined') {
    window.__app = {};
  }

  var app = window.__app;

  function debounce(func, wait) {
    var timeout;
    return function() {
      var context = this;
      var args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function() {
        func.apply(context, args);
      }, wait);
    };
  }

  function throttle(func, limit) {
    var inThrottle;
    return function() {
      var args = arguments;
      var context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(function() {
          inThrottle = false;
        }, limit);
      }
    };
  }

  function initBurgerMenu() {
    if (app.burgerInitialized) return;
    app.burgerInitialized = true;

    var toggle = document.querySelector('.c-nav__toggle, .navbar-toggler');
    var navCollapse = document.querySelector('.navbar-collapse');
    var navLinks = document.querySelectorAll('.nav-link');
    var body = document.body;

    if (!toggle || !navCollapse) return;

    function openMenu() {
      navCollapse.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
      var firstLink = navCollapse.querySelector('a, button');
      if (firstLink) {
        setTimeout(function() {
          firstLink.focus();
        }, 100);
      }
    }

    function closeMenu() {
      navCollapse.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    function isMenuOpen() {
      return navCollapse.classList.contains('show');
    }

    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      if (isMenuOpen()) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isMenuOpen()) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', function(e) {
      if (isMenuOpen() && !navCollapse.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function() {
        if (isMenuOpen()) {
          closeMenu();
        }
      });
    }

    var focusableElements = navCollapse.querySelectorAll('a, button');
    if (focusableElements.length > 0) {
      navCollapse.addEventListener('keydown', function(e) {
        if (!isMenuOpen()) return;
        var firstElement = focusableElements[0];
        var lastElement = focusableElements[focusableElements.length - 1];

        if (e.key === 'Tab') {
          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              e.preventDefault();
              lastElement.focus();
            }
          } else {
            if (document.activeElement === lastElement) {
              e.preventDefault();
              firstElement.focus();
            }
          }
        }
      });
    }

    window.addEventListener('resize', debounce(function() {
      if (window.innerWidth >= 768 && isMenuOpen()) {
        closeMenu();
      }
    }, 150));
  }

  function initSmoothScroll() {
    if (app.smoothScrollInitialized) return;
    app.smoothScrollInitialized = true;

    document.addEventListener('click', function(e) {
      var target = e.target;
      while (target && target.tagName !== 'A') {
        target = target.parentElement;
      }

      if (!target) return;

      var href = target.getAttribute('href');
      if (!href || !href.startsWith('#') || href === '#' || href === '#!') return;

      var sectionId = href.substring(1);
      var section = document.getElementById(sectionId);

      if (section) {
        e.preventDefault();

        var header = document.querySelector('.l-header, header');
        var offset = header ? header.offsetHeight : 80;
        var targetPosition = section.getBoundingClientRect().top + window.pageYOffset - offset;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  }

  function initScrollSpy() {
    if (app.scrollSpyInitialized) return;
    app.scrollSpyInitialized = true;

    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    function updateActiveLink() {
      var scrollPosition = window.pageYOffset + 100;

      sections.forEach(function(section) {
        var sectionTop = section.offsetTop;
        var sectionHeight = section.offsetHeight;
        var sectionId = section.getAttribute('id');

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          navLinks.forEach(function(link) {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
            if (link.getAttribute('href') === '#' + sectionId) {
              link.classList.add('active');
              link.setAttribute('aria-current', 'page');
            }
          });
        }
      });
    }

    window.addEventListener('scroll', throttle(updateActiveLink, 150));
    updateActiveLink();
  }

  function initActiveMenuState() {
    if (app.activeMenuInitialized) return;
    app.activeMenuInitialized = true;

    var currentPath = window.location.pathname;
    var navLinks = document.querySelectorAll('.nav-link');

    for (var i = 0; i < navLinks.length; i++) {
      var link = navLinks[i];
      var linkHref = link.getAttribute('href');
      
      link.removeAttribute('aria-current');
      link.classList.remove('active');

      if (!linkHref || linkHref.startsWith('#')) continue;

      if (linkHref === currentPath || 
          (currentPath === '/' && linkHref === '/index.html') ||
          (currentPath === '/index.html' && linkHref === '/')) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      }
    }
  }

  function initImages() {
    if (app.imagesInitialized) return;
    app.imagesInitialized = true;

    var images = document.querySelectorAll('img');

    for (var i = 0; i < images.length; i++) {
      var img = images[i];

      if (!img.hasAttribute('loading') && 
          !img.classList.contains('c-logo__img') && 
          !img.hasAttribute('data-critical')) {
        img.setAttribute('loading', 'lazy');
      }

      img.addEventListener('error', function(e) {
        var failedImg = e.target;
        var svg = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23e9ecef"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%236c757d" font-family="sans-serif" font-size="18"%3EObrazok nie je dostupný%3C/text%3E%3C/svg%3E';
        failedImg.src = svg;
      });
    }
  }

  function initForms() {
    if (app.formsInitialized) return;
    app.formsInitialized = true;

    var contactForm = document.querySelector('form.c-form');
    var careerForm = document.querySelector('form.needs-validation');

    app.notify = function(message, type) {
      var container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.setAttribute('role', 'region');
        container.setAttribute('aria-live', 'polite');
        document.body.appendChild(container);
      }

      var toast = document.createElement('div');
      toast.className = 'alert alert-' + (type || 'info') + ' alert-dismissible fade show';
      toast.setAttribute('role', 'alert');
      toast.innerHTML = message + '<button type="button" class="btn-close" aria-label="Zavrieť"></button>';
      
      var closeBtn = toast.querySelector('.btn-close');
      closeBtn.addEventListener('click', function() {
        toast.classList.remove('show');
        setTimeout(function() {
          if (container.contains(toast)) {
            container.removeChild(toast);
          }
        }, 150);
      });

      container.appendChild(toast);

      setTimeout(function() {
        toast.classList.remove('show');
        setTimeout(function() {
          if (container.contains(toast)) {
            container.removeChild(toast);
          }
        }, 150);
      }, 5000);
    };

    function validateField(field) {
      var value = field.value.trim();
      var type = field.type;
      var name = field.name;
      var errorMsg = '';

      if (field.hasAttribute('required') && !value) {
        errorMsg = 'Toto pole je povinné';
      } else if (type === 'email' && value) {
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          errorMsg = 'Zadajte platnú emailovú adresu';
        }
      } else if (type === 'tel' && value) {
        var phoneRegex = /^[\+\(\)\d\s\-]{9,20}$/;
        if (!phoneRegex.test(value)) {
          errorMsg = 'Zadajte platné telefónne číslo';
        }
      } else if (name === 'name' || name === 'firstName' || name === 'lastName') {
        if (value && value.length < 2) {
          errorMsg = 'Meno musí obsahovať aspoň 2 znaky';
        }
        var nameRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/;
        if (value && !nameRegex.test(value)) {
          errorMsg = 'Meno obsahuje nepovolené znaky';
        }
      } else if (name === 'message' && value && value.length < 10) {
        errorMsg = 'Správa musí obsahovať aspoň 10 znakov';
      } else if (type === 'checkbox' && field.hasAttribute('required') && !field.checked) {
        errorMsg = 'Toto pole je povinné';
      }

      var feedbackEl = field.parentElement.querySelector('.invalid-feedback');
      if (errorMsg) {
        field.classList.add('is-invalid');
        if (feedbackEl) {
          feedbackEl.textContent = errorMsg;
        } else {
          feedbackEl = document.createElement('div');
          feedbackEl.className = 'invalid-feedback';
          feedbackEl.textContent = errorMsg;
          field.parentElement.appendChild(feedbackEl);
        }
        return false;
      } else {
        field.classList.remove('is-invalid');
        if (feedbackEl) {
          feedbackEl.textContent = '';
        }
        return true;
      }
    }

    function handleFormSubmit(e) {
      e.preventDefault();
      e.stopPropagation();

      var form = e.target;
      var submitBtn = form.querySelector('button[type="submit"]');
      var fields = form.querySelectorAll('input[required], textarea[required], select[required]');
      var isValid = true;

      for (var i = 0; i < fields.length; i++) {
        if (!validateField(fields[i])) {
          isValid = false;
        }
      }

      if (!isValid) {
        form.classList.add('was-validated');
        app.notify('Prosím, skontrolujte povinné polia', 'danger');
        return false;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        var originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Odosielanie...';
      }

      setTimeout(function() {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
        
        app.notify('Formulár bol úspešne odoslaný!', 'success');
        
        setTimeout(function() {
          window.location.href = '/thank_you.html';
        }, 1500);
      }, 1000);
    }

    if (contactForm) {
      contactForm.addEventListener('submit', handleFormSubmit);
      
      var contactFields = contactForm.querySelectorAll('input, textarea, select');
      for (var i = 0; i < contactFields.length; i++) {
        contactFields[i].addEventListener('blur', function() {
          validateField(this);
        });
      }
    }

    if (careerForm) {
      careerForm.addEventListener('submit', handleFormSubmit);
      
      var careerFields = careerForm.querySelectorAll('input, textarea, select');
      for (var j = 0; j < careerFields.length; j++) {
        careerFields[j].addEventListener('blur', function() {
          validateField(this);
        });
      }
    }
  }

  function initScrollToTop() {
    if (app.scrollToTopInitialized) return;
    app.scrollToTopInitialized = true;

    var scrollBtn = document.createElement('button');
    scrollBtn.className = 'scroll-to-top';
    scrollBtn.setAttribute('aria-label', 'Späť hore');
    scrollBtn.innerHTML = '↑';
    scrollBtn.style.cssText = 'position:fixed;bottom:20px;right:20px;width:50px;height:50px;border-radius:50%;background:var(--color-primary);color:white;border:none;cursor:pointer;opacity:0;transition:opacity 0.3s;z-index:1000;font-size:24px;';
    
    document.body.appendChild(scrollBtn);

    function toggleButton() {
      if (window.pageYOffset > 300) {
        scrollBtn.style.opacity = '1';
      } else {
        scrollBtn.style.opacity = '0';
      }
    }

    scrollBtn.addEventListener('click', function() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    window.addEventListener('scroll', throttle(toggleButton, 150));
    toggleButton();
  }

  function initPrivacyModal() {
    if (app.privacyModalInitialized) return;
    app.privacyModalInitialized = true;

    var privacyLinks = document.querySelectorAll('a[href*="privacy"], a[href*="Privacy"]');
    
    for (var i = 0; i < privacyLinks.length; i++) {
      var link = privacyLinks[i];
      var href = link.getAttribute('href');
      
      if (href && !href.startsWith('#') && (href.includes('privacy') || href.includes('Privacy'))) {
        continue;
      }
    }
  }

  function initCarousel() {
    if (app.carouselInitialized) return;
    app.carouselInitialized = true;

    var carousel = document.querySelector('.carousel');
    if (!carousel) return;

    var items = carousel.querySelectorAll('.carousel-item');
    var prevBtn = carousel.querySelector('.carousel-control-prev');
    var nextBtn = carousel.querySelector('.carousel-control-next');
    var indicators = carousel.querySelectorAll('.carousel-indicators button');
    
    var currentIndex = 0;
    var autoPlayInterval = 5000;
    var autoPlay;

    function showSlide(index) {
      items.forEach(function(item) {
        item.classList.remove('active');
      });
      indicators.forEach(function(indicator) {
        indicator.classList.remove('active');
        indicator.removeAttribute('aria-current');
      });

      if (index >= items.length) {
        currentIndex = 0;
      } else if (index < 0) {
        currentIndex = items.length - 1;
      } else {
        currentIndex = index;
      }

      items[currentIndex].classList.add('active');
      indicators[currentIndex].classList.add('active');
      indicators[currentIndex].setAttribute('aria-current', 'true');
    }

    function nextSlide() {
      showSlide(currentIndex + 1);
    }

    function prevSlide() {
      showSlide(currentIndex - 1);
    }

    function startAutoPlay() {
      autoPlay = setInterval(nextSlide, autoPlayInterval);
    }

    function stopAutoPlay() {
      clearInterval(autoPlay);
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function() {
        stopAutoPlay();
        nextSlide();
        startAutoPlay();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function() {
        stopAutoPlay();
        prevSlide();
        startAutoPlay();
      });
    }

    indicators.forEach(function(indicator, index) {
      indicator.addEventListener('click', function() {
        stopAutoPlay();
        showSlide(index);
        startAutoPlay();
      });
    });

    carousel.addEventListener('mouseenter', stopAutoPlay);
    carousel.addEventListener('mouseleave', startAutoPlay);

    startAutoPlay();
  }

  app.init = function() {
    initBurgerMenu();
    initSmoothScroll();
    initScrollSpy();
    initActiveMenuState();
    initImages();
    initForms();
    initScrollToTop();
    initPrivacyModal();
    initCarousel();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init);
  } else {
    app.init();
  }

})();
