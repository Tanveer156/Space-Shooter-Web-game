// ============================
// GAME CONFIGURATION
// ============================
const CONFIG = {
    playerSpeed: 5,
    bulletSpeed: 7,
    enemySpeed: 2,
    enemySpawnRate: 90,
    difficultyIncrease: 0.02,
    speedBoostPerMilestone: 0.5,
    playerSize: 40,
    bulletSize: 5,
    enemySize: 35,
};

// ============================
// BACKGROUND ANIMATIONS (Border Area)
// ============================
class BackgroundAnimation {
    constructor() {
        this.canvas = document.getElementById('spaceBackground');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        
        this.asteroids = [];
        this.satellites = [];
        this.rockets = [];
        this.stars = [];
        
        this.init();
        window.addEventListener('resize', () => this.resize());
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        for (let i = 0; i < 8; i++) {
            this.asteroids.push(new Asteroid(this.canvas));
        }
        
        for (let i = 0; i < 3; i++) {
            this.satellites.push(new Satellite(this.canvas));
        }
        
        for (let i = 0; i < 2; i++) {
            this.rockets.push(new Rocket(this.canvas));
        }

        for (let i = 0; i < 150; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2,
                speed: Math.random() * 0.5 + 0.1
            });
        }
    }

    animate() {
        this.ctx.fillStyle = 'rgba(11, 18, 32, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.stars.forEach(star => {
            star.y += star.speed;
            if (star.y > this.canvas.height) {
                star.y = 0;
                star.x = Math.random() * this.canvas.width;
            }
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillRect(star.x, star.y, star.size, star.size);
        });

        this.asteroids.forEach(asteroid => {
            asteroid.update();
            asteroid.draw(this.ctx);
        });

        this.satellites.forEach(satellite => {
            satellite.update();
            satellite.draw(this.ctx);
        });

        this.rockets.forEach(rocket => {
            rocket.update();
            rocket.draw(this.ctx);
        });

        requestAnimationFrame(() => this.animate());
    }
}

class Asteroid {
    constructor(canvas) {
        this.canvas = canvas;
        this.reset();
    }

    reset() {
        this.size = Math.random() * 20 + 15;
        this.x = Math.random() * this.canvas.width;
        this.y = -this.size;
        this.speedX = (Math.random() - 0.5) * 1;
        this.speedY = Math.random() * 1 + 0.5;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.03;
        this.vertices = Math.floor(Math.random() * 3) + 6;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;

        if (this.y > this.canvas.height + this.size) {
            this.reset();
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        ctx.beginPath();
        for (let i = 0; i < this.vertices; i++) {
            const angle = (Math.PI * 2 * i) / this.vertices;
            const radius = this.size * (0.8 + Math.sin(i) * 0.2);
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        
        ctx.strokeStyle = '#6a00ff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#6a00ff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(106, 0, 255, 0.15)';
        ctx.fill();

        ctx.restore();
    }
}

class Satellite {
    constructor(canvas) {
        this.canvas = canvas;
        this.centerX = canvas.width / 2;
        this.centerY = canvas.height / 2;
        this.orbitRadius = Math.random() * 200 + 300;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = (Math.random() * 0.008 + 0.004) * (Math.random() > 0.5 ? 1 : -1);
        this.size = 10;
    }

    update() {
        this.angle += this.speed;
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
    }

    draw(ctx) {
        const x = this.centerX + Math.cos(this.angle) * this.orbitRadius;
        const y = this.centerY + Math.sin(this.angle) * this.orbitRadius;

        ctx.save();

        ctx.globalAlpha = 0.1;
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY, this.orbitRadius, 0, Math.PI * 2);
        ctx.strokeStyle = '#00e0ff';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.globalAlpha = 0.7;
        ctx.fillStyle = '#00e0ff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00e0ff';
        ctx.fillRect(x - this.size / 2, y - this.size / 2, this.size, this.size);

        ctx.fillStyle = '#6a00ff';
        ctx.fillRect(x - this.size * 1.8, y - 2, this.size * 0.8, 4);
        ctx.fillRect(x + this.size, y - 2, this.size * 0.8, 4);

        ctx.restore();
    }
}

class Rocket {
    constructor(canvas) {
        this.canvas = canvas;
        this.reset();
    }

    reset() {
        this.size = 25;
        this.x = Math.random() * this.canvas.width;
        this.y = this.canvas.height + this.size;
        this.targetX = Math.random() * this.canvas.width;
        this.targetY = -this.size;
        this.speed = Math.random() * 1.5 + 1;
        this.angle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
        this.trail = [];
    }

