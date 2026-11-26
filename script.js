// Game State
let uploadedImages = [];
let selectedDifficulty = null;
let currentImage = null;
let gridSize = 3;
let tiles = [];
let emptyTileIndex = 0;
let moves = 0;
let timerInterval = null;
let seconds = 0;
let gameStarted = false;
let cropImage = null;
let cropScale = 1;
let cropOffsetX = 0;
let cropOffsetY = 0;
let cropDragPointerId = null;
let cropDragX = 0;
let cropDragY = 0;
let cropDialogResolve = null;
let isProcessingUploads = false;
let isAnimating = false;
let isNewBestMoves = false;
let isNewBestTime = false;

// Local Storage Keys
const STORAGE_KEY = 'slidingPuzzleImages';
const PREFS_KEY = 'slidingPuzzlePrefs';
const SCORES_KEY = 'slidingPuzzleScores';

// Default images for each difficulty (generated programmatically)
const defaultImages = {
    easy: null,
    medium: null,
    hard: null
};

// Generate default images
function generateDefaultImages() {
    const colors = {
        easy: ['#10b981', '#34d399', '#06b6d4'],
        medium: ['#059669', '#0891b2', '#0d9488'],
        hard: ['#047857', '#0e7490', '#0f766e']
    };

    Object.keys(colors).forEach(difficulty => {
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 800;
        const ctx = canvas.getContext('2d');

        // Create gradient pattern
        const gradient = ctx.createLinearGradient(0, 0, 800, 800);
        gradient.addColorStop(0, colors[difficulty][0]);
        gradient.addColorStop(0.5, colors[difficulty][1]);
        gradient.addColorStop(1, colors[difficulty][2]);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 800, 800);

        // Add geometric patterns
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 25; i++) {
            ctx.beginPath();
            ctx.arc(400, 400, i * 18, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Add diagonal lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 2;
        for (let i = -800; i < 1600; i += 60) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i + 800, 800);
            ctx.stroke();
        }

        // Add difficulty label with shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 5;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = 'bold 90px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(difficulty.toUpperCase(), 400, 400);

        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        defaultImages[difficulty] = canvas.toDataURL('image/png');
    });
}

// Generate default images on load will be called in DOMContentLoaded

// Difficulty settings
const difficultySettings = {
    easy: { multiplier: 1, label: 'Easy' },
    medium: { multiplier: 2, label: 'Medium' },
    hard: { multiplier: 4, label: 'Hard' }
};

// DOM Elements - Pages
const homePage = document.getElementById('homePage');
const levelPage = document.getElementById('levelPage');
const gamePage = document.getElementById('gamePage');
const settingsPage = document.getElementById('settingsPage');

// Home Page
const playBtn = document.getElementById('playBtn');
const navPlayBtn = document.getElementById('navPlayBtn');
const landingPlayBtn = document.getElementById('landingPlayBtn');
const settingsBtn = document.getElementById('settingsBtn');
const homeImageStatus = document.getElementById('homeImageStatus');

// Level Page
const levelBackBtn = document.getElementById('levelBackBtn');
const levelCards = document.querySelectorAll('.level-card');

// Game Page
const gameBackBtn = document.getElementById('gameBackBtn');
const moveCount = document.getElementById('moveCount');
const timerDisplay = document.getElementById('timer');
const pauseBtn = document.getElementById('pauseBtn');
const puzzleContainer = document.getElementById('puzzleContainer');
const toggleReferenceBtn = document.getElementById('toggleReferenceBtn');
const restartBtn = document.getElementById('restartBtn');
const referencePanel = document.getElementById('referencePanel');
const referenceImg = document.getElementById('referenceImg');
const closeReferenceBtn = document.getElementById('closeReference');

// Settings Page
const settingsBackBtn = document.getElementById('settingsBackBtn');
const imageInput = document.getElementById('imageInput');
const uploadArea = document.getElementById('uploadArea');
const imageGallery = document.getElementById('imageGallery');
const imageCount = document.getElementById('imageCount');
const clearAllBtn = document.getElementById('clearAllBtn');
const soundToggle = document.getElementById('soundToggle');
const cropModal = document.getElementById('cropModal');
const cropCanvas = document.getElementById('cropCanvas');
const cropZoom = document.getElementById('cropZoom');
const cancelCropBtn = document.getElementById('cancelCropBtn');
const applyCropBtn = document.getElementById('applyCropBtn');

