document.addEventListener('DOMContentLoaded', () => {

    /* ======================================================
       CUSTOM CURSOR
    ====================================================== */
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');

    if (cursorDot && cursorOutline) {
        let mouseX = 0, mouseY = 0;
        let outlineX = 0, outlineY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursorDot.style.left = mouseX + 'px';
            cursorDot.style.top = mouseY + 'px';
        });

        function animateOutline() {
            outlineX += (mouseX - outlineX) * 0.14;
            outlineY += (mouseY - outlineY) * 0.14;
            cursorOutline.style.left = outlineX + 'px';
            cursorOutline.style.top = outlineY + 'px';
            requestAnimationFrame(animateOutline);
        }
        animateOutline();
    }

    /* ======================================================
       HEADER — scroll behavior
    ====================================================== */
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 60) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }, { passive: true });

    /* ======================================================
       MOBILE MENU
    ====================================================== */
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', () => {
            const isOpen = mobileMenu.style.display === 'block';
            mobileMenu.style.display = isOpen ? 'none' : 'block';
        });

        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.style.display = 'none';
            });
        });
    }

    /* ======================================================
       CAROUSEL
    ====================================================== */
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const progressBar = document.querySelector('.hero-progress-bar');

    if (!slides.length) return;

    let currentSlide = 0;
    const SLIDE_DURATION = 6000; // ms
    let carouselTimer;
    let progressTimer;
    let progressStart;

    function showSlide(index) {
        // Bounds check
        if (index >= slides.length) index = 0;
        if (index < 0) index = slides.length - 1;

        // Update slides
        slides[currentSlide].classList.remove('active');
        dots[currentSlide]?.classList.remove('active');

        currentSlide = index;

        slides[currentSlide].classList.add('active');
        dots[currentSlide]?.classList.add('active');

        // Reset progress bar
        if (progressBar) {
            progressBar.style.transition = 'none';
            progressBar.style.width = '0%';
            // Force reflow
            progressBar.getBoundingClientRect();
            progressBar.style.transition = `width ${SLIDE_DURATION}ms linear`;
            progressBar.style.width = '100%';
        }
    }

    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    function prevSlide() {
        showSlide(currentSlide - 1);
    }

    function startTimer() {
        carouselTimer = setInterval(nextSlide, SLIDE_DURATION);
    }

    function resetTimer() {
        clearInterval(carouselTimer);
        startTimer();
    }

    // Dot click
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            showSlide(i);
            resetTimer();
        });
    });

    // Arrow buttons
    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetTimer(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetTimer(); });

    // Touch/swipe support
    let touchStartX = 0;
    const carousel = document.querySelector('.hero-carousel');
    if (carousel) {
        carousel.addEventListener('touchstart', e => {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });

        carousel.addEventListener('touchend', e => {
            const delta = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(delta) > 50) {
                if (delta > 0) { nextSlide(); } else { prevSlide(); }
                resetTimer();
            }
        }, { passive: true });
    }

    // Keyboard navigation
    document.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { nextSlide(); resetTimer(); }
        if (e.key === 'ArrowLeft') { prevSlide(); resetTimer(); }
    });

    // Start carousel
    showSlide(0);
    startTimer();

    /* ======================================================
       SCROLL REVEAL — IntersectionObserver
    ====================================================== */
    const revealEls = document.querySelectorAll('.reveal, .news-card');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealEls.forEach(el => revealObserver.observe(el));

    /* ======================================================
       SMOOTH ANCHOR SCROLL
    ====================================================== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                const headerH = header?.offsetHeight || 80;
                const top = target.getBoundingClientRect().top + window.scrollY - headerH;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    /* ======================================================
       PILLAR CARDS — staggered entrance
    ====================================================== */
    const pillars = document.querySelectorAll('.pillar-card');
    const pillarObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                entry.target.style.transitionDelay = (i * 0.12) + 's';
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                pillarObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    pillars.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(28px)';
        el.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
        pillarObserver.observe(el);
    });

    /* ======================================================
       STATS — count-up animation
    ====================================================== */
    const statStrongs = document.querySelectorAll('.stat-item strong');

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Simple pulse animation
                entry.target.style.animation = 'statPulse 0.5s ease';
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    // Inject keyframe for stat pulse
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
        @keyframes statPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.12); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(styleSheet);

    statStrongs.forEach(el => statsObserver.observe(el));

    /* ======================================================
       SOCIAL LINKS — staggered entrance
    ====================================================== */
    const socialLinks = document.querySelectorAll('.social-link');
    const socialObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const links = entry.target.closest('.links-grid')?.querySelectorAll('.social-link') || [];
                links.forEach((link, i) => {
                    link.style.transitionDelay = (i * 0.055) + 's';
                    link.style.opacity = '1';
                    link.style.transform = 'translateY(0)';
                });
                socialObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    if (socialLinks.length) {
        socialLinks.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(16px)';
            el.style.transition = 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease';
        });
        socialObserver.observe(socialLinks[0]);
    }

});



/* ======================================================
       SUBPAGE GALLERY CAROUSEL (MINUSV)
    ====================================================== */
    const galSlides = document.querySelectorAll('.gallery-slide');
    const galPrev = document.getElementById('gal-prev');
    const galNext = document.getElementById('gal-next');

    if (galSlides.length > 0 && galPrev && galNext) {
        let currentGalSlide = 0;
        let galInterval;

        function showGallerySlide(index) {
            galSlides[currentGalSlide].classList.remove('active');
            
            if (index >= galSlides.length) currentGalSlide = 0;
            else if (index < 0) currentGalSlide = galSlides.length - 1;
            else currentGalSlide = index;
            
            galSlides[currentGalSlide].classList.add('active');
        }

        function nextGallerySlide() {
            showGallerySlide(currentGalSlide + 1);
        }

        galNext.addEventListener('click', () => {
            nextGallerySlide();
            resetGalInterval();
        });

        galPrev.addEventListener('click', () => {
            showGallerySlide(currentGalSlide - 1);
            resetGalInterval();
        });

        // Autoplay de la galería
        function startGalInterval() {
            galInterval = setInterval(nextGallerySlide, 4000); // Cambia cada 4 segundos
        }

        function resetGalInterval() {
            clearInterval(galInterval);
            startGalInterval();
        }

        startGalInterval(); // Iniciar automático
    }