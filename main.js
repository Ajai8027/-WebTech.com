/**
 * WebCraft Studio - Main JavaScript
 * Version: 1.0.0
 * Author: WebCraft Studio
 */

'use strict';

/* ============================================
   UTILITY FUNCTIONS
============================================ */

/**
 * Select single element
 */
const $ = (selector) => document.querySelector(selector);

/**
 * Select all elements
 */
const $$ = (selector) => document.querySelectorAll(selector);

/**
 * Throttle function
 */
const throttle = (fn, delay) => {
    let lastTime = 0;
    return (...args) => {
        const now = Date.now();
        if (now - lastTime >= delay) {
            lastTime = now;
            fn(...args);
        }
    };
};

/* ============================================
   PRELOADER
============================================ */
const initPreloader = () => {
    const preloader = $('#preloader');
    if (!preloader) return;

    window.addEventListener('load', () => {
        setTimeout(() => {
            preloader.classList.add('hidden');
            document.body.style.overflow = '';
        }, 800);
    });

    // Prevent scroll during loading
    document.body.style.overflow = 'hidden';
};

/* ============================================
   STICKY HEADER
============================================ */
const initStickyHeader = () => {
    const header = $('#header');
    if (!header) return;

    const onScroll = throttle(() => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }, 50);

    window.addEventListener('scroll', onScroll, { passive: true });
};