// Modals
const winModal = document.getElementById('winModal');
const playAgainBtn = document.getElementById('playAgainBtn');
const backToMenuBtn = document.getElementById('backToMenuBtn');

// Initialize mini grids
function initMiniGrids() {
    document.querySelectorAll('.mini-grid').forEach(grid => {
        let size = 3; // default
        if (grid.classList.contains('mini-grid-3x3')) size = 3;
        else if (grid.classList.contains('mini-grid-4x4')) size = 4;
        else if (grid.classList.contains('mini-grid-5x5')) size = 5;
        
        for (let i = 0; i < size * size; i++) {
            const cell = document.createElement('div');
            grid.appendChild(cell);
        }
    });
}

// Navigation
function showPage(page) {
    homePage.classList.add('hidden');
    levelPage.classList.add('hidden');
    gamePage.classList.add('hidden');
    settingsPage.classList.add('hidden');
    page.classList.remove('hidden');
}

// Event Listeners - Navigation
playBtn.addEventListener('click', () => {
    showPage(levelPage);
});

navPlayBtn.addEventListener('click', () => {
    showPage(levelPage);
});

landingPlayBtn.addEventListener('click', () => {
    showPage(levelPage);
});

settingsBtn.addEventListener('click', () => {
    showPage(settingsPage);
});

levelBackBtn.addEventListener('click', () => {
    showPage(homePage);
});

gameBackBtn.addEventListener('click', () => {
    stopTimer();
    gameStarted = false;
    showPage(homePage);
});

settingsBackBtn.addEventListener('click', () => {
    showPage(homePage);
});

// Event Listeners - Level Selection
levelCards.forEach(card => {
    card.addEventListener('click', () => {
        selectedDifficulty = card.dataset.difficulty;
        startGame();
    });
});

// Event Listeners - Game Controls
toggleReferenceBtn.addEventListener('click', () => {
    referencePanel.classList.toggle('hidden');
});

closeReferenceBtn.addEventListener('click', () => {
    referencePanel.classList.add('hidden');
});

restartBtn.addEventListener('click', () => {
    if (confirm('Restart the puzzle?')) {
        startNewGame();
    }
});

pauseBtn.addEventListener('click', () => {
    if (gameStarted) {
        gameStarted = false;
        stopTimer();
        pauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        pauseBtn.title = 'Resume';
        pauseBtn.setAttribute('aria-label', 'Resume');
    } else {
        gameStarted = true;
        startTimer();
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        pauseBtn.title = 'Pause';
        pauseBtn.setAttribute('aria-label', 'Pause');
    }
});

// Event Listeners - Settings
imageInput.addEventListener('change', handleImageUpload);
uploadArea.addEventListener('dragover', handleDragOver);
uploadArea.addEventListener('dragleave', handleDragLeave);
uploadArea.addEventListener('drop', handleDrop);
cropZoom.addEventListener('input', () => {
    cropScale = Number(cropZoom.value);
    drawCropPreview();
});
cropCanvas.addEventListener('pointerdown', startCropDrag);
cropCanvas.addEventListener('pointermove', moveCropImage);
cropCanvas.addEventListener('pointerup', endCropDrag);
cropCanvas.addEventListener('pointercancel', endCropDrag);
cancelCropBtn.addEventListener('click', () => finishCropDialog(null));
applyCropBtn.addEventListener('click', applyImageCrop);
cropModal.addEventListener('click', (e) => {
    if (e.target === cropModal) finishCropDialog(null);
});
clearAllBtn.addEventListener('click', () => {
    if (confirm('Clear all images?')) {
        uploadedImages = [];
        updateImageGallery();
        updateHomeImageStatus();
        localStorage.removeItem(STORAGE_KEY);
    }
});

