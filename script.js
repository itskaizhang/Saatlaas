// Mouse hover over goat -> breathes flame
// document.getElementById('kid1-img').addEventListener('mouseenter', () => {
    // document.getElementById('kid1-img').style.display = 'none';
    // document.getElementById('kid2-img').style.display = 'inline';
// });

// document.getElementById('kid2-img').addEventListener('mouseleave', () => {
//     document.getElementById('kid2-img').style.display = 'none';
//     document.getElementById('kid1-img').style.display = 'inline';
// });


// Threshold for “transparent enough” (α ≤ 0.1)
const TRANSPARENCY_THRESHOLD = 0.999;

const container = document.querySelector(".image-container");
let isHoveringOpaque = false; 

(function() {
  const registry = [];

  // Note: The CanvasSettings object also has a willReadFrequently boolean.
  // When a CanvasSettings object's willReadFrequently is true, the user agent
  // may optimize the canvas for readback operations.
  //
  // We pass { willReadFrequently: true } to getContext so that reading pixels
  // back (via getImageData) is as efficient as possible.
  
  // 1) Gather every .clickable-transparency and build its off‑screen canvas:
  document.querySelectorAll('.clickable-transparency').forEach(el => {
    let src, natW, natH;

    if (el.tagName === 'IMG') {
      src  = el.src;
      natW = el.naturalWidth;
      natH = el.naturalHeight;
    } else {
      const bg = getComputedStyle(el).backgroundImage.match(/url\(([^)]+)\)/);
      if (!bg) return;
      src = bg[1].replace(/['"]/g,'');
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => {
      const w = natW || img.naturalWidth;
      const h = natH || img.naturalHeight;
      const canvas = document.createElement('canvas');
      canvas.width  = w;
      canvas.height = h;
      // create context optimized for frequent readbacks:
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      registry.push({ el, canvas, ctx });
    };
  });

  // 2) On every pointer/touch event, sample the pixel and toggle pointer-events:
    function hitTest(e) {
        const x = e.clientX, y = e.clientY;
        registry.forEach(({ el, canvas, ctx }) => {
        const r = el.getBoundingClientRect();
        if (x < r.left || x > r.right || y < r.top || y > r.bottom) {
            // outside → restore normal behavior
            el.style.pointerEvents = 'auto';
            return;
        }
        // inside → map to canvas pixels
        const px = Math.floor((x - r.left) * canvas.width  / r.width);
        const py = Math.floor((y - r.top ) * canvas.height / r.height);
        const alpha = ctx.getImageData(px, py, 1, 1).data[3] / 255;

        
        if (alpha <= TRANSPARENCY_THRESHOLD) {
            // el.style.pointerEvents = 'none';   // click falls through
            // Mouse is hovering over transparent pixel
            if (isHoveringOpaque) {
                isHoveringOpaque = false;
                onOpaqueLeave();
                console.log("transparent pixel");
            }
        } else {
            // el.style.pointerEvents = 'auto';   // click catches here
            // Mouse is hovering over a non-transparent pixel
            if (!isHoveringOpaque) {
                isHoveringOpaque = true;
                onOpaqueEnter(); 
                console.log("non-transparent pixel");
            }
        }
        });
    }

    // Changing goat states 
    function onOpaqueLeave() {
        document.getElementById('kid2-img')?.style.setProperty('display', 'none');
        document.getElementById('kid1-img')?.style.setProperty('display', 'inline');
    
        document.querySelector('.bio-placement')?.classList.remove('goat-hover');
    }
    
    function onOpaqueEnter() {
        document.getElementById('kid1-img')?.style.setProperty('display', 'none');
        document.getElementById('kid2-img')?.style.setProperty('display', 'inline');
    
        document.querySelector('.bio-placement')?.classList.add('goat-hover');
    }


  // 3) Use Pointer Events where supported (covers mouse/touch), else fall back:
  if (window.PointerEvent) {
    document.addEventListener('pointermove', hitTest, { passive: true });
    document.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;

        if (container.contains(e.target)) {
            isHoveringOpaque = !isHoveringOpaque;

            if (isHoveringOpaque) {
                onOpaqueEnter();
            } else {
                onOpaqueLeave();
            }
        } else if (isHoveringOpaque) {
            // Tap outside the goat to reset
            isHoveringOpaque = false;
            onOpaqueLeave();
        }
    });    
    
  } else {
    document.addEventListener('touchmove', hitTest, { passive: true });
    document.addEventListener('touchstart', hitTest, { passive: true });
  }
})();


// container.addEventListener('mousemove', () => {
//     console.log("mouse entered container");
//     container.addEventListener('mousemove', hitTest())
// });

// container.addEventListener('mouseleave', () => {
//     if (isHoveringOpaque) {
//         isHoveringOpaque = false;
//         onOpaqueLeave();
//     }
// });


// -------------------------------------------------------------------

// Bio: hovering select text replaces bio pic with relevant image
// document.getElementById('toldstories-txt').addEventListener('mouseenter', () => {
//     document.getElementById('heran-pic').style.display = 'none';
//     document.getElementById('highland-img').style.display = 'inline';
// });

// document.getElementById('toldstories-txt').addEventListener('mouseleave', () => {
//     document.getElementById('highland-img').style.display = 'none';
//     document.getElementById('heran-pic').style.display = 'inline';
// });

// document.getElementById('fieldwork-txt').addEventListener('mouseenter', () => {
//     document.getElementById('heran-pic').style.display = 'none';
//     document.getElementById('snacking-img').style.display = 'inline';
// });

// document.getElementById('fieldwork-txt').addEventListener('mouseleave', () => {
//     document.getElementById('snacking-img').style.display = 'none';
//     document.getElementById('heran-pic').style.display = 'inline';
// });