/* ============================================
   MOBILE NAVIGATION
============================================ */
const initMobileNav = () => {
    const hamburger = $('#hamburger');
    const navLinks = $('#navLinks');
    const navLinkItems = $$('.nav-link');
    let overlay = null;

    if (!hamburger || !navLinks) return;

    // Create overlay
    overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed; inset: 0; background: rgba(0,0,0,0.5);
        z-index: 998; opacity: 0; visibility: hidden;
        transition: all 0.3s ease; backdrop-filter: blur(4px);
    `;
    document.body.appendChild(overlay);

    const openMenu = () => {
        hamburger.classList.add('active');
        navLinks.classList.add('open');
        overlay.style.opacity = '1';
        overlay.style.visibility = 'visible';
        document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
        overlay.style.opacity = '0';
        overlay.style.visibility = 'hidden';
        document.body.style.overflow = '';
    };

    hamburger.addEventListener('click', () => {
        if (navLinks.classList.contains('open')) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    overlay.addEventListener('click', closeMenu);

    navLinkItems.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Close on resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeMenu();
    });
};

/* ============================================
   ACTIVE NAV LINK (SCROLL SPY)
============================================ */
const initScrollSpy = () => {
    const sections = $$('section[id]');
    const navLinks = $$('.nav-link');

    const onScroll = throttle(() => {
        const scrollPos = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, 100);

    window.addEventListener('scroll', onScroll, { passive: true });
};

/* ============================================
   SMOOTH SCROLLING
============================================ */
const initSmoothScroll = () => {
    $$('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;

            const target = $(targetId);
            if (!target) return;

            e.preventDefault();

            const headerHeight = $('#header')?.offsetHeight || 80;
            const targetPos = target.offsetTop - headerHeight;

            window.scrollTo({
                top: targetPos,
                behavior: 'smooth'
            });
        });
    });
};

/* ============================================
   ANIMATED COUNTER
============================================ */
const initCounters = () => {
    const counters = $$('[data-count]');
    if (!counters.length) return;

    const animateCounter = (el, target) => {
        const duration = 2000;
        const start = 0;
        const increment = target / (duration / 16);
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            el.textContent = Math.floor(current).toLocaleString();
        }, 16);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                const target = parseInt(entry.target.getAttribute('data-count'));
                animateCounter(entry.target, target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
};

/* ============================================
   AOS-LIKE SCROLL ANIMATIONS
============================================ */
const initScrollAnimations = () => {
    const animatedElements = $$('[data-aos]');
    if (!animatedElements.length) return;

    const getDelay = (el) => {
        const delay = el.getAttribute('data-aos-delay');
        return delay ? parseInt(delay) : 0;
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = getDelay(entry.target);
                setTimeout(() => {
                    entry.target.classList.add('aos-animate');
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => observer.observe(el));
};

/* ============================================
   TESTIMONIALS SLIDER
============================================ */
const initTestimonialsSlider = () => {
    const track = $('#testimonialsTrack');
    const prevBtn = $('#prevBtn');
    const nextBtn = $('#nextBtn');
    const dotsContainer = $('#sliderDots');

    if (!track || !prevBtn || !nextBtn || !dotsContainer) return;

    const cards = track.querySelectorAll('.testimonial-card');
    let currentIndex = 0;
    let autoPlayInterval;
    let touchStartX = 0;
    let touchEndX = 0;

    // Create dots
    cards.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = `slider-dot ${i === 0 ? 'active' : ''}`;
        dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    });

    const updateSlider = () => {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        // Update dots
        dotsContainer.querySelectorAll('.slider-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    };

    const goToSlide = (index) => {
        currentIndex = index;
        if (currentIndex < 0) currentIndex = cards.length - 1;
        if (currentIndex >= cards.length) currentIndex = 0;
        updateSlider();
    };

    const nextSlide = () => goToSlide(currentIndex + 1);
    const prevSlide = () => goToSlide(currentIndex - 1);

    prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoPlay();
    });

    nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoPlay();
    });

    // Touch/Swipe Support
    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) nextSlide();
            else prevSlide();
        }
        resetAutoPlay();
    }, { passive: true });

    // Auto Play
    const startAutoPlay = () => {
        autoPlayInterval = setInterval(nextSlide, 5000);
    };

    const resetAutoPlay = () => {
        clearInterval(autoPlayInterval);
        startAutoPlay();
    };

    startAutoPlay();

    // Pause on hover
    track.addEventListener('mouseenter', () => clearInterval(autoPlayInterval));
    track.addEventListener('mouseleave', () => startAutoPlay());
};

/* ============================================
   PORTFOLIO FILTER
============================================ */
const initPortfolioFilter = () => {
    const filterBtns = $$('.filter-btn');
    const portfolioCards = $$('.portfolio-card');

    if (!filterBtns.length || !portfolioCards.length) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            portfolioCards.forEach(card => {
                const category = card.getAttribute('data-category');

                if (filter === 'all' || category === filter) {
                    card.style.display = '';
                    card.style.animation = 'fadeIn 0.4s ease both';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
};

/* ============================================
   CONTACT FORM VALIDATION
============================================ */
const initContactForm = () => {
    const form = $('#contactForm');
    if (!form) return;

    const submitBtn = $('#submitBtn');
    const formSuccess = $('#formSuccess');

    const validators = {
        firstName: (val) => val.trim().length >= 2 ? '' : 'First name must be at least 2 characters',
        lastName: (val) => val.trim().length >= 2 ? '' : 'Last name must be at least 2 characters',
        email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : 'Please enter a valid email address',
        message: (val) => val.trim().length >= 10 ? '' : 'Message must be at least 10 characters'
    };

    const showError = (field, message) => {
        const group = field.closest('.form-group');
        const errorEl = group?.querySelector('.form-error');
        if (!group || !errorEl) return;

        field.classList.add('error');
        errorEl.textContent = message;
        errorEl.classList.add('show');
    };

    const clearError = (field) => {
        const group = field.closest('.form-group');
        const errorEl = group?.querySelector('.form-error');
        if (!group || !errorEl) return;

        field.classList.remove('error');
        errorEl.textContent = '';
        errorEl.classList.remove('show');
    };

    // Real-time validation
    form.querySelectorAll('input, textarea').forEach(field => {
        field.addEventListener('blur', () => {
            const validator = validators[field.name];
            if (validator) {
                const error = validator(field.value);
                if (error) {
                    showError(field, error);
                } else {
                    clearError(field);
                }
            }
        });

        field.addEventListener('input', () => {
            clearError(field);
        });
    });

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let isValid = true;

        // Validate all fields
        Object.entries(validators).forEach(([fieldName, validator]) => {
            const field = form.querySelector(`[name="${fieldName}"]`);
            if (!field) return;

            const error = validator(field.value);
            if (error) {
                showError(field, error);
                isValid = false;
            } else {
                clearError(field);
            }
        });

        if (!isValid) return;

        // Simulate form submission
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Sending...</span>';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.8';

        setTimeout(() => {
            submitBtn.innerHTML = '<span>Send Message</span><i class="fas fa-paper-plane"></i>';
            submitBtn.disabled = false;
            submitBtn.style.opacity = '';

            formSuccess.classList.add('show');
            form.reset();

            setTimeout(() => {
                formSuccess.classList.remove('show');
            }, 5000);
        }, 1800);
    });
};

/* ============================================
   BACK TO TOP BUTTON
============================================ */
const initBackToTop = () => {
    const btn = $('#backToTop');
    if (!btn) return;

    const onScroll = throttle(() => {
        if (window.scrollY > 400) {
            btn.classList.add('show');
        } else {
            btn.classList.remove('show');
        }
    }, 100);

    window.addEventListener('scroll', onScroll, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
};

/* ============================================
   COOKIE NOTICE
============================================ */
const initCookieNotice = () => {
    const notice = $('#cookieNotice');
    const acceptBtn = $('#acceptCookies');
    const declineBtn = $('#declineCookies');

    if (!notice || !acceptBtn || !declineBtn) return;

    // Check if already accepted
    if (localStorage.getItem('cookieConsent')) return;

    // Show after delay
    setTimeout(() => {
        notice.classList.add('show');
    }, 2000);

    const hideCookie = (accepted) => {
        notice.style.transform = 'translateY(200%)';
        setTimeout(() => notice.remove(), 500);
        if (accepted) {
            localStorage.setItem('cookieConsent', 'accepted');
        } else {
            localStorage.setItem('cookieConsent', 'declined');
        }
    };

    acceptBtn.addEventListener('click', () => hideCookie(true));
    declineBtn.addEventListener('click', () => hideCookie(false));
};

/* ============================================
   NEWSLETTER FORM
============================================ */
const initNewsletterForm = () => {
    const form = $('#newsletterForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const input = form.querySelector('input[type="email"]');
        const btn = form.querySelector('button');

        if (!input.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
            input.style.borderColor = '#fc8181';
            setTimeout(() => { input.style.borderColor = ''; }, 2000);
            return;
        }

        btn.innerHTML = '<i class="fas fa-check"></i>';
        btn.style.background = 'linear-gradient(135deg, #48bb78, #38a169)';
        input.value = 'Thanks for subscribing!';
        input.disabled = true;

        setTimeout(() => {
            input.value = '';
            input.disabled = false;
            btn.innerHTML = '<i class="fas fa-arrow-right"></i>';
            btn.style.background = '';
        }, 3000);
    });
};

/* ============================================
   PARALLAX EFFECT (Subtle)
============================================ */
const initParallax = () => {
    const shapes = $$('.shape');
    if (!shapes.length) return;

    const onScroll = throttle(() => {
        const scrollY = window.scrollY;

        shapes.forEach((shape, i) => {
            const speed = (i + 1) * 0.1;
            shape.style.transform = `translateY(${scrollY * speed}px) rotate(${scrollY * speed * 0.1}deg)`;
        });
    }, 16);

    window.addEventListener('scroll', onScroll, { passive: true });
};

/* ============================================
   HOVER TILT EFFECT ON CARDS
============================================ */
const initCardTilt = () => {
    const cards = $$('.service-card, .portfolio-card, .pricing-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const deltaX = (e.clientX - centerX) / (rect.width / 2);
            const deltaY = (e.clientY - centerY) / (rect.height / 2);

            const tiltX = deltaY * 3;
            const tiltY = -deltaX * 3;

            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(4px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.transition = 'transform 0.5s ease';
        });

        card.addEventListener('mouseenter', () => {
            card.style.transition = 'transform 0.1s ease';
        });
    });
};

/* ============================================
   TYPING ANIMATION (Hero Title)
============================================ */
const initTypingAnimation = () => {
    const badge = $('.hero-badge span');
    if (!badge) return;

    const texts = [
        'Award-Winning Design Agency',
        'Building Digital Experiences',
        'Transforming Businesses Online'
    ];

    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 80;

    const type = () => {
        const currentText = texts[textIndex];

        if (isDeleting) {
            badge.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 40;
        } else {
            badge.textContent = currentText.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 80;
        }

        if (!isDeleting && charIndex === currentText.length) {
            typingSpeed = 2000; // Pause at end
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex = (textIndex + 1) % texts.length;
            typingSpeed = 400; // Pause before next
        }

        setTimeout(type, typingSpeed);
    };

    // Start after preloader
    setTimeout(type, 1500);
};

/* ============================================
   REVEAL CHART BARS ON SCROLL
============================================ */
const initChartBars = () => {
    const chartBars = $$('.chart-bar');
    if (!chartBars.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Heights are already set inline, just trigger animation
                entry.target.style.animation = 'growBar 1s ease both';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    // Add CSS animation for chart bars
    const style = document.createElement('style');
    style.textContent = `
        @keyframes growBar {
            from { transform: scaleY(0); transform-origin: bottom; }
            to { transform: scaleY(1); transform-origin: bottom; }
        }
    `;
    document.head.appendChild(style);

    chartBars.forEach(bar => {
        bar.style.transformOrigin = 'bottom';
        bar.style.transform = 'scaleY(0)';
        observer.observe(bar);
    });
};

/* ============================================
   PAGE CURSOR (Desktop Only)
============================================ */
const initCustomCursor = () => {
    if (window.innerWidth < 1024) return;

    const cursor = document.createElement('div');
    const cursorDot = document.createElement('div');

    cursor.style.cssText = `
        position: fixed; width: 36px; height: 36px;
        border: 2px solid rgba(102, 126, 234, 0.4); border-radius: 50%;
        pointer-events: none; z-index: 9998; transition: transform 0.15s ease, opacity 0.3s ease;
        top: 0; left: 0; transform: translate(-50%, -50%);
    `;

    cursorDot.style.cssText = `
        position: fixed; width: 6px; height: 6px;
        background: var(--primary); border-radius: 50%;
        pointer-events: none; z-index: 9999;
        top: 0; left: 0; transform: translate(-50%, -50%);
        transition: width 0.2s, height 0.2s;
    `;

    document.body.appendChild(cursor);
    document.body.appendChild(cursorDot);

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        cursorDot.style.left = e.clientX + 'px';
        cursorDot.style.top = e.clientY + 'px';
    });

    document.addEventListener('mousedown', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(0.8)';
    });

    document.addEventListener('mouseup', () => {
        cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    });

    // Scale on hoverable elements
    const hoverables = $$('a, button, .service-card, .portfolio-card, .filter-btn, .slider-btn');

    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
            cursor.style.background = 'rgba(102, 126, 234, 0.08)';
        });

        el.addEventListener('mouseleave', () => {
            cursor.style.transform = 'translate(-50%, -50%) scale(1)';
            cursor.style.background = 'transparent';
        });
    });
};

/* ============================================
   NUMBERS FORMATTING
============================================ */
const formatNumbers = () => {
    $$('.stat-number').forEach(el => {
        const count = parseInt(el.getAttribute('data-count'));
        if (!isNaN(count)) {
            el.textContent = '0';
        }
    });
};

/* ============================================
   INTERSECTION OBSERVER FOR FEATURE ITEMS
============================================ */
const initFeatureItemsAnimation = () => {
    const featureItems = $$('.feature-item');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateX(0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    featureItems.forEach((item, i) => {
        item.style.opacity = '0';
        item.style.transform = 'translateX(-30px)';
        item.style.transitionDelay = `${i * 0.1}s`;
        observer.observe(item);
    });
};

/* ============================================
   INITIALIZE ALL MODULES
============================================ */
const init = () => {
    // Core functionality
    initPreloader();
    initStickyHeader();
    initMobileNav();
    initScrollSpy();
    initSmoothScroll();

    // Animations & Visual
    initScrollAnimations();
    initCounters();
    initParallax();
    initCardTilt();
    initChartBars();
    initFeatureItemsAnimation();

    // Interactive Components
    initTestimonialsSlider();
    initPortfolioFilter();

    // Forms
    initContactForm();
    initNewsletterForm();

    // UI Components
    initBackToTop();
    initCookieNotice();

    // Enhanced UX
    initTypingAnimation();
    initCustomCursor();

    // Format numbers
    formatNumbers();

    console.log('%cWebCraft Studio 🚀', 'color: #667eea; font-size: 16px; font-weight: bold;');
    console.log('%cPremium Website loaded successfully!', 'color: #764ba2; font-size: 12px;');
};

/* ============================================
   DOM READY
============================================ */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

/* ============================================
   HANDLE RESIZE
============================================ */
window.addEventListener('resize', throttle(() => {
    // Re-init cursor on resize
    const cursors = document.querySelectorAll('[style*="border-radius: 50%"][style*="position: fixed"]');
    if (window.innerWidth < 1024) {
        cursors.forEach(c => c.remove());
    }
}, 300));