soundToggle.addEventListener('change', savePreferences);

// Event Listeners - Modals
playAgainBtn.addEventListener('click', startNewGame);
backToMenuBtn.addEventListener('click', () => {
    winModal.classList.add('hidden');
    stopTimer();
    gameStarted = false;
    showPage(homePage);
});

// Keyboard controls
document.addEventListener('keydown', handleKeyPress);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    generateDefaultImages();
    initMiniGrids();
    loadImagesFromStorage();
    loadPreferences();
    updateHomeImageStatus();
});

// Image Upload Functions
function handleImageUpload(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
}

function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
    processFiles(files);
}

async function processFiles(files) {
    if (isProcessingUploads || files.length === 0) return;

    isProcessingUploads = true;
    try {
        for (const file of files) {
            if (!file.type.startsWith('image/')) {
                alert('Please choose image files only.');
                continue;
            }
            if (file.size > 20 * 1024 * 1024) {
                alert(`${file.name} is larger than 20 MB. Please choose a smaller image.`);
                continue;
            }
            if (uploadedImages.length >= 5) {
                alert('You can keep up to 5 custom images.');
                break;
            }
            const imageData = await readImageFile(file);
            const croppedImage = await openCropDialog(imageData);
            if (croppedImage) {
                uploadedImages.push(croppedImage);
                updateImageGallery();
                updateHomeImageStatus();
                saveImagesToStorage();
            }
        }
    } catch (error) {
        console.error('Failed to process uploaded image:', error);
        alert('Could not open this image. Please try a different file.');
    } finally {
        isProcessingUploads = false;
        imageInput.value = '';
    }
}

function readImageFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error || new Error('Failed to read image file'));
        reader.readAsDataURL(file);
    });
}

function openCropDialog(imageData) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
            cropImage = image;
            cropScale = 1;
            cropOffsetX = 0;
            cropOffsetY = 0;
            cropZoom.value = '1';
            drawCropPreview();
            cropDialogResolve = resolve;
            cropModal.classList.remove('hidden');
        };
        image.onerror = () => reject(new Error('Failed to decode uploaded image'));
        image.src = imageData;
    });
}

function drawCropPreview() {
    if (!cropImage) return;

    const context = cropCanvas.getContext('2d');
    const baseScale = Math.max(
        cropCanvas.width / cropImage.width,
        cropCanvas.height / cropImage.height
    );
    const scale = baseScale * cropScale;
    const imageWidth = cropImage.width * scale;
    const imageHeight = cropImage.height * scale;
    const minX = (cropCanvas.width - imageWidth) / 2;
    const minY = (cropCanvas.height - imageHeight) / 2;
    const maxX = -minX;
    const maxY = -minY;

    cropOffsetX = Math.min(maxX, Math.max(minX, cropOffsetX));
    cropOffsetY = Math.min(maxY, Math.max(minY, cropOffsetY));
    context.clearRect(0, 0, cropCanvas.width, cropCanvas.height);
    context.drawImage(
        cropImage,
        (cropCanvas.width - imageWidth) / 2 + cropOffsetX,
        (cropCanvas.height - imageHeight) / 2 + cropOffsetY,
        imageWidth,
        imageHeight
    );
}

function startCropDrag(e) {
    if (!cropImage) return;
    cropDragPointerId = e.pointerId;
    cropDragX = e.clientX;
    cropDragY = e.clientY;
    cropCanvas.setPointerCapture(e.pointerId);
}

function moveCropImage(e) {
    if (e.pointerId !== cropDragPointerId) return;
    const bounds = cropCanvas.getBoundingClientRect();
    cropOffsetX += (e.clientX - cropDragX) * (cropCanvas.width / bounds.width);
    cropOffsetY += (e.clientY - cropDragY) * (cropCanvas.height / bounds.height);
    cropDragX = e.clientX;
    cropDragY = e.clientY;
    drawCropPreview();
}

function endCropDrag(e) {
    if (e.pointerId !== cropDragPointerId) return;
    cropDragPointerId = null;
    if (cropCanvas.hasPointerCapture(e.pointerId)) {
        cropCanvas.releasePointerCapture(e.pointerId);
    }
}

