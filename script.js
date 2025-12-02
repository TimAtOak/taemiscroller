class VerticalCarousel {
    constructor() {
        this.track = document.getElementById('carouselTrack');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.statusText = this.statusIndicator.querySelector('.status-text');
        this.isScrolling = true;
        this.scrollSpeed = 1; // pixels per frame
        this.currentPosition = 0;
        this.cardHeight = 220; // 200px card + 20px margin
        this.cards = [];
        this.animationFrame = null;
        
        // Touch/swipe variables
        this.touchStartY = 0;
        this.touchEndY = 0;
        this.isDragging = false;
        this.dragStartY = 0;
        this.dragStartPosition = 0;
        
        this.init();
    }
    
    init() {
        this.createCards();
        this.setupEventListeners();
        this.startScrolling();
    }
    
    createCards() {
        // Create multiple sets of cards for seamless looping
        const sets = 4; // Create 4 sets of 1-6 cards
        for (let set = 0; set < sets; set++) {
            for (let i = 1; i <= 6; i++) {
                const card = document.createElement('div');
                card.className = 'card';
                card.textContent = i;
                this.track.appendChild(card);
                this.cards.push(card);
            }
        }
    }
    
    setupEventListeners() {
        // Prevent default click behavior (handled in mouseup)
        this.track.addEventListener('click', (e) => {
            e.preventDefault();
        });
        
        // Touch events for mobile swipe
        this.track.addEventListener('touchstart', (e) => {
            this.handleTouchStart(e);
        });
        
        this.track.addEventListener('touchmove', (e) => {
            this.handleTouchMove(e);
        });
        
        this.track.addEventListener('touchend', (e) => {
            this.handleTouchEnd(e);
        });
        
        // Mouse events for desktop drag
        this.track.addEventListener('mousedown', (e) => {
            this.handleMouseDown(e);
        });
        
        document.addEventListener('mousemove', (e) => {
            this.handleMouseMove(e);
        });
        
        document.addEventListener('mouseup', (e) => {
            this.handleMouseUp(e);
        });
    }
    
    handleTouchStart(e) {
        this.touchStartY = e.touches[0].clientY;
        this.isDragging = true;
        this.dragStartY = e.touches[0].clientY;
        this.dragStartPosition = this.currentPosition;
        this.pauseScrolling();
    }
    
    handleTouchMove(e) {
        if (!this.isDragging) return;
        e.preventDefault();
        
        const currentY = e.touches[0].clientY;
        const deltaY = currentY - this.dragStartY;
        this.currentPosition = this.dragStartPosition - deltaY;
    }
    
    handleTouchEnd(e) {
        if (!this.isDragging) return;
        
        this.touchEndY = e.changedTouches[0].clientY;
        this.isDragging = false;
        
        // Check if it was a swipe (significant movement)
        const swipeDistance = Math.abs(this.touchEndY - this.touchStartY);
        if (swipeDistance > 10) {
            // It was a swipe, keep paused
            this.updateStatus(false);
        }
    }
    
    handleMouseDown(e) {
        e.preventDefault();
        this.isDragging = true;
        this.dragStartY = e.clientY;
        this.dragStartPosition = this.currentPosition;
        this.wasScrolling = this.isScrolling;
        this.pauseScrolling();
        this.track.style.cursor = 'grabbing';
    }
    
    handleMouseMove(e) {
        if (!this.isDragging) return;
        e.preventDefault();
        
        const currentY = e.clientY;
        const deltaY = currentY - this.dragStartY;
        this.currentPosition = this.dragStartPosition - deltaY;
        
        // Update transform immediately during drag
        this.track.style.transform = `translateY(-${this.currentPosition}px)`;
    }
    
    handleMouseUp(e) {
        if (!this.isDragging) return;
        
        const dragDistance = Math.abs(e.clientY - this.dragStartY);
        this.isDragging = false;
        this.track.style.cursor = 'pointer';
        
        // If it was just a click (minimal drag), toggle scrolling
        if (dragDistance < 5) {
            if (this.wasScrolling) {
                this.updateStatus(false);
            } else {
                this.resumeScrolling();
                this.updateStatus(true);
            }
        } else {
            // It was a drag, keep paused
            this.updateStatus(false);
        }
    }
    
    toggleScrolling() {
        if (this.isScrolling) {
            this.pauseScrolling();
        } else {
            this.resumeScrolling();
        }
        this.updateStatus(this.isScrolling);
    }
    
    pauseScrolling() {
        this.isScrolling = false;
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
    }
    
    resumeScrolling() {
        this.isScrolling = true;
        this.startScrolling();
    }
    
    startScrolling() {
        const scroll = () => {
            if (this.isScrolling && !this.isDragging) {
                this.currentPosition += this.scrollSpeed;
                
                // Reset position for infinite loop
                const totalHeight = this.cardHeight * 6; // Height of one complete set
                if (this.currentPosition >= totalHeight) {
                    this.currentPosition -= totalHeight;
                }
            }
            
            this.track.style.transform = `translateY(-${this.currentPosition}px)`;
            this.animationFrame = requestAnimationFrame(scroll);
        };
        
        scroll();
    }
    
    updateStatus(isScrolling) {
        if (isScrolling) {
            this.statusText.textContent = 'Scrolling...';
            this.statusIndicator.classList.remove('stopped');
        } else {
            this.statusText.textContent = 'Stopped';
            this.statusIndicator.classList.add('stopped');
        }
    }
}

// Initialize the carousel when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new VerticalCarousel();
});
