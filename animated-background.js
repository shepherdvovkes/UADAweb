/**
 * Radar Monitor Background System
 * Creates authentic military radar screen with sweeping beams and targets
 * Realistic radar display with proper military aesthetics
 */

class AnimatedBackground {
    constructor(pageType = 'home') {
        this.pageType = pageType;
        this.canvas = null;
        this.ctx = null;
        this.radarMonitor = null;
        this.animationId = null;
        this.isRunning = false;
        this.time = 0;
        
        this.init();
    }
    
    init() {
        this.createCanvas();
        this.setupRadarMonitor();
        this.start();
        this.handleResize();
    }
    
    createCanvas() {
        // Create canvas element
        this.canvas = document.createElement('canvas');
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.zIndex = '-1';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.opacity = '0.2';
        
        // Insert canvas at the beginning of body
        document.body.insertBefore(this.canvas, document.body.firstChild);
        
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    handleResize() {
        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });
    }
    
    setupRadarMonitor() {
        this.radarMonitor = new RadarMonitor(this.ctx, this.canvas.width, this.canvas.height);
    }
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    }
    
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    animate() {
        if (!this.isRunning) return;
        
        this.time += 0.016; // ~60fps timing
        
        // Clear canvas with radar screen fade
        this.ctx.fillStyle = 'rgba(0, 20, 0, 0.05)'; // Very subtle dark green radar screen fade
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update and draw radar monitor
        this.radarMonitor.update(this.time);
        this.radarMonitor.draw();
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
}

class RadarMonitor {
    constructor(ctx, width, height) {
        this.ctx = ctx;
        this.width = width;
        this.height = height;
        this.centerX = width / 2;
        this.centerY = height / 2;
        this.radius = Math.min(width, height) * 0.4;
        
        // Radar sweep settings
        this.sweepAngle = 0;
        this.sweepSpeed = 0.02; // Radians per frame
        this.sweepLength = 0.8; // Length of sweep line
        
        // Radar targets
        this.targets = [];
        this.generateTargets();
        
        // Radar display settings
        this.rangeRings = 5;
        this.azimuthLines = 12;
        this.sweepTrail = [];
        this.maxTrailLength = 200;
        
        // Radar colors (more subtle for better text visibility)
        this.colors = {
            sweep: '#00ff00',      // Bright green sweep
            sweepTrail: '#00aa00',  // Dimmer green trail
            rangeRings: '#00ff00',  // Green range rings
            azimuthLines: '#00ff00', // Green azimuth lines
            targets: '#ff0000',     // Red targets
            targetLabels: '#ffff00', // Yellow target labels
            grid: '#004400'         // Dark green grid
        };
    }
    
    generateTargets() {
        const targetCount = 8 + Math.floor(Math.random() * 5);
        this.targets = [];
        
        for (let i = 0; i < targetCount; i++) {
            this.targets.push({
                id: i + 1,
                angle: Math.random() * Math.PI * 2,
                distance: 0.2 + Math.random() * 0.7,
                speed: 0.001 + Math.random() * 0.003,
                direction: Math.random() * Math.PI * 2,
                size: 2 + Math.random() * 3,
                pulse: Math.random() * Math.PI * 2,
                type: Math.random() > 0.7 ? 'aircraft' : 'drone',
                threat: Math.random() > 0.8 ? 'high' : 'medium'
            });
        }
    }
    
    update(time) {
        // Update sweep angle
        this.sweepAngle += this.sweepSpeed;
        if (this.sweepAngle > Math.PI * 2) {
            this.sweepAngle = 0;
        }
        
        // Add current sweep position to trail
        this.sweepTrail.push({
            angle: this.sweepAngle,
            time: time
        });
        
        // Remove old trail points
        if (this.sweepTrail.length > this.maxTrailLength) {
            this.sweepTrail.shift();
        }
        
        // Update targets
        this.targets.forEach(target => {
            // Move targets
            target.angle += target.speed * Math.cos(target.direction);
            target.distance += target.speed * Math.sin(target.direction) * 0.1;
            
            // Keep targets within radar range
            if (target.distance > 0.95) target.distance = 0.2;
            if (target.distance < 0.1) target.distance = 0.9;
            
            // Update target pulse
            target.pulse += 0.1;
            
            // Occasionally change direction
            if (Math.random() < 0.01) {
                target.direction = Math.random() * Math.PI * 2;
            }
        });
    }
    