function applyImageCrop() {
    if (!cropImage) return;

    const baseScale = Math.max(
        cropCanvas.width / cropImage.width,
        cropCanvas.height / cropImage.height
    );
    const scale = baseScale * cropScale;
    const imageX = (cropCanvas.width - cropImage.width * scale) / 2 + cropOffsetX;
    const imageY = (cropCanvas.height - cropImage.height * scale) / 2 + cropOffsetY;
    const sourceX = Math.max(0, -imageX / scale);
    const sourceY = Math.max(0, -imageY / scale);
    const sourceSize = cropCanvas.width / scale;
    const output = document.createElement('canvas');
    output.width = 800;
    output.height = 800;
    output.getContext('2d').drawImage(
        cropImage,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        output.width,
        output.height
    );
    finishCropDialog(output.toDataURL('image/png'));
}

function finishCropDialog(result) {
    if (!cropDialogResolve) return;
    cropModal.classList.add('hidden');
    cropImage = null;
    cropDialogResolve(result);
    cropDialogResolve = null;
}

function updateImageGallery() {
    imageGallery.innerHTML = '';
    uploadedImages.forEach((imgSrc, index) => {
        const imageItem = document.createElement('div');
        imageItem.className = 'image-item';
        
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = `Uploaded image ${index + 1}`;
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-image';
        removeBtn.innerHTML = '<i class="fas fa-times"></i>';
        removeBtn.onclick = () => removeImage(index);
        
        imageItem.appendChild(img);
        imageItem.appendChild(removeBtn);
        imageGallery.appendChild(imageItem);
    });
    
    imageCount.textContent = `${uploadedImages.length} image${uploadedImages.length !== 1 ? 's' : ''}`;
}

function removeImage(index) {
    uploadedImages.splice(index, 1);
    updateImageGallery();
    updateHomeImageStatus();
    saveImagesToStorage();
}

function updateHomeImageStatus() {
    if (uploadedImages.length === 0) {
        homeImageStatus.innerHTML = '<i class="fas fa-check-circle"></i> Default images ready';
    } else {
        homeImageStatus.innerHTML = `<i class="fas fa-images"></i> ${uploadedImages.length} image${uploadedImages.length !== 1 ? 's' : ''} loaded`;
    }
}

// Local Storage Functions
function saveImagesToStorage() {
    try {
        // Limit to 5 images to avoid storage quota issues
        const imagesToSave = uploadedImages.slice(0, 5);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(imagesToSave));
        console.log('Images saved to storage');
    } catch (e) {
        console.error('Failed to save images to storage:', e);
        // Don't show alert - images will work for this session
        console.log('Images will work for this session only');
    }
}

function loadImagesFromStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            uploadedImages = Array.isArray(parsed)
                ? parsed.filter(src => typeof src === 'string').slice(0, 5)
                : [];
            console.log('Loaded', uploadedImages.length, 'images from storage');
        }
    } catch (e) {
        console.error('Failed to load images from storage:', e);
        uploadedImages = [];
    }
}

function savePreferences() {
    const prefs = {
        sound: soundToggle.checked
    };
    try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (error) {
        console.error('Failed to save preferences:', error);
    }
}

function loadPreferences() {
    try {
        const saved = localStorage.getItem(PREFS_KEY);
        if (saved) {
            const prefs = JSON.parse(saved);
            soundToggle.checked = prefs.sound !== undefined ? prefs.sound : true;
        }
    } catch (e) {
        console.error('Failed to load preferences:', e);
    }
}

