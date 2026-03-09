// Register the ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Configuration configurations
const frameCount = 200; // ezgif-frame-001 to ezgif-frame-200
const imageDirectory = 'ezgif-699d6ea86ee4cc93-png-split/';
const imagePrefix = 'ezgif-frame-';
const imageExtension = '.png';

const canvas = document.getElementById("hero-canvas");
const ctx = canvas.getContext("2d", { alpha: false }); // alpha: false optimizes rendering

// Maintain an internal state to track the active frame
const state = {
    frame: 0
};

// Store loaded images
const images = [];

// Helper to pad numbers (e.g., 1 -> 001, 12 -> 012)
const pad = (num, size) => {
    let s = num + "";
    while (s.length < size) s = "0" + s;
    return s;
}

// Ensure the canvas correctly covers the window based on window size and aspect ratio
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render(state.frame);
}

// Draw the specified frame onto the canvas like `object-fit: cover`
function render(frameIndex) {
    if (!images[frameIndex] || !images[frameIndex].complete) return;

    const img = images[frameIndex];
    
    // Calculate aspect ratios
    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;
    
    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
        // Window is wider than the image - scale to width and crop height
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
    } else {
        // Window is taller than the image - scale to height and crop width
        drawWidth = canvas.height * imgRatio;
        drawHeight = canvas.height;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
    }

    // Clear and draw
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Add smoothing 
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}


// Image Preloader logic
function preloadImages() {
    return new Promise((resolve) => {
        let loaded = 0;
        const progressBar = document.getElementById('progress-bar');
        
        for (let i = 0; i < frameCount; i++) {
            const img = new Image();
            // Assuming the folder name logic holds
            const fileName = `${imagePrefix}${pad(i + 1, 3)}${imageExtension}`;
            img.src = `${imageDirectory}${fileName}`;
            
            img.onload = () => {
                loaded++;
                const percentage = (loaded / frameCount) * 100;
                progressBar.style.width = percentage + '%';
                
                if (loaded === frameCount) {
                    resolve();
                }
            };
            
            // Push into array to guarantee absolute 0-indexing mapping
            images.push(img);
        }
    });
}

// Master Initialize
async function init() {
    // 1. Preload everything to memory
    await preloadImages();
    
    // 2. Hide preloader
    const preloader = document.getElementById('preloader');
    preloader.style.opacity = '0';
    setTimeout(() => preloader.style.display = 'none', 500);

    // 3. Size layout and draw first frame
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    render(0);

    // 4. Setup the ScrollTrigger for exactly scrubbing the frames
    // The ScrollTrigger lasts for the duration of the `.scroll-container`
    ScrollTrigger.create({
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5, // 0.5s smoothing effect makes scrolling feel slightly cinematic. Use pure `true` for raw 1:1.
        onUpdate: (self) => {
            // self.progress is a float from 0 to 1
            const calculatedFrame = Math.round(self.progress * (frameCount - 1));
            
            // Only update if frame actually changed to minimize Canvas repaints
            if (state.frame !== calculatedFrame) {
                state.frame = calculatedFrame;
                requestAnimationFrame(() => render(state.frame));
            }
        }
    });

    // 5. Build dynamic text overlays 
    
    // Text 1 and Social proof fade out as the user scrolls
    gsap.timeline({
        scrollTrigger: {
            trigger: ".scroll-container",
            start: "top top",
            end: "20% top",
            scrub: true,
        }
    })
    .to("#text-1", { y: -50, opacity: 0, scale: 0.95, duration: 1, ease: 'power2.inOut' })
    .to("#social-proof", { y: -30, opacity: 0, scale: 0.95, duration: 1, ease: 'power2.inOut' }, "<0.2");

    // Text 2 fades in around 25% scroll, moves up and fades out around 45%
    gsap.timeline({
        scrollTrigger: {
            trigger: ".scroll-container",
            start: "20% top",
            end: "45% top",
            scrub: true,
        }
    })
    .fromTo("#text-2", 
        { y: 50, opacity: 0, scale: 1.1 }, 
        { y: 0, opacity: 1, visibility: 'visible', scale: 1, duration: 1 }
    )
    .to("#text-2", { y: -50, opacity: 0, scale: 0.9, duration: 1 }, "+=0.5");

    // Text 3 fades in around 55% scroll, moves up and fades out near 85%
    gsap.timeline({
        scrollTrigger: {
            trigger: ".scroll-container",
            start: "55% top",
            end: "85% top",
            scrub: true,
        }
    })
    .fromTo("#text-3", 
        { y: 50, opacity: 0, scale: 1.1 }, 
        { y: 0, opacity: 1, visibility: 'visible', scale: 1, duration: 1 }
    )
    .to("#text-3", { y: -50, opacity: 0, scale: 0.9, duration: 1 }, "+=0.5");

    // 6. Animate Landing Page Sections fading into view
    // Use setTimeout to ensure DOM is fully parsed and rendered dimensions are correct
    setTimeout(() => {
        gsap.utils.toArray('.fade-in').forEach(section => {
            gsap.to(section, {
                scrollTrigger: {
                    trigger: section,
                    start: "top 85%", // Trigger when the top of the section hits 85% from the top of viewport
                    toggleActions: "play none none reverse"
                },
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power2.out"
            });
        });
    }, 100);

}

// Wait for DOM
document.addEventListener('DOMContentLoaded', init);
