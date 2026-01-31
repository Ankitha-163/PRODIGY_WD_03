const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const restartButton = document.getElementById('restart');
const pvpButton = document.getElementById('pvp');
const pveButton = document.getElementById('pve');

let gameActive = true;
let currentPlayer = "X";
let gameState = ["", "", "", "", "", "", "", "", ""];
let gameMode = 'pvp'; // 'pvp' or 'pve'

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function handleCellPlayed(clickedCell, clickedCellIndex) {
    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.innerHTML = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusDisplay.innerHTML = `${currentPlayer}'s Turn`;
}

function handleResultValidation() {
    let roundWon = false;
    for (let i = 0; i <= 7; i++) {
        const winCondition = winningConditions[i];
        let a = gameState[winCondition[0]];
        let b = gameState[winCondition[1]];
        let c = gameState[winCondition[2]];
        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusDisplay.innerHTML = `Player ${currentPlayer} has won!`;
        gameActive = false;
        return;
    }

    let roundDraw = !gameState.includes("");
    if (roundDraw) {
        statusDisplay.innerHTML = `Game ended in a draw!`;
        gameActive = false;
        return;
    }

    handlePlayerChange();
}

function handleCellClick(clickedCellEvent) {
    const clickedCell = clickedCellEvent.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (gameState[clickedCellIndex] !== "" || !gameActive) {
        return;
    }

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();

    if (gameMode === 'pve' && gameActive && currentPlayer === 'O') {
        setTimeout(makeAIMove, 500); // Small delay for better UX
    }
}

function makeAIMove() {
    // Simple AI: 1. Win, 2. Block, 3. Random
    let bestMove = -1;

    // 1. Try to win
    bestMove = findBestMove('O');
    
    // 2. Block player X
    if (bestMove === -1) {
        bestMove = findBestMove('X');
    }

    // 3. Pick random available cell
    if (bestMove === -1) {
        const availableMoves = gameState.map((val, idx) => val === "" ? idx : null).filter(val => val !== null);
        if (availableMoves.length > 0) {
            // Try center if available
            if (availableMoves.includes(4)) {
                bestMove = 4;
            } else {
                bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
            }
        }
    }

    if (bestMove !== -1) {
        const cellToPlay = document.querySelector(`.cell[data-index="${bestMove}"]`);
        handleCellPlayed(cellToPlay, bestMove);
        handleResultValidation();
    }
}

function findBestMove(player) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        const values = [gameState[a], gameState[b], gameState[c]];
        
        // Check if 2 cells are filled by 'player' and 1 is empty
        const playerCount = values.filter(v => v === player).length;
        const emptyCount = values.filter(v => v === '').length;

        if (playerCount === 2 && emptyCount === 1) {
            if (gameState[a] === '') return a;
            if (gameState[b] === '') return b;
            if (gameState[c] === '') return c;
        }
    }
    return -1;
}

function handleRestartGame() {
    gameActive = true;
    currentPlayer = "X";
    gameState = ["", "", "", "", "", "", "", "", ""];
    statusDisplay.innerHTML = `X's Turn`;
    document.querySelectorAll('.cell').forEach(cell => {
        cell.innerHTML = "";
        cell.classList.remove('x', 'o');
    });
}

function setGameMode(mode) {
    gameMode = mode;
    if (mode === 'pvp') {
        pvpButton.classList.add('active');
        pveButton.classList.remove('active');
    } else {
        pvpButton.classList.remove('active');
        pveButton.classList.add('active');
    }
    handleRestartGame();
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartButton.addEventListener('click', handleRestartGame);
pvpButton.addEventListener('click', () => setGameMode('pvp'));
pveButton.addEventListener('click', () => setGameMode('pve'));