// Score System
function saveScore() {
    try {
        const scores = JSON.parse(localStorage.getItem(SCORES_KEY) || '{}');
        const difficulty = selectedDifficulty;
        const previous = scores[difficulty] || { bestMoves: null, bestTime: null };
        isNewBestMoves = previous.bestMoves === null || moves < previous.bestMoves;
        isNewBestTime = previous.bestTime === null || seconds < previous.bestTime;
        
        if (!scores[difficulty]) {
            scores[difficulty] = { bestMoves: null, bestTime: null };
        }
        
        // Update best moves (lower is better)
        if (scores[difficulty].bestMoves === null || moves < scores[difficulty].bestMoves) {
            scores[difficulty].bestMoves = moves;
        }
        
        // Update best time (lower is better)
        if (scores[difficulty].bestTime === null || seconds < scores[difficulty].bestTime) {
            scores[difficulty].bestTime = seconds;
        }
        
        localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
        console.log('Score saved:', scores);
    } catch (e) {
        console.error('Failed to save score:', e);
    }
}

function getHighScores() {
    try {
        const scores = JSON.parse(localStorage.getItem(SCORES_KEY) || '{}');
        return scores;
    } catch (e) {
        console.error('Failed to load scores:', e);
        return {};
    }
}

function updateHighScoreDisplay() {
    const scores = getHighScores();
    const difficulty = selectedDifficulty;
    const display = document.getElementById('highScoreDisplay');

    const bestMoves = scores[difficulty]?.bestMoves;
    const bestTime = scores[difficulty]?.bestTime;
    if (typeof bestMoves !== 'number' || typeof bestTime !== 'number') {
        display.innerHTML = '';
        return;
    }

    // Clear previous high score display
    display.innerHTML = '';

    // Add high score info if exists
    if (typeof bestMoves === 'number' && typeof bestTime === 'number') {
        display.innerHTML = `
            <div class="high-score-info">
                <p><i class="fas fa-trophy"></i> Best for ${difficultySettings[difficulty].label}:</p>
                <p>${bestMoves} moves, ${formatTime(bestTime)} time</p>
            </div>
        `;
    }

    // Check if this is a new high score
    if (isNewBestMoves) {
        display.innerHTML += '<p class="new-record"><i class="fas fa-star"></i> NEW BEST MOVES!</p>';
    }
    if (isNewBestTime) {
        display.innerHTML += '<p class="new-record"><i class="fas fa-star"></i> NEW BEST TIME!</p>';
    }
}

// Game Functions
function startGame() {
    if (!selectedDifficulty) return;
    
    // Select image - use uploaded if available, otherwise use default for difficulty
    if (uploadedImages.length > 0) {
        const randomIndex = Math.floor(Math.random() * uploadedImages.length);
        currentImage = uploadedImages[randomIndex];
    } else {
        currentImage = defaultImages[selectedDifficulty];
    }
    
    // Switch to game view
    showPage(gamePage);
    
    // Reset stats
    moves = 0;
    seconds = 0;
    gameStarted = true;
    isAnimating = false;
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    pauseBtn.title = 'Pause';
    pauseBtn.setAttribute('aria-label', 'Pause');
    updateStats();
    
    // Create puzzle
    createPuzzle();
    
    // Start timer
    startTimer();
}

function startNewGame() {
    winModal.classList.add('hidden');
    
    // Reset and start new game with same settings
    moves = 0;
    seconds = 0;
    gameStarted = true;
    isAnimating = false;
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    pauseBtn.title = 'Pause';
    pauseBtn.setAttribute('aria-label', 'Pause');
    updateStats();
    startTimer();
    
    // Select new image
    if (uploadedImages.length > 0) {
        const randomIndex = Math.floor(Math.random() * uploadedImages.length);
        currentImage = uploadedImages[randomIndex];
    } else {
        // Regenerate default image with new colors for variety
        regenerateDefaultImage(selectedDifficulty);
        currentImage = defaultImages[selectedDifficulty];
    }
    
    createPuzzle();
}

