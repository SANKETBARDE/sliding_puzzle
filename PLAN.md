# Sliding Puzzle Game - Project Plan

## Overview
A web-based sliding puzzle game where users upload multiple images, one is randomly selected, and divided into a grid of blocks based on difficulty level. The blocks are scrambled with one empty space, and the player must move tiles to restore the original image.

## Core Features

### 1. Image Upload
- File input to accept multiple image uploads (JPG, PNG, etc.)
- Display thumbnails of all uploaded images
- Randomly select one image for the puzzle when game starts
- Validate image size and format

### 2. Difficulty Levels
- **Easy**: 3x3 grid (9 tiles, 8 blocks + 1 empty)
- **Medium**: 4x4 grid (16 tiles, 15 blocks + 1 empty)
- **Hard**: 5x5 grid (25 tiles, 24 blocks + 1 empty)
- User selects difficulty before starting
- Divide the selected image into equal grid blocks based on difficulty
- Display the grid with the original image

### 3. Puzzle Generation
- Create the grid of image slices
- Remove one block to create the empty space
- Scramble the remaining blocks randomly
- Ensure the puzzle is solvable (not all random arrangements are solvable)

### 4. Game Mechanics
- Click a tile adjacent to the empty space to move it
- Support keyboard controls (arrow keys)
- Animation for tile movement
- Prevent invalid moves

### 5. Win Condition
- Check if all tiles are in their correct positions
- Display success message when puzzle is solved
- Show move counter and timer
- Option to restart or upload a new image

### 6. UI/UX
- Clean, responsive design
- Upload area with thumbnails for multiple images
- Difficulty selector with clear labels
- Show the original image as a reference (optional toggle)
- Move counter
- Timer
- Help/instructions modal
- Display which image was randomly selected
- Option to play again with same settings or change difficulty/images

## Technical Stack

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling and animations
- **JavaScript (Vanilla)** - Game logic

### Alternative Option (if preferred)
- React or Vue.js for component-based architecture
- Canvas API for better image manipulation

## Implementation Steps

1. **Project Setup**
   - Create project structure (index.html, styles.css, script.js)
   - Set up basic HTML structure

2. **Image Upload & Preview**
   - Implement multi-file input
   - Display thumbnails of all uploaded images
   - Store image data in an array
   - Add "Remove" button for each uploaded image

3. **Difficulty Selection**
   - Add difficulty selector (Easy/Medium/Hard buttons or dropdown)
   - Map difficulty to grid size (3x3, 4x4, 5x5)
   - Show which difficulty is selected

4. **Game Start**
   - Randomly select one image from uploaded images
   - Use selected difficulty to determine grid size
   - Create grid based on selected size
   - Use CSS Grid for layout
   - Slice image into blocks using Canvas API

5. **Puzzle Logic**
   - Initialize puzzle state with correct positions
   - Implement shuffle algorithm (ensure solvability)
   - Track current state vs solved state

6. **Movement System**
   - Handle click events on tiles
   - Check if move is valid (adjacent to empty space)
   - Swap tile with empty space
   - Animate the movement

7. **Win Detection**
   - Compare current tile positions with solved state
   - Display victory message
   - Show statistics (moves, time, difficulty level)

8. **Polish**
   - Add timer
   - Add move counter
   - Add reference image toggle
   - Responsive design for mobile
   - Keyboard controls
   - Show which image was randomly selected

## Key Technical Details

### Image Slicing
- Use HTML5 Canvas to slice the image
- Each tile is a canvas element or background-image
- Calculate tile dimensions based on image size and grid count

### Random Image Selection
- Store uploaded images in an array
- Use `Math.random()` to select index when game starts
- Display selected image in the game area
- Allow re-roll with same image set

### Solvability
- For sliding puzzles, not all random permutations are solvable
- Use valid shuffle: start with solved state and make random valid moves
- OR use inversion count algorithm to check solvability

### Movement Animation
- CSS transitions for smooth tile movement
- Update grid positions dynamically

## File Structure
```
Game/
├── index.html          # Main HTML structure
├── styles.css          # Styling and animations
├── script.js           # Game logic
└── PLAN.md            # This file
```

## Next Steps
Once you approve this plan, I will:
1. Create the basic HTML structure
2. Implement multi-image upload functionality with thumbnails
3. Add difficulty selector (Easy/Medium/Hard)
4. Implement random image selection
5. Build the grid system based on difficulty
6. Add puzzle logic and movement
7. Polish the UI/UX

Let me know if you'd like any changes to this plan or if you're ready to proceed!
