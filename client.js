class GameClient {
    constructor() {
        this.socket = io();
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.players = {};
        this.collectibles = {};
        this.myId = null;
        this.keys = {};
        
        this.setupEventListeners();
        this.setupSocketEvents();
        this.gameLoop();
    }

    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        // Name change
        document.getElementById('changeName').addEventListener('click', () => {
            const nameInput = document.getElementById('playerName');
            const name = nameInput.value.trim();
            if (name) {
                this.socket.emit('changeName', name);
                nameInput.value = '';
            }
        });
    }

    setupSocketEvents() {
        this.socket.on('gameState', (data) => {
            this.players = data.players;
            this.collectibles = data.collectibles;
            this.myId = data.yourId;
        });

        this.socket.on('playerJoined', (player) => {
            this.players[player.id] = player;
        });

        this.socket.on('playerMoved', (data) => {
            if (this.players[data.id]) {
                this.players[data.id].x = data.x;
                this.players[data.id].y = data.y;
            }
        });

        this.socket.on('playerUpdated', (player) => {
            this.players[player.id] = player;
        });

        this.socket.on('playerLeft', (playerId) => {
            delete this.players[playerId];
        });

        this.socket.on('collectibleCollected', (data) => {
            delete this.collectibles[data.collectibleId];
            this.collectibles[data.newCollectible.id] = data.newCollectible;
            this.players = data.players;
        });

        this.socket.on('gameUpdate', (data) => {
            this.players = data.players;
            this.collectibles = data.collectibles;
        });
    }

    handleInput() {
        if (!this.players[this.myId]) return;

        const player = this.players[this.myId];
        const speed = 5;
        let moved = false;

        if (this.keys['w'] || this.keys['arrowup']) {
            player.y -= speed;
            moved = true;
        }
        if (this.keys['s'] || this.keys['arrowdown']) {
            player.y += speed;
            moved = true;
        }
        if (this.keys['a'] || this.keys['arrowleft']) {
            player.x -= speed;
            moved = true;
        }
        if (this.keys['d'] || this.keys['arrowright']) {
            player.x += speed;
            moved = true;
        }

        // Keep player in bounds
        player.x = Math.max(20, Math.min(780, player.x));
        player.y = Math.max(20, Math.min(580, player.y));

        if (moved) {
            this.socket.emit('playerMove', {
                x: player.x,
                y: player.y
            });
        }
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#2c3e50';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw collectibles
        Object.values(this.collectibles).forEach(collectible => {
            this.ctx.fillStyle = collectible.color;
            this.ctx.beginPath();
            this.ctx.arc(collectible.x, collectible.y, 15, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Draw value
            this.ctx.fillStyle = 'white';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(collectible.value, collectible.x, collectible.y + 4);
        });

        // Draw players
        Object.values(this.players).forEach(player => {
            // Player circle
            this.ctx.fillStyle = player.color;
            this.ctx.beginPath();
            this.ctx.arc(player.x, player.y, 20, 0, Math.PI * 2);
            this.ctx.fill();

            // Player name and score
            this.ctx.fillStyle = 'white';
            this.ctx.font = '14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(
                `${player.name} (${player.score})`, 
                player.x, 
                player.y - 30
            );

            // Highlight current player
            if (player.id === this.myId) {
                this.ctx.strokeStyle = '#4CAF50';
                this.ctx.lineWidth = 3;
                this.ctx.beginPath();
                this.ctx.arc(player.x, player.y, 25, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        });

        this.updateLeaderboard();
    }

    updateLeaderboard() {
        const leaderboard = document.getElementById('leaderboard');
        const playersArray = Object.values(this.players)
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);

        leaderboard.innerHTML = playersArray.map((player, index) => `
            <div class="player-rank ${player.id === this.myId ? 'you' : ''}">
                <span class="rank-number">#${index + 1}</span>
                <span class="player-name">${this.escapeHtml(player.name)}</span>
                <span class="player-score">${player.score}</span>
            </div>
        `).join('');
    }

    // XSS prevention
    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    gameLoop() {
        this.handleInput();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    new GameClient();
});