function regenerateDefaultImage(difficulty) {
    const colors = {
        easy: ['#10b981', '#34d399', '#06b6d4'],
        medium: ['#059669', '#0891b2', '#0d9488'],
        hard: ['#047857', '#0e7490', '#0f766e']
    };

    const difficultyColors = colors[difficulty];
    const randomOffset = Math.random() * 20 - 10;

    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');

    // Create gradient pattern with green/cyan colors
    const gradient = ctx.createLinearGradient(0, 0, 800, 800);
    gradient.addColorStop(0, difficultyColors[0]);
    gradient.addColorStop(0.5, difficultyColors[1]);
    gradient.addColorStop(1, difficultyColors[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 800);

    // Add geometric patterns
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 25; i++) {
        ctx.beginPath();
        ctx.arc(400, 400, i * 18, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Add diagonal lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    for (let i = -800; i < 1600; i += 60) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 800, 800);
        ctx.stroke();
    }

    // Add difficulty label with shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.font = 'bold 90px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(difficulty.toUpperCase(), 400, 400);

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    defaultImages[difficulty] = canvas.toDataURL('image/png');
}

function createPuzzle() {
    puzzleContainer.innerHTML = '';
    
    // Define grid size based on difficulty
    const gridSizeMap = {
        easy: 3,
        medium: 4,
        hard: 5
    };
    
    const gridCount = gridSizeMap[selectedDifficulty];
    const totalTiles = gridCount * gridCount;
    
    // Update reference image
    referenceImg.src = currentImage;
    
    // Calculate display size
    const maxDisplaySize = Math.min(500, window.innerWidth - 100);
    const tileSize = Math.floor(maxDisplaySize / gridCount);
    const puzzleSize = tileSize * gridCount;
    
    // Load image and create canvas tiles
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
        // Create a canvas to resize and crop the image to a square
        const canvas = document.createElement('canvas');
        canvas.width = puzzleSize;
        canvas.height = puzzleSize;
        const ctx = canvas.getContext('2d');
        
        // Draw image to fill the square (cover)
        const scale = Math.max(puzzleSize / img.width, puzzleSize / img.height);
        const x = (puzzleSize - img.width * scale) / 2;
        const y = (puzzleSize - img.height * scale) / 2;
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        
        // Create grid
        const grid = document.createElement('div');
        grid.className = 'puzzle-grid';
        grid.style.gridTemplateColumns = `repeat(${gridCount}, ${tileSize}px)`;
        grid.style.gridTemplateRows = `repeat(${gridCount}, ${tileSize}px)`;
        grid.style.width = `${puzzleSize}px`;
        grid.style.height = `${puzzleSize}px`;
        
        // Create tiles using canvas slices
        tiles = [];
        for (let i = 0; i < totalTiles; i++) {
            const tile = document.createElement('div');
            tile.className = 'puzzle-tile';
            tile.style.width = `${tileSize}px`;
            tile.style.height = `${tileSize}px`;
            
            if (i === totalTiles - 1) {
                // Empty tile
                tile.classList.add('empty');
                emptyTileIndex = i;
            } else {
                // Create a canvas for this tile's image slice
                const tileCanvas = document.createElement('canvas');
                tileCanvas.width = tileSize;
                tileCanvas.height = tileSize;
                const tileCtx = tileCanvas.getContext('2d');
                
                // Calculate source position
                const row = Math.floor(i / gridCount);
                const col = i % gridCount;
                const sourceX = col * tileSize;
                const sourceY = row * tileSize;
                
                // Draw the slice
                tileCtx.drawImage(canvas, sourceX, sourceY, tileSize, tileSize, 0, 0, tileSize, tileSize);
                
                // Set as background
                tile.style.backgroundImage = `url(${tileCanvas.toDataURL()})`;
                tile.style.backgroundSize = 'cover';
                tile.dataset.originalIndex = i;
                tile.dataset.position = i; // Current position in grid
                tile.addEventListener('click', (e) => handleTileClick(e.currentTarget));
            }
            
            tiles.push({
                element: tile,
                originalIndex: i,
                position: i
            });
            
            grid.appendChild(tile);
        }
        
        puzzleContainer.appendChild(grid);
        
        // Store grid dimensions
        gridSize = gridCount;
        
        // Highlight movable tiles
        highlightMovableTiles();
        
        // Shuffle puzzle
        shufflePuzzle();
    };
    
    img.onerror = () => {
        console.error('Failed to load image');
        alert('Failed to load image. Please try a different image.');
    };
    
    img.src = currentImage;
}