// document.getElementById('ogarchive-txt').addEventListener('mouseenter', () => {
//     document.getElementById('heran-pic').style.display = 'none';
//     document.getElementById('lowlands-img').style.display = 'inline';
// });

// document.getElementById('ogarchive-txt').addEventListener('mouseleave', () => {
//     document.getElementById('lowlands-img').style.display = 'none';
//     document.getElementById('heran-pic').style.display = 'inline';
// });

// About page: image hover effects
const aboutHoverMap = {
    'toldstories-txt': 'highland-img',
    'fieldwork-txt': 'snacking-img',
    'ogarchive-txt': 'lowlands-img',
    'theAnd-txt': 'theAnd-img'
};

function showImage(imageId) {
    document.querySelectorAll('.about-image').forEach(img => {
        img.classList.remove('active');
    });

    const targetImage = document.getElementById(imageId);

    if (targetImage) {
        targetImage.classList.add('active');
    }
}

function resetImage() {
    showImage('heran-pic');
}

Object.entries(aboutHoverMap).forEach(([textId, imageId]) => {
    const textElement = document.getElementById(textId);

    if (textElement) {
        textElement.addEventListener('mouseenter', () => {
            showImage(imageId);
        });

        textElement.addEventListener('mouseleave', resetImage);
    }
});

// -------------------------------------------------------------------


// ember effect over text
const emberTargets = document.querySelectorAll('.about-textflames');
const emberCanvas = document.getElementById('light-trail');

if (emberCanvas) {
    const emberCtx = emberCanvas.getContext('2d');

    let embers = [];
    let lastMouse = null;

    function resizeEmberCanvas() {
        const dpr = window.devicePixelRatio || 1;
        emberCanvas.width = window.innerWidth * dpr;
        emberCanvas.height = window.innerHeight * dpr;
        emberCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeEmberCanvas();
    window.addEventListener('resize', resizeEmberCanvas);

    function createEmber(x, y) {
        const colors = ['#ff3b1f', '#ff6a00', '#ff9e45', '#6b95e3'];

        embers.push({
            x, y,
            vx: (Math.random() - 0.5) * 1.5,
            vy: -Math.random() * 0.5 - 0.3,
            size: Math.random() * 1.5 + 0.5,
            life: 1,
            decay: Math.random() * 0.08 + 0.006,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    // Attach the effect to every matching text element
    emberTargets.forEach((emberTarget) => {
        let lastMouse = null;

        emberTarget.addEventListener('mouseenter', (e) => {
            lastMouse = { x: e.clientX, y: e.clientY };
        });

        emberTarget.addEventListener('mousemove', (e) => {
            const currentX = e.clientX;
            const currentY = e.clientY;

            if (lastMouse) {
                const dx = currentX - lastMouse.x;
                const dy = currentY - lastMouse.y;
                const distance = Math.hypot(dx, dy);
                const count = Math.ceil(distance / 3);

                for (let i = 0; i < count; i++) {
                    const t = i / Math.max(count, 1);
                    createEmber(
                        lastMouse.x + dx * t,
                        lastMouse.y + dy * t
                    );
                }
            }

            lastMouse = { x: currentX, y: currentY };
        });

        emberTarget.addEventListener('mouseleave', () => {
            lastMouse = null;
        });
    });

    function animateEmbers() {
        emberCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        embers.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy -= 0.012;
            p.life -= p.decay;

            const alpha = Math.max(0, p.life);
            const flicker = 0.7 + Math.random() * 0.3;
            const radius = p.size * 2.5;

            const gradient = emberCtx.createRadialGradient(
                p.x, p.y, 0,
                p.x, p.y, radius * 2
            );

            gradient.addColorStop(0, `rgba(255, 190, 110, ${alpha * flicker})`);
            gradient.addColorStop(0.4, `rgba(255, 90, 30, ${alpha * 0.4})`);
            gradient.addColorStop(1, 'rgba(255, 50, 0, 0)');

            emberCtx.beginPath();
            emberCtx.arc(p.x, p.y, radius * 2, 0, Math.PI * 2);
            emberCtx.fillStyle = gradient;
            emberCtx.fill();
        });

        embers = embers.filter(p => p.life > 0);
        requestAnimationFrame(animateEmbers);
    }

    animateEmbers();
}


// Hover to reveal images in writing 

// const workItems = document.querySelectorAll('.work-item');

// workItems.forEach(item => {
//     const link = item.querySelector('a');
//     const image = item.querySelector('.work-image');

//     // Skip entries without an image
//     if (!image || !link) return;

//     link.addEventListener('mouseenter', () => {

//         // Image dimensions
//         const imageWidth = 350;
//         const imageHeight = 310;
//         const margin = 20;

//         // Random screen coordinates
//         const maxX = Math.max(margin, window.innerWidth - imageWidth - margin);
//         const maxY = Math.max(margin, window.innerHeight - imageHeight - margin);

//         const randomX = margin + Math.random() * (maxX - margin);
//         const randomY = margin + Math.random() * (maxY - margin);

//         // Position image
//         image.style.left = `${randomX}px`;
//         image.style.top = `${randomY}px`;

//         // Reveal image
//         image.classList.add('active');
//     });

//     link.addEventListener('mouseleave', () => {
//         image.classList.remove('active');
//     });
// });



// Menu toggle
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#nav-menu");

if (menuToggle && navMenu) {

    function setMenuOpen(isOpen) {
        navMenu.classList.toggle("open", isOpen);

        menuToggle.setAttribute(
            "aria-expanded", String(isOpen)
        );

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );
    }

    menuToggle.addEventListener("click", () => {
        const isOpen = !navMenu.classList.contains("open");
        setMenuOpen(isOpen);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            setMenuOpen(false);
        }
    });
}