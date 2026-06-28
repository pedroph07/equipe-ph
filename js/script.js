document.addEventListener('DOMContentLoaded', () => {
    
    // Force scroll to top on reload/refresh
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    
    // Clear hash on reload to prevent browser jumping to anchor targets (like CTA or FAQ)
    if (window.location.hash) {
        history.replaceState("", document.title, window.location.pathname + window.location.search);
    }
    
    window.scrollTo(0, 0);
    
    window.addEventListener('load', () => {
        setTimeout(() => {
            window.scrollTo(0, 0);
        }, 100); // 100ms delay to intercept late browser rendering jumps
    });

    // ==========================================================================
    // 1. NAVBAR SCROLL EFFECT & MOBILE MENU
    // ==========================================================================
    const navbar = document.getElementById('main-navbar');
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Add scroll class
    window.addEventListener('scroll', () => {
        if (window.scrollY > 30) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Toggle Mobile Hamburger Menu
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // ==========================================================================
    // 2. SCROLL REVEAL ANIMATION (INTERSECTION OBSERVER)
    // ==========================================================================
    const fadeUpElements = document.querySelectorAll('.fade-up-element');
    
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        root: null,
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
    });

    fadeUpElements.forEach(element => {
        revealObserver.observe(element);
    });

    // ==========================================================================
    // 3. ANIMATED METRICS COUNTERS (Equipe metrics)
    // ==========================================================================
    const metricsContainer = document.getElementById('metrics-container');
    const metricNumbers = document.querySelectorAll('.metric-number');
    let countersStarted = false;

    const startCounters = () => {
        metricNumbers.forEach(counter => {
            const targetVal = parseFloat(counter.getAttribute('data-val'));
            const isFloat = targetVal % 1 !== 0;
            const duration = 2000; // ms
            const frameDuration = 1000 / 60; // 60fps
            const totalFrames = Math.round(duration / frameDuration);
            let frame = 0;

            const animateCounter = () => {
                frame++;
                const progress = frame / totalFrames;
                const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
                const currentVal = targetVal * easeProgress;

                if (isFloat) {
                    counter.innerText = currentVal.toFixed(1);
                } else {
                    counter.innerText = Math.floor(currentVal);
                }

                if (frame < totalFrames) {
                    requestAnimationFrame(animateCounter);
                } else {
                    counter.innerText = isFloat ? targetVal.toFixed(1) : targetVal;
                }
            };

            animateCounter();
        });
    };

    const metricsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersStarted) {
                countersStarted = true;
                startCounters();
                metricsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    if (metricsContainer) {
        metricsObserver.observe(metricsContainer);
    }

    // ==========================================================================
    // 4. FAQ ACCORDION INTERACTION
    // ==========================================================================
    const faqTriggers = document.querySelectorAll('.faq-trigger');

    faqTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const parent = trigger.parentElement;
            const content = trigger.nextElementSibling;
            const isOpen = parent.classList.contains('active');

            // Collapse all other items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
                item.querySelector('.faq-content').style.maxHeight = '0';
                item.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
            });

            // Toggle current item
            if (!isOpen) {
                parent.classList.add('active');
                content.style.maxHeight = content.scrollHeight + 'px';
                trigger.setAttribute('aria-expanded', 'true');
            } else {
                parent.classList.remove('active');
                content.style.maxHeight = '0';
                trigger.setAttribute('aria-expanded', 'false');
            }
        });
    });

    // ==========================================================================
    // 5. INTERACTIVE SPOTLIGHT HOVER FOR CARDS (Vercel Style)
    // ==========================================================================
    const hoverCards = document.querySelectorAll('.benefit-card, .sub-card, .proof-card');

    hoverCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // ==========================================================================
    // 6. SWIPABLE/DRAGGABLE CREATOR PHONE CAROUSEL (AUTO-SLIDESHOW)
    // ==========================================================================
    const carousel = document.getElementById('creator-carousel');
    const track = document.getElementById('carousel-track');
    const indicators = document.querySelectorAll('.carousel-indicators .indicator');
    
    if (carousel && track) {
        let startX = 0;
        let currentX = 0;
        let isDragging = false;
        let currentSlide = 0;
        const slideCount = 11;
        let autoPlayTimer = null;

        const updateCarouselPosition = () => {
            track.style.transform = `translateX(-${currentSlide * 100}%)`;
            indicators.forEach((ind, i) => {
                if (i === currentSlide) {
                    ind.classList.add('active');
                    ind.style.opacity = '1';
                } else {
                    ind.classList.remove('active');
                    ind.style.opacity = '0.4';
                }
            });
        };

        const startAutoPlay = () => {
            stopAutoPlay();
            autoPlayTimer = setInterval(() => {
                currentSlide = (currentSlide + 1) % slideCount;
                track.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
                updateCarouselPosition();
            }, 5000);
        };

        const stopAutoPlay = () => {
            if (autoPlayTimer) {
                clearInterval(autoPlayTimer);
                autoPlayTimer = null;
            }
        };

        const handleStart = (clientX) => {
            stopAutoPlay();
            startX = clientX;
            isDragging = true;
            track.style.transition = 'none';
        };

        const handleMove = (clientX) => {
            if (!isDragging) return;
            currentX = clientX;
            const diffX = currentX - startX;
            const offset = -currentSlide * carousel.clientWidth + diffX;
            track.style.transform = `translateX(${offset}px)`;
        };

        const handleEnd = () => {
            if (!isDragging) return;
            isDragging = false;
            track.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
            
            const diffX = currentX - startX;
            const threshold = carousel.clientWidth / 5; // 20% width threshold to swipe

            if (diffX < -threshold && currentSlide < slideCount - 1) {
                currentSlide++;
            } else if (diffX > threshold && currentSlide > 0) {
                currentSlide--;
            }
            updateCarouselPosition();
            startAutoPlay();
        };

        // Start autoplay initially
        startAutoPlay();

        // Mouse Events
        carousel.addEventListener('mousedown', (e) => {
            handleStart(e.clientX);
            e.preventDefault();
        });

        window.addEventListener('mousemove', (e) => {
            handleMove(e.clientX);
        });

        window.addEventListener('mouseup', () => {
            handleEnd();
        });

        // Touch Events
        carousel.addEventListener('touchstart', (e) => {
            handleStart(e.touches[0].clientX);
        });

        carousel.addEventListener('touchmove', (e) => {
            handleMove(e.touches[0].clientX);
        });

        carousel.addEventListener('touchend', () => {
            handleEnd();
        });
    }

    // ==========================================================================
    // 7. DOTTED SURFACE INTERACTIVE SPOTLIGHT
    // ==========================================================================
    const spotlight = document.getElementById('bg-spotlight');
    if (spotlight) {
        window.addEventListener('mousemove', (e) => {
            spotlight.style.setProperty('--mouse-x', `${e.clientX}px`);
            spotlight.style.setProperty('--mouse-y', `${e.clientY}px`);
        });
    }

    // ==========================================================================
    // 8. REMOVE SPLINE WATERMARK & HIDE GROUND/FLOOR OBJECTS
    // ==========================================================================
    const splineViewer = document.querySelector('spline-viewer');
    if (splineViewer) {
        // Function to hide floor meshes inside the Spline App
        const hideGroundObjects = () => {
            try {
                if (typeof splineViewer.getSplineApp !== 'function') {
                    return;
                }
                const app = splineViewer.getSplineApp();
                if (!app) {
                    return;
                }
                
                // 1. Recursive search using Three.js scene tree traversal
                const scene = app.scene;
                if (scene && typeof scene.traverse === 'function') {
                    scene.traverse(obj => {
                        if (!obj.name) return;
                        const name = obj.name.toLowerCase();
                        
                        const floorKeywords = [
                            'plane', 'floor', 'ground', 'bg', 'background', 
                            'grid', 'stage', 'chão', 'chao', 'plano', 'rectangle', 
                            'studio', 'backdrop', 'shadow', 'environment', 
                            'env', 'base', 'desk', 'table', 'floor shadow',
                            'shadow receiver', 'light shadow', 'floor_shadow',
                            'platform', 'pedestal', 'reflection', 'reflections',
                            'mirror', 'mat', 'plate'
                        ];
                        
                        const shouldHide = floorKeywords.some(kw => name.includes(kw)) && 
                                           !name.includes('robot') && 
                                           !name.includes('whobee') && 
                                           !name.includes('cube') && 
                                           !name.includes('cubo');
                        
                        if (shouldHide) {
                            if (obj.visible !== false) {
                                obj.visible = false;
                                console.log("Successfully hid nested Spline object:", obj.name);
                            }
                        }
                    });
                }
                
                // 2. Direct search fallback using findObjectByName
                const commonFloorNames = [
                    'Plane', 'Plane 1', 'Plane 2', 'Rectangle', 'Rectangle 1', 'Rectangle 2',
                    'Floor', 'Floor 1', 'Ground', 'Background', 'Bg', 'Base', 'Studio', 'Backdrop',
                    'Shadow Receiver', 'floor', 'plane', 'rectangle', 'chao', 'chão'
                ];
                commonFloorNames.forEach(n => {
                    try {
                        const obj = app.findObjectByName(n);
                        if (obj && !n.toLowerCase().includes('cube') && !n.toLowerCase().includes('robot')) {
                            if (obj.visible !== false) {
                                obj.visible = false;
                                console.log("Successfully hid object by name search:", n);
                            }
                        }
                    } catch(e) {}
                });
            } catch (err) {
                console.error("Error in hideGroundObjects:", err);
            }
        };

        splineViewer.addEventListener('load-complete', () => {
            const shadow = splineViewer.shadowRoot;
            if (shadow) {
                const logo = shadow.querySelector('#logo');
                if (logo) logo.style.display = 'none';
            }
            hideGroundObjects();
        });
        
        const watermarkInterval = setInterval(() => {
            const shadow = splineViewer.shadowRoot;
            if (shadow) {
                const logo = shadow.querySelector('#logo');
                if (logo) {
                    logo.style.display = 'none';
                }
            }
            hideGroundObjects();
        }, 100);

        setTimeout(() => clearInterval(watermarkInterval), 10000);
    }

});