function shufflePuzzle() {
    // Calculate total tiles
    const totalTiles = tiles.length;
    
    // Perform random valid moves to ensure solvability
    const shuffleMoves = totalTiles * 30;
    
    for (let i = 0; i < shuffleMoves; i++) {
        const neighbors = getNeighbors(emptyTileIndex);
        const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
        
        // Direct position swap without animation
        const tile1 = tiles.find(t => t.position === randomNeighbor);
        const tile2 = tiles.find(t => t.position === emptyTileIndex);
        
        if (tile1 && tile2) {
            tile1.position = emptyTileIndex;
            tile2.position = randomNeighbor;
            emptyTileIndex = randomNeighbor;
        }
    }

    // A shuffled valid state should never start solved.
    if (checkWin()) {
        const neighbor = getNeighbors(emptyTileIndex)[0];
        const tile = tiles.find(t => t.position === neighbor);
        const empty = tiles.find(t => t.position === emptyTileIndex);
        if (tile && empty) {
            tile.position = emptyTileIndex;
            empty.position = neighbor;
            emptyTileIndex = neighbor;
        }
    }
    
    // Rebuild DOM after shuffle
    rebuildDOM();
    
    moves = 0;
    updateStats();
    
    // Highlight movable tiles after shuffle
    highlightMovableTiles();
}

function rebuildDOM() {
    const grid = puzzleContainer.querySelector('.puzzle-grid');
    
    // Sort tiles by position
    const sortedTiles = [...tiles].sort((a, b) => a.position - b.position);
    
    // Clear and re-append
    grid.innerHTML = '';
    sortedTiles.forEach(tile => {
        grid.appendChild(tile.element);
    });
}

function getNeighbors(index) {
    const neighbors = [];
    const totalTiles = tiles.length;
    const gridWidth = gridSize;
    
    const row = Math.floor(index / gridWidth);
    const col = index % gridWidth;
    
    if (row > 0) neighbors.push(index - gridWidth); // Up
    if (row < Math.floor(totalTiles / gridWidth) - 1) neighbors.push(index + gridWidth); // Down
    if (col > 0) neighbors.push(index - 1); // Left
    if (col < gridWidth - 1) neighbors.push(index + 1); // Right
    
    return neighbors;
}

function handleTileClick(clickedTile) {
    if (!gameStarted || isAnimating) return;

    // Find the tile object that was clicked
    const tileObj = tiles.find(t => t.element === clickedTile);
    if (!tileObj || tileObj.element.classList.contains('empty')) return;

    const clickedPosition = tileObj.position;

    // Check if adjacent to empty tile
    const neighbors = getNeighbors(emptyTileIndex);
    if (neighbors.includes(clickedPosition)) {
        if (moveTile(clickedPosition, emptyTileIndex)) {
            moves++;
            updateStats();
        }
    }
}

function moveTile(fromPosition, toPosition) {
    if (isAnimating) return false;
    // Find tiles at these positions
    const movingTile = tiles.find(t => t.position === fromPosition);
    const emptyTile = tiles.find(t => t.position === toPosition);

    if (!movingTile || !emptyTile) return false;
    isAnimating = true;

    // Calculate animation
    const gridWidth = gridSize;
    const row1 = Math.floor(fromPosition / gridWidth);
    const col1 = fromPosition % gridWidth;
    const row2 = Math.floor(toPosition / gridWidth);
    const col2 = toPosition % gridWidth;

    const tileSize = parseFloat(movingTile.element.style.width);
    const gap = 1;
    const deltaX = (col2 - col1) * (tileSize + gap);
    const deltaY = (row2 - row1) * (tileSize + gap);

    // Animate
    movingTile.element.classList.add('moving');
    movingTile.element.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

    setTimeout(() => {
        movingTile.element.classList.remove('moving');
        movingTile.element.style.transform = '';

        // Update positions
        movingTile.position = toPosition;
        emptyTile.position = fromPosition;
        emptyTileIndex = fromPosition;

        // Swap in DOM
        swapInDOM(movingTile.element, emptyTile.element);
        isAnimating = false;
        playMoveSound();

        // Highlight movable tiles
        highlightMovableTiles();

        // Check for win after positions are updated
        if (checkWin()) {
            handleWin();
        }
    }, 300);
    return true;
}

