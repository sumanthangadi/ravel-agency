import React, { useEffect, useState, useRef } from 'react';
import { Star, Car, PhoneCall, ArrowRight } from 'lucide-react';
import './HomePage.css';

const TOTAL_FRAMES = 774;

export default function HomePage() {
  const [loadedImages, setLoadedImages] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [images, setImages] = useState([]);
  
  // Refs
  const canvasRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const requestRef = useRef();
  
  // Scroll and Overlay States
  const [scrollProgress, setScrollProgress] = useState(0);

  // Preload images
  useEffect(() => {
    const loaded = [];
    let count = 0;
    
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      const frameNum = i.toString().padStart(4, '0');
      img.src = `/frames/frame_${frameNum}.webp`;
      img.onload = () => {
        count++;
        setLoadedImages(count);
        if (count === TOTAL_FRAMES) {
          setIsLoaded(true);
        }
      };
      // In case an image fails, we still count it so we don't get stuck
      img.onerror = () => {
        count++;
        setLoadedImages(count);
        if (count === TOTAL_FRAMES) setIsLoaded(true);
      };
      loaded.push(img);
    }
    setImages(loaded);
  }, []);

  // Calculate text overlay opacities
  const getOverlayOpacity = (progress, start, end) => {
    if (progress > end) return 0;
    
    const fadeDuration = 0.05;
    
    // If it's the very first overlay (start === 0), it should be visible immediately
    if (start === 0 && progress < end - fadeDuration) {
      return 1;
    }

    if (progress < start) return 0;

    if (progress < start + fadeDuration) {
      return (progress - start) / fadeDuration;
    }
    if (progress > end - fadeDuration) {
      return (end - progress) / fadeDuration;
    }
    return 1;
  };

  const drawFrame = (frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = images[frameIndex];
    if (!img) return;

    // Responsive Canvas dimensions
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // object-fit: cover logic
    const imgRatio = img.width / img.height;
    const canvasRatio = canvas.width / canvas.height;
    
    let drawWidth = canvas.width;
    let drawHeight = canvas.height;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      // Canvas is wider than image
      drawHeight = canvas.width / imgRatio;
      offsetY = (canvas.height - drawHeight) / 2;
    } else {
      // Canvas is taller than image
      drawWidth = canvas.height * imgRatio;
      offsetX = (canvas.width - drawWidth) / 2;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  };

  // Scroll handler loop
  useEffect(() => {
    if (!isLoaded || images.length === 0) return;

    let targetFrame = 0;
    let currentFrame = 0;

    // Initial draw
    drawFrame(0);

    const updateScroll = () => {
      if (!scrollContainerRef.current) return;
      
      const scrollTop = window.scrollY;
      const maxScroll = scrollContainerRef.current.scrollHeight - window.innerHeight;
      
      let scrollFraction = scrollTop / maxScroll;
      if (scrollFraction < 0) scrollFraction = 0;
      if (scrollFraction > 1) scrollFraction = 1;
      
      setScrollProgress(scrollFraction);
      
      targetFrame = Math.floor(scrollFraction * (TOTAL_FRAMES - 1));
    };

    const loop = () => {
      // Smooth interpolation
      currentFrame += (targetFrame - currentFrame) * 0.1;
      
      // If we are close enough, just snap to it
      if (Math.abs(targetFrame - currentFrame) < 0.1) {
        currentFrame = targetFrame;
      }
      
      drawFrame(Math.round(currentFrame));
      requestRef.current = requestAnimationFrame(loop);
    };

    window.addEventListener('scroll', updateScroll);
    window.addEventListener('resize', () => drawFrame(Math.round(currentFrame)));
    
    // Start loop
    requestRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', () => drawFrame(Math.round(currentFrame)));
      cancelAnimationFrame(requestRef.current);
    };
  }, [isLoaded, images]);

  // Intersection Observer for scroll reveal
  useEffect(() => {
    if (!isLoaded) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    const hiddenElements = document.querySelectorAll('.reveal');
    hiddenElements.forEach((el) => observer.observe(el));

    return () => {
      hiddenElements.forEach((el) => observer.unobserve(el));
    };
  }, [isLoaded]);

  return (
    <div className="home-container">
      {/* Loading Overlay */}
      {!isLoaded && (
        <div className="preloader">
          <div className="loading-content">
            <h1 className="serif agency-name">VOYA</h1>
            <div className="progress-container">
              <div className="progress-bar" style={{ width: `${(loadedImages / TOTAL_FRAMES) * 100}%` }}></div>
            </div>
            <p className="progress-text">{Math.round((loadedImages / TOTAL_FRAMES) * 100)}%</p>
          </div>
        </div>
      )}

      {/* Main Content Rendered once loaded */}
      {isLoaded && (
        <>
          <nav className="navbar">
            <div className="logo serif">VOYA</div>
            <button className="menu-btn">
              <div className="hamburger"></div>
              <div className="hamburger"></div>
              <div className="hamburger"></div>
            </button>
          </nav>

          <div className="scroll-wrapper" ref={scrollContainerRef}>
            <div className="sticky-container">
              <canvas ref={canvasRef} className="video-canvas"></canvas>
              
              {/* Text Overlays */}
              <div 
                className="text-overlay" 
                style={{ opacity: getOverlayOpacity(scrollProgress, 0, 0.18) }}
              >
                <h2 className="serif">Where the Sky Meets the Sea</h2>
                <p>Scroll to explore ↓</p>
              </div>

              <div 
                className="text-overlay" 
                style={{ opacity: getOverlayOpacity(scrollProgress, 0.22, 0.42) }}
              >
                <h2 className="serif">Untouched Shores</h2>
                <p>Private beach escapes, curated for you</p>
              </div>

              <div 
                className="text-overlay" 
                style={{ opacity: getOverlayOpacity(scrollProgress, 0.46, 0.66) }}
              >
                <h2 className="serif">Drift Into the Blue</h2>
                <p>Aerial adventures over paradise</p>
              </div>

              <div 
                className="text-overlay" 
                style={{ opacity: getOverlayOpacity(scrollProgress, 0.70, 0.90) }}
              >
                <h2 className="serif">Your Journey Begins Here</h2>
                <p>Let us take you somewhere unforgettable</p>
              </div>
            </div>
          </div>

          <div className="post-scroll-content">
            {/* Section 1 - Featured Destinations */}
            <section className="destinations py-section reveal">
              <h3 className="section-title serif">Featured Destinations</h3>
              <div className="destinations-grid">
                <div className="dest-card">
                  <div className="card-bg bg-maldives"></div>
                  <div className="card-content">
                    <h4 className="serif">Maldives</h4>
                    <p>Overwater villas & crystal waters</p>
                    <button className="explore-btn">Explore <ArrowRight size={16} /></button>
                  </div>
                </div>
                <div className="dest-card">
                  <div className="card-bg bg-santorini"></div>
                  <div className="card-content">
                    <h4 className="serif">Santorini</h4>
                    <p>Iconic sunsets & cliffside suites</p>
                    <button className="explore-btn">Explore <ArrowRight size={16} /></button>
                  </div>
                </div>
                <div className="dest-card">
                  <div className="card-bg bg-bali"></div>
                  <div className="card-content">
                    <h4 className="serif">Bali</h4>
                    <p>Jungle retreats & spiritual awakening</p>
                    <button className="explore-btn">Explore <ArrowRight size={16} /></button>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2 - Why VOYA */}
            <section className="why-voya py-section reveal">
              <div className="features-grid">
                <div className="feature">
                  <Star className="feature-icon" />
                  <h4 className="serif">Handpicked Stays</h4>
                  <p>Only the world's most exceptional properties</p>
                </div>
                <div className="feature">
                  <Car className="feature-icon" />
                  <h4 className="serif">Private Transfers</h4>
                  <p>Seamless travel from door to door</p>
                </div>
                <div className="feature">
                  <PhoneCall className="feature-icon" />
                  <h4 className="serif">24/7 Concierge</h4>
                  <p>Anticipating your every need</p>
                </div>
              </div>
            </section>

            {/* Section 3 - Testimonial */}
            <section className="testimonial py-section reveal">
              <div className="quote-container">
                <p className="quote serif">"VOYA turned our honeymoon into a dream we never wanted to wake from."</p>
                <p className="author">— Priya & Arjun, Maldives 2024</p>
              </div>
            </section>

            {/* Section 4 - CTA */}
            <section className="cta-section py-section reveal">
              <h2 className="serif">Ready to Escape?</h2>
              <p>Tell us your dream destination.</p>
              <form className="cta-form" onSubmit={(e) => e.preventDefault()}>
                <input type="email" placeholder="Enter your email" required />
                <button type="submit">Plan My Trip</button>
              </form>
            </section>

            {/* Footer */}
            <footer className="footer py-section reveal">
              <div className="footer-content">
                <div className="footer-logo serif">VOYA</div>
                <div className="footer-links">
                  <a href="#">About</a>
                  <a href="#">Destinations</a>
                  <a href="#">Contact</a>
                </div>
              </div>
              <div className="footer-bottom">
                <p>&copy; {new Date().getFullYear()} VOYA Travel. All rights reserved.</p>
              </div>
            </footer>
          </div>
        </>
      )}
    </div>
  );
}
