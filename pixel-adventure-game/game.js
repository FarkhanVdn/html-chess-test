class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.inventoryBtn = document.getElementById('inventory-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.inventoryModal = document.getElementById('inventory-modal');
        this.inventoryList = document.getElementById('inventory-list');
        this.pauseMenu = document.getElementById('pause-menu');

        this.isPaused = false;
        this.inventoryOpen = false;
        this.animationFrameId = null;

        this.player = {
            x: 70,
            y: 400,
            width: 64,
            height: 64,
            speed: 3,
            dx: 0,
            dy: 0,
            health: 100,
            inventory: [],
            frameX: 0,
            frameY: 2,
            maxFrames: 8,
            ticksPerFrame: 10,
            tickCount: 0
        };

        this.chest = {
            x: 600,
            y: 450,
            width: 32,
            height: 32,
            open: false,
            item: 'sword'
        };

        this.ship = {
            x: 50,
            y: 400,
            width: 100,
            height: 40
        };

        this.keys = {
            w: { pressed: false },
            s: { pressed: false },
            a: { pressed: false },
            d: { pressed: false },
            ArrowUp: { pressed: false },
            ArrowDown: { pressed: false },
            ArrowLeft: { pressed: false },
            ArrowRight: { pressed: false },
        };

        this.message = '';
        this.messageTimeout = null;
    }

    async loadAssets() {
        this.backgroundImage = await this.loadImage('https://i.postimg.cc/tTbJSBp3/1758718320412.png');
        this.playerBody = await this.loadImage('https://opengameart.org/sites/default/files/lpc_entry/png/walkcycle/BODY_male.png');
        this.playerHair = await this.loadImage('https://opengameart.org/sites/default/files/lpc_entry/png/walkcycle/HEAD_hair_blonde.png');
        this.playerShirt = await this.loadImage('https://opengameart.org/sites/default/files/lpc_entry/png/walkcycle/TORSO_robe_shirt_brown.png');
        this.playerPants = await this.loadImage('https://opengameart.org/sites/default/files/lpc_entry/png/walkcycle/LEGS_pants_greenish.png');

        this.playerHair = this.recolorImage(this.playerHair, 'white');
        this.playerShirt = this.recolorImage(this.playerShirt, 'black');
        this.playerPants = this.recolorImage(this.playerPants, '#2c3e50');

        this.chestClosed = await this.loadImage('https://opengameart.org/sites/default/files/Pixel%20Treasure%20Chest%20Closed.png');
        this.chestOpen = await this.loadImage('https://opengameart.org/sites/default/files/Pixel%20Treasure%20Chest%20Open.png');
        this.swordIcon = await this.loadImage('https://opengameart.org/sites/default/files/sword-buch_0.zip/32x32/sword_01_full_red_gem.png');
        this.heartIcon = await this.loadImage('https://opengameart.org/sites/default/files/hearts32x32_0.png');
        this.backpackIcon = await this.loadImage('https://opengameart.org/sites/default/files/paint34114018_2.png');
        this.pauseIcon = await this.loadImage('https://opengameart.org/sites/default/files/pause_2.png');
    }

    loadImage(src) {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => {
                console.error(`Failed to load image: ${src}`);
                resolve(new Image()); // Resolve with a blank image to avoid breaking the game
            }
            image.src = src;
        });
    }

    start() {
        this.loadAssets().then(() => {
            this.inventoryBtn.appendChild(this.backpackIcon);
            this.pauseBtn.appendChild(this.pauseIcon);
            window.addEventListener('keydown', (e) => this.handleKeyDown(e));
            window.addEventListener('keyup', (e) => this.handleKeyUp(e));
            this.inventoryBtn.addEventListener('click', () => this.toggleInventory());
            this.pauseBtn.addEventListener('click', () => this.togglePause());
            this.update();
        });
    }

    update() {
        if (this.isPaused) {
            return;
        }

        this.movePlayer();
        this.detectCollision();
        this.updatePlayerAnimation();

        this.clear();
        this.drawMap();
        this.drawPlayer();
        this.drawChest();
        this.drawMessage();
        this.drawHealthBar();

        this.animationFrameId = requestAnimationFrame(() => this.update());
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawMap() {
        this.ctx.drawImage(this.backgroundImage, 0, 0, this.canvas.width, this.canvas.height);
    }

    recolorImage(image, color) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = image.width;
        canvas.height = image.height;
        ctx.drawImage(image, 0, 0);
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const newImage = new Image();
        newImage.src = canvas.toDataURL();
        return newImage;
    }

    drawPlayer() {
        const sx = this.player.frameX * 64;
        const sy = this.player.frameY * 64;

        const drawFrame = (image) => {
            this.ctx.drawImage(image, sx, sy, 64, 64, this.player.x, this.player.y, this.player.width, this.player.height);
        };

        drawFrame(this.playerBody);
        drawFrame(this.playerPants);
        drawFrame(this.playerShirt);
        drawFrame(this.playerHair);
    }

    drawChest() {
        const image = this.chest.open ? this.chestOpen : this.chestClosed;
        this.ctx.drawImage(image, this.chest.x, this.chest.y, this.chest.width, this.chest.height);
    }

    drawHealthBar() {
        const hearts = Math.floor(this.player.health / 10);
        for (let i = 0; i < hearts; i++) {
            this.ctx.drawImage(this.heartIcon, 10 + i * 32, 10, 32, 32);
        }
    }

    drawMessage() {
        if (this.message) {
            this.ctx.fillStyle = 'white';
            this.ctx.font = '20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(this.message, this.canvas.width / 2, 50);
        }
    }

    updatePlayerAnimation() {
        if (this.player.dx !== 0 || this.player.dy !== 0) {
            this.player.tickCount++;

            if (this.player.tickCount > this.player.ticksPerFrame) {
                this.player.tickCount = 0;
                if (this.player.frameX < this.player.maxFrames - 1) {
                    this.player.frameX++;
                } else {
                    this.player.frameX = 0;
                }
            }
        } else {
            this.player.frameX = 0;
        }
    }

    movePlayer() {
        this.player.x += this.player.dx;
        this.player.y += this.player.dy;
    }

    handleKeyDown(e) {
        if (this.keys[e.key] !== undefined) {
            this.keys[e.key].pressed = true;
        }
        this.updatePlayerMovement();
        if (e.key === 'e') {
            this.interactWithChest();
        }
    }

    handleKeyUp(e) {
        if (this.keys[e.key] !== undefined) {
            this.keys[e.key].pressed = false;
        }
        this.updatePlayerMovement();
    }

    updatePlayerMovement() {
        this.player.dy = 0;
        this.player.dx = 0;
        if (this.keys.w.pressed || this.keys.ArrowUp.pressed) {
            this.player.dy = -this.player.speed;
            this.player.frameY = 0;
        }
        if (this.keys.s.pressed || this.keys.ArrowDown.pressed) {
            this.player.dy = this.player.speed;
            this.player.frameY = 2;
        }
        if (this.keys.a.pressed || this.keys.ArrowLeft.pressed) {
            this.player.dx = -this.player.speed;
            this.player.frameY = 1;
        }
        if (this.keys.d.pressed || this.keys.ArrowRight.pressed) {
            this.player.dx = this.player.speed;
            this.player.frameY = 3;
        }
    }

    isColliding(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    }

    detectCollision() {
        // World boundaries
        if (this.player.x < 0) this.player.x = 0;
        if (this.player.x + this.player.width > this.canvas.width) this.player.x = this.canvas.width - this.player.width;
        if (this.player.y < 0) this.player.y = 0;
        if (this.player.y + this.player.height > this.canvas.height) this.player.y = this.canvas.height - this.player.height;

        // a simple collision detection that prevents the player from moving into the ship
        const shipCollision = {
            x: this.ship.x,
            y: this.ship.y,
            width: this.ship.width,
            height: this.ship.height
        };

        if (this.isColliding(this.player, shipCollision)) {
            if (this.player.dx > 0) {
                this.player.x = shipCollision.x - this.player.width;
            }
            if (this.player.dx < 0) {
                this.player.x = shipCollision.x + shipCollision.width;
            }
            if (this.player.dy > 0) {
                this.player.y = shipCollision.y - this.player.height;
            }
            if (this.player.dy < 0) {
                this.player.y = shipCollision.y + shipCollision.height;
            }
        }
    }

    showMessage(text) {
        this.message = text;
        if (this.messageTimeout) {
            clearTimeout(this.messageTimeout);
        }
        this.messageTimeout = setTimeout(() => {
            this.message = '';
        }, 3000);
    }

    interactWithChest() {
        const distance = Math.sqrt(
            Math.pow((this.player.x + this.player.width / 2) - (this.chest.x + this.chest.width / 2), 2) +
            Math.pow((this.player.y + this.player.height / 2) - (this.chest.y + this.chest.height / 2), 2)
        );

        if (distance < 50 && !this.chest.open) {
            this.chest.open = true;
            this.player.inventory.push(this.chest.item);
            this.showMessage('You found a sword!');
            this.updateInventory();
        }
    }

    updateInventory() {
        this.inventoryList.innerHTML = '';
        this.player.inventory.forEach(item => {
            if (item === 'sword' && this.swordIcon.complete) {
                const li = document.createElement('li');
                li.appendChild(this.swordIcon);
                this.inventoryList.appendChild(li);
            }
        });
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        this.pauseMenu.classList.toggle('hidden', !this.isPaused);
        if (!this.isPaused) {
            this.update();
        } else {
            cancelAnimationFrame(this.animationFrameId);
        }
    }

    toggleInventory() {
        this.inventoryOpen = !this.inventoryOpen;
        this.inventoryModal.classList.toggle('hidden', !this.inventoryOpen);
        this.isPaused = this.inventoryOpen;
        if (!this.isPaused) {
            this.update();
        } else {
            cancelAnimationFrame(this.animationFrameId);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = new Game('game-canvas');
    game.start();
});
