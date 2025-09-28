// 3D Maze Runner Game
class MazeRunner {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        // Game state
        this.gameStarted = false;
        this.gameWon = false;
        this.timeLeft = 60;
        this.timer = null;
        
        // Maze properties
        this.mazeSize = 21; // Must be odd for proper maze generation
        this.cellSize = 2;
        this.wallHeight = 3;
        this.maze = [];
        
        // Player properties
        this.player = {
            position: { x: 1, z: 1 }, // Maze coordinates
            worldPosition: { x: 0, y: 0, z: 0 } // World coordinates
        };
        
        // Game objects
        this.walls = [];
        this.floor = null;
        this.exit = null;
        this.exitLight = null;
        this.coins = [];
        
        // Coin system
        this.coinsCollected = 0;
        this.timePerCoin = 5; // seconds added per coin
        
        // Movement
        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;
        
        // Raycaster for collision detection
        this.raycaster = new THREE.Raycaster();
        
        this.init();
    }
    
    init() {
        this.setupScene();
        this.setupLighting();
        this.generateMaze();
        this.createMazeGeometry();
        this.setupControls();
        this.setupEventListeners();
        this.setupMinimap();
        this.animate();
    }
    
    setupScene() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x001122);
        this.scene.fog = new THREE.Fog(0x001122, 10, 50);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(
            this.player.position.x * this.cellSize,
            1.6,
            this.player.position.z * this.cellSize
        );
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('gameContainer').appendChild(this.renderer.domElement);
        
        // Handle window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);
        
        // Directional light (like sunlight)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50;
        this.scene.add(directionalLight);
        
        // Player light (follows camera)
        this.playerLight = new THREE.PointLight(0xffffff, 1, 10);
        this.playerLight.position.copy(this.camera.position);
        this.scene.add(this.playerLight);
    }
    
    generateMaze() {
        // Initialize maze with all walls
        this.maze = Array(this.mazeSize).fill().map(() => Array(this.mazeSize).fill(1));
        
        // Recursive backtracking algorithm
        const stack = [];
        const start = { x: 1, y: 1 };
        this.maze[start.y][start.x] = 0;
        stack.push(start);
        
        const directions = [
            { x: 0, y: -2, wall: { x: 0, y: -1 } }, // North
            { x: 2, y: 0, wall: { x: 1, y: 0 } },   // East
            { x: 0, y: 2, wall: { x: 0, y: 1 } },   // South
            { x: -2, y: 0, wall: { x: -1, y: 0 } }  // West
        ];
        
        while (stack.length > 0) {
            const current = stack[stack.length - 1];
            const neighbors = [];
            
            // Find unvisited neighbors
            for (const dir of directions) {
                const nx = current.x + dir.x;
                const ny = current.y + dir.y;
                
                if (nx > 0 && nx < this.mazeSize - 1 && ny > 0 && ny < this.mazeSize - 1) {
                    if (this.maze[ny][nx] === 1) {
                        neighbors.push({ x: nx, y: ny, wall: { x: current.x + dir.wall.x, y: current.y + dir.wall.y } });
                    }
                }
            }
            
            if (neighbors.length > 0) {
                const next = neighbors[Math.floor(Math.random() * neighbors.length)];
                this.maze[next.y][next.x] = 0; // Create path
                this.maze[next.wall.y][next.wall.x] = 0; // Remove wall
                stack.push({ x: next.x, y: next.y });
            } else {
                stack.pop();
            }
        }
        
        // Ensure exit is accessible
        this.maze[this.mazeSize - 2][this.mazeSize - 2] = 0;
    }
    
    createMazeGeometry() {
        // Create floor
        const floorGeometry = new THREE.PlaneGeometry(this.mazeSize * this.cellSize, this.mazeSize * this.cellSize);
        const floorMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x333333,
            transparent: true,
            opacity: 0.8
        });
        this.floor = new THREE.Mesh(floorGeometry, floorMaterial);
        this.floor.rotation.x = -Math.PI / 2;
        this.floor.position.y = 0;
        this.floor.position.x = (this.mazeSize - 1) * this.cellSize / 2;
        this.floor.position.z = (this.mazeSize - 1) * this.cellSize / 2;
        this.floor.receiveShadow = true;
        this.scene.add(this.floor);
        
        // Create walls
        const wallGeometry = new THREE.BoxGeometry(this.cellSize, this.wallHeight, this.cellSize);
        const wallMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x666666,
            shininess: 30
        });
        
        for (let y = 0; y < this.mazeSize; y++) {
            for (let x = 0; x < this.mazeSize; x++) {
                if (this.maze[y][x] === 1) {
                    const wall = new THREE.Mesh(wallGeometry, wallMaterial);
                    wall.position.set(x * this.cellSize, this.wallHeight / 2, y * this.cellSize);
                    wall.castShadow = true;
                    wall.receiveShadow = true;
                    this.walls.push(wall);
                    this.scene.add(wall);
                }
            }
        }
        
        // Create exit
        const exitGeometry = new THREE.BoxGeometry(this.cellSize * 0.8, this.wallHeight * 0.8, this.cellSize * 0.8);
        const exitMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x00ff88,
            emissive: 0x004422,
            transparent: true,
            opacity: 0.8
        });
        
        this.exit = new THREE.Mesh(exitGeometry, exitMaterial);
        this.exit.position.set(
            (this.mazeSize - 2) * this.cellSize,
            this.wallHeight / 2,
            (this.mazeSize - 2) * this.cellSize
        );
        this.scene.add(this.exit);
        
        // Exit light
        this.exitLight = new THREE.PointLight(0x00ff88, 2, 8);
        this.exitLight.position.copy(this.exit.position);
        this.exitLight.position.y += 2;
        this.scene.add(this.exitLight);
        
        // Create coins
        this.createCoins();
        
        // Animate exit
        this.animateExit();
    }
    
    createCoins() {
        // Clear existing coins
        this.coins.forEach(coin => this.scene.remove(coin));
        this.coins = [];
        
        // Create coin geometry
        const coinGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 8);
        const coinMaterial = new THREE.MeshPhongMaterial({ 
            color: 0xffd700,
            emissive: 0x332200,
            shininess: 100
        });
        
        // Place coins randomly in open spaces
        const numCoins = Math.floor(this.mazeSize * this.mazeSize * 0.1); // 10% of maze cells
        
        for (let i = 0; i < numCoins; i++) {
            let attempts = 0;
            let placed = false;
            
            while (!placed && attempts < 50) {
                const x = Math.floor(Math.random() * this.mazeSize);
                const z = Math.floor(Math.random() * this.mazeSize);
                
                // Only place coins in open spaces (not walls, not start, not exit)
                if (this.maze[z][x] === 0 && 
                    !(x === 1 && z === 1) && // Not at start
                    !(x === this.mazeSize - 2 && z === this.mazeSize - 2)) { // Not at exit
                    
                    const coin = new THREE.Mesh(coinGeometry, coinMaterial);
                    coin.position.set(x * this.cellSize, 0.5, z * this.cellSize);
                    coin.userData = { type: 'coin', collected: false };
                    coin.castShadow = true;
                    coin.receiveShadow = true;
                    
                    this.coins.push(coin);
                    this.scene.add(coin);
                    placed = true;
                }
                attempts++;
            }
        }
        
        // Animate coins
        this.animateCoins();
    }
    
    animateCoins() {
        const animate = () => {
            this.coins.forEach(coin => {
                if (!coin.userData.collected) {
                    coin.rotation.y += 0.05;
                    coin.position.y = 0.5 + Math.sin(Date.now() * 0.003 + coin.position.x) * 0.1;
                }
            });
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    animateExit() {
        const animate = () => {
            if (this.exit) {
                this.exit.rotation.y += 0.02;
                this.exit.position.y = this.wallHeight / 2 + Math.sin(Date.now() * 0.003) * 0.2;
                this.exitLight.intensity = 2 + Math.sin(Date.now() * 0.005) * 0.5;
            }
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    setupControls() {
        this.controls = new THREE.PointerLockControls(this.camera, document.body);
        this.scene.add(this.controls.getObject());
        
        // Add click handler to enable pointer lock
        document.addEventListener('click', () => {
            if (this.gameStarted && !this.gameWon) {
                this.controls.lock();
            }
        });
    }
    
    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (event) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.moveForward = true;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    this.moveLeft = true;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    this.moveBackward = true;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.moveRight = true;
                    break;
            }
        });
        
        document.addEventListener('keyup', (event) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.moveForward = false;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    this.moveLeft = false;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    this.moveBackward = false;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.moveRight = false;
                    break;
            }
        });
    }
    
    setupMinimap() {
        this.minimapCanvas = document.getElementById('minimap');
        this.minimapCtx = this.minimapCanvas.getContext('2d');
        this.minimapCanvas.width = 200;
        this.minimapCanvas.height = 200;
    }
    
    updateMinimap() {
        if (!this.minimapCtx) return;
        
        const ctx = this.minimapCtx;
        const cellSize = 200 / this.mazeSize;
        
        // Clear canvas
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, 200, 200);
        
        // Draw maze
        for (let y = 0; y < this.mazeSize; y++) {
            for (let x = 0; x < this.mazeSize; x++) {
                if (this.maze[y][x] === 1) {
                    ctx.fillStyle = '#666';
                } else {
                    ctx.fillStyle = '#222';
                }
                ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            }
        }
        
        // Draw exit
        ctx.fillStyle = '#0f8';
        ctx.fillRect((this.mazeSize - 2) * cellSize, (this.mazeSize - 2) * cellSize, cellSize, cellSize);
        
        // Draw player
        const playerX = this.camera.position.x / this.cellSize;
        const playerZ = this.camera.position.z / this.cellSize;
        ctx.fillStyle = '#f84';
        ctx.beginPath();
        ctx.arc(playerX * cellSize + cellSize/2, playerZ * cellSize + cellSize/2, 4, 0, 2 * Math.PI);
        ctx.fill();
    }
    
    checkCollisionAtPosition(position) {
        // Check bounds and wall collision
        const mazeX = Math.floor(position.x / this.cellSize);
        const mazeZ = Math.floor(position.z / this.cellSize);
        
        if (mazeX < 0 || mazeX >= this.mazeSize || mazeZ < 0 || mazeZ >= this.mazeSize) {
            return true; // Out of bounds
        }
        
        if (this.maze[mazeZ] && this.maze[mazeZ][mazeX] === 1) {
            return true; // Wall collision
        }
        
        return false;
    }
    
    checkCoinCollection() {
        const playerPos = this.controls.getObject().position;
        
        this.coins.forEach(coin => {
            if (!coin.userData.collected) {
                const distance = playerPos.distanceTo(coin.position);
                
                if (distance < 1.0) { // Collection radius
                    coin.userData.collected = true;
                    this.coinsCollected++;
                    this.timeLeft += this.timePerCoin;
                    
                    // Hide the coin
                    coin.visible = false;
                    
                    // Update UI
                    this.updateCoinUI();
                    
                    // Play collection sound effect (visual feedback)
                    console.log(`Coin collected! +${this.timePerCoin} seconds! Total coins: ${this.coinsCollected}`);
                }
            }
        });
    }
    
    updateCoinUI() {
        // Update timer display
        document.getElementById('timer').textContent = this.timeLeft;
        
        // Update coins counter
        document.getElementById('coins').textContent = this.coinsCollected;
        
        // Update progress bar
        const progress = (this.timeLeft / 60) * 100;
        document.getElementById('progressBar').style.width = progress + '%';
    }
    
    checkWin() {
        const playerPos = this.controls.getObject().position;
        const exitPos = this.exit.position;
        const distance = playerPos.distanceTo(exitPos);
        
        if (distance < this.cellSize && !this.gameWon) {
            this.gameWon = true;
            this.endGame(true);
        }
    }
    
    updateMovement(delta) {
        if (!this.gameStarted || this.gameWon) return;
        
        const speed = 8.0 * delta;
        const playerPos = this.controls.getObject().position;
        
        // Debug: Check if any movement keys are pressed
        if (this.moveForward || this.moveBackward || this.moveLeft || this.moveRight) {
            console.log('Movement keys detected:', { forward: this.moveForward, backward: this.moveBackward, left: this.moveLeft, right: this.moveRight });
        }
        
        const direction = new THREE.Vector3();
        const newPosition = playerPos.clone();
        
        if (this.moveForward) {
            this.controls.getDirection(direction);
            direction.y = 0;
            direction.normalize();
            direction.multiplyScalar(speed);
            newPosition.add(direction);
            
            if (!this.checkCollisionAtPosition(newPosition)) {
                playerPos.add(direction);
            }
        }
        
        if (this.moveBackward) {
            this.controls.getDirection(direction);
            direction.y = 0;
            direction.normalize();
            direction.multiplyScalar(-speed);
            newPosition.add(direction);
            
            if (!this.checkCollisionAtPosition(newPosition)) {
                playerPos.add(direction);
            }
        }
        
        if (this.moveRight) {
            this.controls.getDirection(direction);
            direction.y = 0;
            direction.normalize();
            direction.cross(this.camera.up);
            direction.multiplyScalar(speed);
            newPosition.add(direction);
            
            if (!this.checkCollisionAtPosition(newPosition)) {
                playerPos.add(direction);
            }
        }
        
        if (this.moveLeft) {
            this.controls.getDirection(direction);
            direction.y = 0;
            direction.normalize();
            direction.cross(this.camera.up);
            direction.multiplyScalar(-speed);
            newPosition.add(direction);
            
            if (!this.checkCollisionAtPosition(newPosition)) {
                playerPos.add(direction);
            }
        }
        
        // Update player light position
        this.playerLight.position.copy(this.camera.position);
        
        // Check for coin collection
        this.checkCoinCollection();
        
        // Check for win condition
        this.checkWin();
    }
    
    updateTimer() {
        if (!this.gameStarted || this.gameWon) return;
        
        this.timeLeft--;
        document.getElementById('timer').textContent = this.timeLeft;
        
        // Update progress bar
        const progress = (this.timeLeft / 60) * 100;
        document.getElementById('progressBar').style.width = progress + '%';
        
        if (this.timeLeft <= 0) {
            this.endGame(false);
        }
    }
    
    startGame() {
        document.getElementById('instructions').style.display = 'none';
        this.controls.lock();
        this.gameStarted = true;
        this.gameWon = false;
        this.timeLeft = 60;
        
        // Reset movement flags
        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;
        
        // Position player at start
        this.controls.getObject().position.set(
            this.cellSize,
            1.6,
            this.cellSize
        );
        
        // Start timer
        this.timer = setInterval(() => this.updateTimer(), 1000);
    }
    
    endGame(won) {
        this.gameStarted = false;
        this.controls.unlock();
        clearInterval(this.timer);
        
        const gameOver = document.getElementById('gameOver');
        const title = document.getElementById('gameOverTitle');
        const text = document.getElementById('gameOverText');
        
        if (won) {
            gameOver.className = 'win';
            title.textContent = '🎉 You Won!';
            text.textContent = `Congratulations! You escaped the maze with ${this.timeLeft} seconds remaining!`;
        } else {
            gameOver.className = 'lose';
            title.textContent = '⏰ Time\'s Up!';
            text.textContent = 'You ran out of time! Try again to escape the maze!';
        }
        
        gameOver.style.display = 'block';
    }
    
    restartGame() {
        // Reset game state
        document.getElementById('gameOver').style.display = 'none';
        this.gameWon = false;
        this.timeLeft = 60;
        document.getElementById('timer').textContent = this.timeLeft;
        document.getElementById('progressBar').style.width = '100%';
        
        // Generate new maze
        this.generateMaze();
        
        // Clear existing walls
        this.walls.forEach(wall => this.scene.remove(wall));
        this.walls = [];
        
        // Remove exit
        if (this.exit) this.scene.remove(this.exit);
        if (this.exitLight) this.scene.remove(this.exitLight);
        
        // Recreate maze
        this.createMazeGeometry();
        
        // Start game
        this.startGame();
    }
    
    showInstructions() {
        document.getElementById('gameOver').style.display = 'none';
        document.getElementById('instructions').style.display = 'block';
        this.gameStarted = false;
        clearInterval(this.timer);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = 0.016; // Approximate 60fps
        this.updateMovement(delta);
        this.updateMinimap();
        this.renderer.render(this.scene, this.camera);
    }
}

// Global game instance
let game;

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    game = new MazeRunner();
});

// Global functions for UI
function startGame() {
    game.startGame();
}

function restartGame() {
    game.restartGame();
}

function showInstructions() {
    game.showInstructions();
}