    draw() {
        this.ctx.save();
        
        // Draw radar background
        this.drawRadarBackground();
        
        // Draw range rings
        this.drawRangeRings();
        
        // Draw azimuth lines
        this.drawAzimuthLines();
        
        // Draw sweep trail
        this.drawSweepTrail();
        
        // Draw current sweep
        this.drawCurrentSweep();
        
        // Draw targets
        this.drawTargets();
        
        // Draw radar information
        this.drawRadarInfo();
        
        this.ctx.restore();
    }
    
    drawRadarBackground() {
        // Main radar circle
        this.ctx.strokeStyle = this.colors.rangeRings;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // Radar screen grid
        this.ctx.strokeStyle = this.colors.grid;
        this.ctx.lineWidth = 0.5;
        
        // Horizontal grid lines
        for (let i = -3; i <= 3; i++) {
            const y = this.centerY + (i * this.radius / 3);
            this.ctx.beginPath();
            this.ctx.moveTo(this.centerX - this.radius, y);
            this.ctx.lineTo(this.centerX + this.radius, y);
            this.ctx.stroke();
        }
        
        // Vertical grid lines
        for (let i = -3; i <= 3; i++) {
            const x = this.centerX + (i * this.radius / 3);
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.centerY - this.radius);
            this.ctx.lineTo(x, this.centerY + this.radius);
            this.ctx.stroke();
        }
    }
    
    drawRangeRings() {
        this.ctx.strokeStyle = this.colors.rangeRings;
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.3; // Make range rings more subtle
        
        for (let i = 1; i <= this.rangeRings; i++) {
            const radius = (this.radius * i) / this.rangeRings;
            this.ctx.beginPath();
            this.ctx.arc(this.centerX, this.centerY, radius, 0, Math.PI * 2);
            this.ctx.stroke();
        }
        this.ctx.globalAlpha = 1;
    }
    
    drawAzimuthLines() {
        this.ctx.strokeStyle = this.colors.azimuthLines;
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.2; // Make azimuth lines more subtle
        
        for (let i = 0; i < this.azimuthLines; i++) {
            const angle = (i / this.azimuthLines) * Math.PI * 2;
            const x = this.centerX + Math.cos(angle) * this.radius;
            const y = this.centerY + Math.sin(angle) * this.radius;
            
            this.ctx.beginPath();
            this.ctx.moveTo(this.centerX, this.centerY);
            this.ctx.lineTo(x, y);
            this.ctx.stroke();
        }
        this.ctx.globalAlpha = 1;
    }
    
    drawSweepTrail() {
        this.ctx.strokeStyle = this.colors.sweepTrail;
        this.ctx.lineWidth = 2;
        this.ctx.globalAlpha = 0.15; // Make sweep trail more subtle
        
        this.ctx.beginPath();
        for (let i = 0; i < this.sweepTrail.length; i++) {
            const trailPoint = this.sweepTrail[i];
            const x = this.centerX + Math.cos(trailPoint.angle) * this.radius * this.sweepLength;
            const y = this.centerY + Math.sin(trailPoint.angle) * this.radius * this.sweepLength;
            
            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.stroke();
        this.ctx.globalAlpha = 1;
    }
    
    drawCurrentSweep() {
        this.ctx.strokeStyle = this.colors.sweep;
        this.ctx.lineWidth = 2;
        this.ctx.globalAlpha = 0.4; // Make current sweep more subtle
        this.ctx.shadowColor = this.colors.sweep;
        this.ctx.shadowBlur = 5;
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.centerX, this.centerY);
        this.ctx.lineTo(
            this.centerX + Math.cos(this.sweepAngle) * this.radius * this.sweepLength,
            this.centerY + Math.sin(this.sweepAngle) * this.radius * this.sweepLength
        );
        this.ctx.stroke();
        
        this.ctx.shadowBlur = 0;
        this.ctx.globalAlpha = 1;
    }
    
    drawTargets() {
        this.targets.forEach(target => {
            const x = this.centerX + Math.cos(target.angle) * this.radius * target.distance;
            const y = this.centerY + Math.sin(target.angle) * this.radius * target.distance;
            
            // Target pulse effect
            const pulseSize = target.size + Math.sin(target.pulse) * 2;
            const pulseAlpha = 0.3 + Math.sin(target.pulse) * 0.2; // Make targets more subtle
            
            this.ctx.globalAlpha = pulseAlpha;
            
            // Draw target based on type
            if (target.type === 'aircraft') {
                // Aircraft target (larger, different shape)
                this.ctx.fillStyle = target.threat === 'high' ? '#ff0000' : '#ff8800';
                this.ctx.beginPath();
                this.ctx.arc(x, y, pulseSize, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Aircraft wings
                this.ctx.strokeStyle = target.threat === 'high' ? '#ff0000' : '#ff8800';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.moveTo(x - pulseSize * 2, y);
                this.ctx.lineTo(x + pulseSize * 2, y);
                this.ctx.moveTo(x, y - pulseSize * 2);
                this.ctx.lineTo(x, y + pulseSize * 2);
                this.ctx.stroke();
            } else {
                // Drone target (smaller, simpler)
                this.ctx.fillStyle = target.threat === 'high' ? '#ff0000' : '#ffaa00';
                this.ctx.beginPath();
                this.ctx.arc(x, y, pulseSize, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            // Target ID label (more subtle)
            this.ctx.globalAlpha = 0.4;
            this.ctx.fillStyle = this.colors.targetLabels;
            this.ctx.font = '10px monospace';
            this.ctx.fillText(target.id.toString(), x + pulseSize + 5, y - 5);
        });
        
        this.ctx.globalAlpha = 1;
    }
    
    drawRadarInfo() {
        // Make radar info more subtle
        this.ctx.globalAlpha = 0.3;
        
        // Radar status text
        this.ctx.fillStyle = this.colors.sweep;
        this.ctx.font = '12px monospace';
        this.ctx.fillText('RADAR ACTIVE', 20, 30);
        this.ctx.fillText('RANGE: 50 KM', 20, 50);
        this.ctx.fillText('TARGETS: ' + this.targets.length, 20, 70);
        
        // Sweep angle indicator
        const sweepDegrees = Math.floor((this.sweepAngle * 180) / Math.PI);
        this.ctx.fillText('AZIMUTH: ' + sweepDegrees + '°', 20, 90);
        
        // Target legend
        this.ctx.fillStyle = '#ff0000';
        this.ctx.fillText('HIGH THREAT', this.width - 120, 30);
        this.ctx.fillStyle = '#ff8800';
        this.ctx.fillText('MEDIUM THREAT', this.width - 120, 50);
        this.ctx.fillStyle = '#ffaa00';
        this.ctx.fillText('LOW THREAT', this.width - 120, 70);
        
        // Time display
        const now = new Date();
        const timeString = now.toLocaleTimeString();
        this.ctx.fillStyle = this.colors.sweep;
        this.ctx.fillText(timeString, this.width - 100, this.height - 20);
        
        this.ctx.globalAlpha = 1;
    }
}

// Initialize radar monitor when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Create radar monitor background
    window.animatedBackground = new AnimatedBackground();
});

// Clean up on page unload
window.addEventListener('beforeunload', function() {
    if (window.animatedBackground) {
        window.animatedBackground.stop();
    }
});
