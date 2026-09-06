document.addEventListener('DOMContentLoaded', () => {
    // Initialize Feather Icons
    feather.replace();

    // ─── Lenis Smooth Scroll ──────────────────────────────
    let lenis = null;
    try {
        lenis = new Lenis({
            duration: 1.2,
            easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            gestureDirection: 'vertical',
            smooth: true,
            smoothTouch: false,
            touchMultiplier: 2,
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    } catch (e) {
        console.warn('Lenis failed to initialize:', e.message);
    }

    // ─── Custom Cursor: dot + ring ────────────────────────
    const cursorDot  = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');

    // Only on mouse devices
    if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
        let mx = window.innerWidth  / 2;  // real mouse X
        let my = window.innerHeight / 2;  // real mouse Y
        let rx = mx, ry = my;             // ring lerped position

        // Track mouse
        document.addEventListener('mousemove', e => {
            mx = e.clientX;
            my = e.clientY;
            // Dot snaps immediately via CSS left/top
            cursorDot.style.left = mx + 'px';
            cursorDot.style.top  = my + 'px';
        });

        // Hide when leaving / entering window
        document.addEventListener('mouseleave', () => document.body.classList.add('cursor-out'));
        document.addEventListener('mouseenter', () => document.body.classList.remove('cursor-out'));

        // Lerp ring to mouse position each frame
        function animateCursor() {
            rx += (mx - rx) * 0.12;
            ry += (my - ry) * 0.12;
            cursorRing.style.left = rx + 'px';
            cursorRing.style.top  = ry + 'px';
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Expand ring on hoverable elements, but hide it over buttons.
        const hoverable = document.querySelectorAll('a, .project-card');
        hoverable.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });

        const buttons = document.querySelectorAll('button, .btn');
        buttons.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('cursor-button'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-button'));
        });
    }

    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Navigation Toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navLinksContainer = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links a');

    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navLinksContainer.classList.toggle('active');

            // Toggle icon between menu and x
            const icon = navToggle.querySelector('i');
            if (navLinksContainer.classList.contains('active')) {
                icon.setAttribute('data-feather', 'x');
            } else {
                icon.setAttribute('data-feather', 'menu');
            }
            feather.replace();
        });
    }

    // Close mobile menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinksContainer.classList.remove('active');
            const icon = navToggle.querySelector('i');
            icon.setAttribute('data-feather', 'menu');
            feather.replace();
        });
    });

    // Scroll Reveal Animation (Intersection Observer)
    const revealElements = document.querySelectorAll('.reveal');

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            }
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // Smooth Scrolling for anchor links — via Lenis
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                if (lenis) {
                    lenis.scrollTo(targetElement, { offset: -80 });
                } else {
                    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });

    // Card Stacking Scroll Effect
    const cards = document.querySelectorAll('.project-card');
    // We wrap the callback in requestAnimationFrame for performance
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                cards.forEach((card, index) => {
                    if (index < cards.length - 1) {
                        const nextCard = cards[index + 1];
                        const nextRect = nextCard.getBoundingClientRect();

                        // Target where the next card sticks
                        const nextTargetTop = 100 + ((index + 1) * 20);

                        // How far from stacking is the next card?
                        const maxDist = window.innerHeight * 0.6; // Start effect when it's 60% of viewport down
                        let distance = nextRect.top - nextTargetTop;

                        if (distance < 0) distance = 0;
                        if (distance > maxDist) distance = maxDist;

                        // Progress from 0 (far) to 1 (stacked)
                        let progress = 1 - (distance / maxDist);

                        // Shrink by up to 6% and darken by up to 40%
                        let scale = 1 - (progress * 0.06);
                        let opacity = 1 - (progress * 0.4);

                        card.style.transform = `scale(${scale})`;
                        card.style.opacity = opacity;
                        // Keep z-index in order just in case
                    }
                });
                ticking = false;
            });
            ticking = true;
        }
    });
});