function swapInDOM(elem1, elem2) {
    const grid = puzzleContainer.querySelector('.puzzle-grid');
    const temp = document.createElement('div');
    grid.insertBefore(temp, elem1);
    grid.insertBefore(elem1, elem2);
    grid.insertBefore(elem2, temp);
    grid.removeChild(temp);
}

function highlightMovableTiles() {
    // Remove movable class from all tiles
    tiles.forEach(tile => {
        tile.element.classList.remove('movable');
    });
    
    // Get neighbors of empty tile
    const neighbors = getNeighbors(emptyTileIndex);
    
    // Add movable class to neighbors
    neighbors.forEach(position => {
        const tile = tiles.find(t => t.position === position);
        if (tile && !tile.element.classList.contains('empty')) {
            tile.element.classList.add('movable');
        }
    });
}



function handleKeyPress(e) {
    if (!gameStarted) return;

    const totalTiles = tiles.length;
    const gridWidth = gridSize;

    const row = Math.floor(emptyTileIndex / gridWidth);
    const col = emptyTileIndex % gridWidth;
    let targetPosition = -1;

    switch (e.key) {
        case 'ArrowUp':
            if (row < Math.floor(totalTiles / gridWidth) - 1) targetPosition = emptyTileIndex + gridWidth;
            break;
        case 'ArrowDown':
            if (row > 0) targetPosition = emptyTileIndex - gridWidth;
            break;
        case 'ArrowLeft':
            if (col < gridWidth - 1) targetPosition = emptyTileIndex + 1;
            break;
        case 'ArrowRight':
            if (col > 0) targetPosition = emptyTileIndex - 1;
            break;
    }

    if (targetPosition !== -1) {
        e.preventDefault();
        if (moveTile(targetPosition, emptyTileIndex)) {
            moves++;
            updateStats();
        }
    }
}

function checkWin() {
    const totalTiles = tiles.length;
    return tiles.every(tile => {
        if (tile.element.classList.contains('empty')) {
            return tile.position === totalTiles - 1;
        }
        return tile.position === tile.originalIndex;
    });
}

function handleWin() {
    gameStarted = false;
    stopTimer();
    
    // Save score
    saveScore();
    
    // Show win animation
    showWinAnimation();
    
    // Show win modal
    document.getElementById('finalMoves').textContent = moves;
    document.getElementById('finalTime').textContent = formatTime(seconds);
    document.getElementById('finalDifficulty').textContent = difficultySettings[selectedDifficulty].label;
    
    // Update high score display
    updateHighScoreDisplay();
    
    winModal.classList.remove('hidden');
}

function showWinAnimation() {
    // Create confetti effect
    for (let i = 0; i < 50; i++) {
        createConfetti();
    }
}

function createConfetti() {
    const confetti = document.createElement('div');
    const colors = ['#10b981', '#34d399', '#06b6d4', '#059669', '#0891b2', '#0d9488', '#14b8a6'];
    confetti.style.cssText = `
        position: fixed;
        width: ${8 + Math.random() * 8}px;
        height: ${8 + Math.random() * 8}px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        left: ${Math.random() * 100}vw;
        top: -20px;
        z-index: 9999;
        pointer-events: none;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation: fall ${2 + Math.random() * 2}s linear forwards;
        box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
    `;
    document.body.appendChild(confetti);

    setTimeout(() => confetti.remove(), 4000);
}

// Timer Functions
function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
        seconds++;
        updateStats();
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateStats() {
    moveCount.textContent = moves;
    timerDisplay.textContent = formatTime(seconds);
}

function playMoveSound() {
    if (!soundToggle.checked) return;
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const context = playMoveSound.context || new AudioContext();
        playMoveSound.context = context;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = 220;
        gain.gain.setValueAtTime(0.035, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.08);
    } catch (error) {
        console.error('Unable to play move sound:', error);
    }
}