    update() {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > this.speed) {
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;

            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > 20) this.trail.shift();
        } else {
            this.reset();
        }
    }

    draw(ctx) {
        ctx.save();

        ctx.globalAlpha = 0.5;
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length;
            ctx.fillStyle = `rgba(0, 224, 255, ${alpha * 0.5})`;
            ctx.beginPath();
            ctx.arc(this.trail[i].x, this.trail[i].y, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle + Math.PI / 2);

        ctx.globalAlpha = 0.8;
        ctx.fillStyle = '#ff0080';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff0080';

        ctx.beginPath();
        ctx.moveTo(0, -this.size / 2);
        ctx.lineTo(this.size / 3, this.size / 2);
        ctx.lineTo(0, this.size / 3);
        ctx.lineTo(-this.size / 3, this.size / 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#00e0ff';
        ctx.beginPath();
        ctx.arc(0, 0, this.size / 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// ============================
// PLAYER CLASS
// ============================
class Player {
    constructor(canvas) {
        this.canvas = canvas;
        this.width = CONFIG.playerSize;
        this.height = CONFIG.playerSize;
        this.x = canvas.width / 2 - this.width / 2;
        this.y = canvas.height - this.height - 20;
        this.speed = CONFIG.playerSpeed;
        this.moveLeft = false;
        this.moveRight = false;
    }

    update() {
        if (this.moveLeft && this.x > 0) {
            this.x -= this.speed;
        }
        if (this.moveRight && this.x < this.canvas.width - this.width) {
            this.x += this.speed;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#00e0ff';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00e0ff';
        
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height - 10);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#6a00ff';
        ctx.shadowColor = '#6a00ff';
        ctx.fillRect(this.x, this.y + this.height - 10, 10, 10);
        ctx.fillRect(this.x + this.width - 10, this.y + this.height - 10, 10, 10);

        ctx.shadowBlur = 0;
    }

    setPosition(x) {
        this.x = Math.max(0, Math.min(x - this.width / 2, this.canvas.width - this.width));
    }
}

// ============================
// BULLET CLASS
// ============================
class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.bulletSize;
        this.height = CONFIG.bulletSize * 3;
        this.speed = CONFIG.bulletSpeed;
        this.active = true;
    }

    update() {
        this.y -= this.speed;
        if (this.y < -this.height) {
            this.active = false;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#00e0ff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00e0ff';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0;
    }

    collidesWith(enemy) {
        return (
            this.x < enemy.x + enemy.width &&
            this.x + this.width > enemy.x &&
            this.y < enemy.y + enemy.height &&
            this.y + this.height > enemy.y
        );
    }
}

// ============================
// ENEMY CLASS
// ============================
class Enemy {
    constructor(canvas, speed) {
        this.canvas = canvas;
        this.width = CONFIG.enemySize;
        this.height = CONFIG.enemySize;
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -this.height;
        this.speed = speed;
        this.active = true;
    }

    update() {
        this.y += this.speed;
        if (this.y > this.canvas.height) {
            this.active = false;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#ff0080';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff0080';
        
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#6a00ff';
        ctx.shadowColor = '#6a00ff';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
    }

    collidesWith(player) {
        return (
            this.x < player.x + player.width &&
            this.x + this.width > player.x &&
            this.y < player.y + player.height &&
            this.y + this.height > player.y
        );
    }
}

// ============================
// GAME CLASS
// ============================
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        this.player = new Player(this.canvas);
        this.bullets = [];
        this.enemies = [];
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.gameOver = false;
        this.running = false;
        this.frameCount = 0;
        this.enemySpeed = CONFIG.enemySpeed;
        this.isMobile = this.detectMobile();
        this.autoShootInterval = 0;

        this.keys = {};
        this.touchX = null;
        this.canShoot = true;
        this.shootCooldown = 0;
        this.lastMilestone = 0;

        this.soundEnabled = this.loadSoundPreference();
        this.updateSoundButton();

        this.audioContext = null;
        this.initAudioContext();

        // Enhanced background elements for gameplay canvas
        this.initGameplayBackground();

        this.initEventListeners();
        this.updateScoreDisplay();
    }

    // NEW: Initialize beautiful gameplay background
    initGameplayBackground() {
        this.bgStars = [];
        this.nebulaClouds = [];
        this.spaceDust = [];

        // Create layered stars with different speeds (parallax)
        for (let i = 0; i < 200; i++) {
            this.bgStars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 0.5 + 0.1,
                brightness: Math.random(),
                twinkleSpeed: Math.random() * 0.05 + 0.01
            });
        }

        // Create nebula clouds
        for (let i = 0; i < 5; i++) {
            this.nebulaClouds.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 150 + 100,
                color: Math.random() > 0.5 ? 'rgba(0, 224, 255, 0.03)' : 'rgba(106, 0, 255, 0.03)',
                speed: Math.random() * 0.2 + 0.05
            });
        }

        // Create space dust particles
        for (let i = 0; i < 50; i++) {
            this.spaceDust.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 1 + 0.5,
                speed: Math.random() * 0.3 + 0.1,
                opacity: Math.random() * 0.3 + 0.1
            });
        }
    }

    detectMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight - 60;
    }

    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            document.addEventListener('click', () => {
                if (this.audioContext && this.audioContext.state === 'suspended') {
                    this.audioContext.resume();
                }
            }, { once: true });
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    initEventListeners() {
        window.addEventListener('resize', () => {
            this.resizeCanvas();
            this.player = new Player(this.canvas);
            this.initGameplayBackground();
        });

        window.addEventListener('keydown', (e) => {
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
                e.preventDefault();
            }

            if (!this.keys[e.key]) {
                this.keys[e.key] = true;
                
                if (e.key === ' ' && this.running && !this.gameOver && this.canShoot) {
                    this.shoot();
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (!this.running || this.gameOver) return;
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.touchX = touch.clientX - rect.left;
        });

        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!this.running || this.gameOver) return;
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.touchX = touch.clientX - rect.left;
        });

        this.canvas.addEventListener('touchend', () => {
            this.touchX = null;
        });

        document.getElementById('startBtn').addEventListener('click', () => {
            this.start();
        });

        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restart();
        });

        document.getElementById('exitBtn').addEventListener('click', () => {
            this.exitToMenu();
        });

        document.getElementById('soundToggle').addEventListener('click', () => {
            this.toggleSound();
        });
    }

    start() {
        document.getElementById('startScreen').classList.add('hidden');
        if (this.isMobile) {
            document.getElementById('mobileControls').classList.remove('hidden');
        }
        this.running = true;
        this.gameLoop();
    }

    restart() {
        this.bullets = [];
        this.enemies = [];
        this.score = 0;
        this.gameOver = false;
        this.frameCount = 0;
        this.enemySpeed = CONFIG.enemySpeed;
        this.lastMilestone = 0;
        this.player = new Player(this.canvas);
        this.keys = {};
        this.canShoot = true;
        this.shootCooldown = 0;
        this.updateScoreDisplay();
        document.getElementById('gameOver').classList.add('hidden');
        this.running = true;
        this.gameLoop();
    }

    exitToMenu() {
        this.bullets = [];
        this.enemies = [];
        this.score = 0;
        this.gameOver = false;
        this.frameCount = 0;
        this.enemySpeed = CONFIG.enemySpeed;
        this.lastMilestone = 0;
        this.player = new Player(this.canvas);
        this.keys = {};
        this.updateScoreDisplay();
        document.getElementById('gameOver').classList.add('hidden');
        document.getElementById('startScreen').classList.remove('hidden');
        if (this.isMobile) {
            document.getElementById('mobileControls').classList.add('hidden');
        }
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        this.saveSoundPreference();
        this.updateSoundButton();
    }

    updateSoundButton() {
        const button = document.getElementById('soundToggle');
        const icon = button.querySelector('.sound-icon');
        
        if (this.soundEnabled) {
            button.classList.remove('muted');
            icon.textContent = '🔊';
        } else {
            button.classList.add('muted');
            icon.textContent = '🔇';
        }
    }

    loadSoundPreference() {
        const saved = localStorage.getItem('spaceShooterSound');
        return saved === null ? true : saved === 'true';
    }

    saveSoundPreference() {
        localStorage.setItem('spaceShooterSound', this.soundEnabled);
    }

    shoot() {
        const bullet = new Bullet(
            this.player.x + this.player.width / 2 - CONFIG.bulletSize / 2,
            this.player.y
        );
        this.bullets.push(bullet);
        this.playShootSound();
        
        this.canShoot = false;
        this.shootCooldown = 10;
    }

    playShootSound() {
        if (!this.soundEnabled || !this.audioContext) return;
        
        try {
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }

            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            const now = this.audioContext.currentTime;
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            
            oscillator.start(now);
            oscillator.stop(now + 0.1);
            
        } catch (e) {
            console.log('Audio error:', e);
        }
    }

    updatePlayer() {
        this.player.moveLeft = this.keys['ArrowLeft'] || false;
        this.player.moveRight = this.keys['ArrowRight'] || false;

        if (this.touchX !== null) {
            this.player.setPosition(this.touchX);
        }

        this.player.update();

        if (this.shootCooldown > 0) {
            this.shootCooldown--;
            if (this.shootCooldown === 0) {
                this.canShoot = true;
            }
        }

        if (this.keys[' '] && this.running && !this.gameOver && this.canShoot) {
            this.shoot();
        }

        if (this.isMobile && this.running && !this.gameOver) {
            this.autoShootInterval++;
            if (this.autoShootInterval > 20) {
                this.shoot();
                this.autoShootInterval = 0;
            }
        }
    }

    spawnEnemy() {
        const enemy = new Enemy(this.canvas, this.enemySpeed);
        this.enemies.push(enemy);
    }

    updateBullets() {
        this.bullets = this.bullets.filter(bullet => {
            bullet.update();
            return bullet.active;
        });
    }

    updateEnemies() {
        this.enemies = this.enemies.filter(enemy => {
            enemy.update();
            
            if (enemy.collidesWith(this.player)) {
                this.endGame();
                return false;
            }
            
            return enemy.active;
        });

        if (this.frameCount % CONFIG.enemySpawnRate === 0) {
            this.spawnEnemy();
        }
    }

    checkCollisions() {
        this.bullets.forEach(bullet => {
            this.enemies.forEach(enemy => {
                if (bullet.active && enemy.active && bullet.collidesWith(enemy)) {
                    bullet.active = false;
                    enemy.active = false;
                    this.score++;
                    this.updateScoreDisplay();
                    this.checkSpeedMilestone();
                }
            });
        });

        this.bullets = this.bullets.filter(b => b.active);
        this.enemies = this.enemies.filter(e => e.active);
    }

    checkSpeedMilestone() {
        const currentMilestone = Math.floor(this.score / 5);
        
        if (currentMilestone > this.lastMilestone) {
            this.lastMilestone = currentMilestone;
            this.enemySpeed += CONFIG.speedBoostPerMilestone;
        }
    }

    increaseDifficulty() {
        if (this.frameCount % 300 === 0) {
            this.enemySpeed += CONFIG.difficultyIncrease;
        }
    }

    // NEW: Enhanced background drawing with nebula and parallax stars
    drawGameplayBackground() {
        // Draw nebula clouds (moving slowly)
        this.nebulaClouds.forEach(cloud => {
            cloud.y += cloud.speed;
            if (cloud.y > this.canvas.height + cloud.radius) {
                cloud.y = -cloud.radius;
                cloud.x = Math.random() * this.canvas.width;
            }

            const gradient = this.ctx.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, cloud.radius);
            gradient.addColorStop(0, cloud.color);
            gradient.addColorStop(1, 'transparent');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        });

        // Draw layered stars with twinkling effect
        this.bgStars.forEach(star => {
            star.y += star.speed;
            if (star.y > this.canvas.height) {
                star.y = 0;
                star.x = Math.random() * this.canvas.width;
            }

            // Twinkling effect
            star.brightness += star.twinkleSpeed;
            if (star.brightness > 1 || star.brightness < 0.3) {
                star.twinkleSpeed *= -1;
            }

            this.ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
            this.ctx.shadowBlur = 3;
            this.ctx.shadowColor = '#ffffff';
            this.ctx.fillRect(star.x, star.y, star.size, star.size);
        });

        // Draw space dust
        this.spaceDust.forEach(dust => {
            dust.y += dust.speed;
            if (dust.y > this.canvas.height) {
                dust.y = 0;
                dust.x = Math.random() * this.canvas.width;
            }

            this.ctx.fillStyle = `rgba(0, 224, 255, ${dust.opacity})`;
            this.ctx.fillRect(dust.x, dust.y, dust.size, dust.size);
        });

        this.ctx.shadowBlur = 0;
    }

    draw() {
        // Clear canvas with gradient
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, 
            this.canvas.height / 2, 
            0,
            this.canvas.width / 2, 
            this.canvas.height / 2, 
            this.canvas.width
        );
        gradient.addColorStop(0, '#1a2332');
        gradient.addColorStop(1, '#0b1220');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw enhanced background
        this.drawGameplayBackground();

        // Draw game objects
        this.player.draw(this.ctx);
        this.bullets.forEach(bullet => bullet.draw(this.ctx));
        this.enemies.forEach(enemy => enemy.draw(this.ctx));
    }

    updateScoreDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
    }

    loadHighScore() {
        return parseInt(localStorage.getItem('spaceShooterHighScore')) || 0;
    }

    saveHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('spaceShooterHighScore', this.highScore);
            this.updateScoreDisplay();
        }
    }

    endGame() {
        this.gameOver = true;
        this.running = false;
        this.saveHighScore();
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').classList.remove('hidden');
        if (this.isMobile) {
            document.getElementById('mobileControls').classList.add('hidden');
        }
    }

    gameLoop() {
        if (!this.running || this.gameOver) return;

        this.frameCount++;
        this.updatePlayer();
        this.updateBullets();
        this.updateEnemies();
        this.checkCollisions();
        this.increaseDifficulty();
        this.draw();

        requestAnimationFrame(() => this.gameLoop());
    }
}

// ============================
// INITIALIZE
// ============================
const backgroundAnimation = new BackgroundAnimation();
const game = new Game();
