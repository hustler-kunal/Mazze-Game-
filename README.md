# 🏃‍♂️ 3D Maze Runner

A stunning 3D maze game built with Three.js that's perfect for hackathons! Navigate through a procedurally generated maze in first-person view, racing against time to find the exit.

## 🚀 Features

### Core Gameplay
- **First-Person 3D Experience**: Uses PointerLockControls for immersive gameplay
- **Procedural Maze Generation**: Each game features a unique maze using recursive backtracking algorithm
- **Time Pressure**: 60-second countdown timer adds excitement
- **Collision Detection**: Realistic physics prevent walking through walls
- **Win/Lose Conditions**: Find the glowing exit to win, or lose when time runs out

### Visual Polish
- **Dynamic Lighting**: Ambient lighting + directional shadows + player flashlight
- **Glowing Exit**: Animated, pulsing exit beacon that's easy to spot
- **Atmospheric Effects**: Fog and shadow effects for immersion
- **Smooth Movement**: Fluid WASD + mouse controls
- **Professional UI**: Game timer, progress bar, and win/lose screens

### Extra Features
- **Live Minimap**: Real-time overhead view showing player position
- **Sound-Ready**: Easy to add audio effects and background music
- **Responsive Design**: Works on different screen sizes
- **Restart Functionality**: Play multiple rounds with new mazes

## 🎮 Controls

- **WASD** - Move around the maze
- **Mouse** - Look around (first-person view)
- **Click "Start Game"** - Begin playing
- **ESC** - Exit pointer lock (if needed)

## 🛠️ How to Run

### Option 1: Python Server (Recommended)
```bash
python3 server.py
```
Game will automatically open in your browser at `http://localhost:8000`

### Option 2: Any HTTP Server
```bash
# Using Python's built-in server
python3 -m http.server 8000

# Using Node.js
npx http-server

# Using PHP
php -S localhost:8000
```

### Option 3: Open Directly
Simply open `index.html` in a modern web browser (Chrome, Firefox, Safari, Edge)

## 🏗️ Technical Architecture

### Game Structure
```
MazeRunner Class
├── Scene Setup (Three.js scene, camera, renderer)
├── Maze Generation (Recursive backtracking algorithm)
├── 3D Geometry Creation (Walls, floor, exit)
├── Player Controls (PointerLock + WASD movement)
├── Collision Detection (Raycasting)
├── Game Logic (Timer, win/lose conditions)
└── UI Management (HUD, minimap, menus)
```

### Key Components
- **Three.js Scene**: 3D rendering engine
- **PointerLockControls**: First-person camera movement
- **Recursive Backtracking**: Maze generation algorithm
- **Raycaster**: Collision detection system
- **Canvas Minimap**: 2D overhead view

## 🎨 Customization Ideas

### Easy Modifications
- Change maze size: Modify `this.mazeSize = 21`
- Adjust time limit: Change `this.timeLeft = 60`
- Customize colors: Update material colors in `createMazeGeometry()`
- Add sound effects: Use Web Audio API in event handlers
- Different wall textures: Load images as Three.js textures

### Advanced Features
- **Multiple levels**: Increase maze size/complexity each level
- **Power-ups**: Speed boost, extra time, wall transparency
- **Multiplayer**: Add Socket.io for real-time competition
- **Leaderboards**: Track best completion times
- **Mobile controls**: Touch controls for mobile devices

## 🏆 Hackathon Tips

### Why Judges Will Love This
1. **Visual Impact**: 3D graphics immediately grab attention
2. **Interactive Demo**: Anyone can play and understand instantly
3. **Technical Depth**: Shows knowledge of 3D math, algorithms, and game dev
4. **Polish**: Professional UI and smooth gameplay
5. **Scalable**: Easy to add features and explain extensions

### Presentation Strategy
1. **Live Demo First**: Let judges play for 30 seconds
2. **Explain the Algorithm**: Show maze generation in action
3. **Highlight Technical Challenges**: Collision detection, 3D math
4. **Discuss Extensions**: Multiplayer, mobile, AR/VR potential
5. **Show Code Quality**: Clean, documented, modular architecture

## 📁 File Structure

```
3d-maze-runner/
├── index.html          # Main game page with UI
├── game.js             # Complete game logic and Three.js code
├── server.py           # Python development server
└── README.md           # This documentation
```

## 🌟 Credits

Built with:
- **Three.js** - 3D graphics library
- **Recursive Backtracking** - Maze generation algorithm
- **PointerLockControls** - First-person camera controls
- **Modern JavaScript** - ES6+ features for clean code

Perfect for hackathons, game jams, and portfolio projects! 🚀