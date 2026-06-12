const boardElement = document.getElementById('board');
const statusElement = document.getElementById('status');
const gameModeSelect = document.getElementById('gameMode');
const playerSymbolSelect = document.getElementById('playerSymbol');
const restartButton = document.getElementById('restartButton');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const scoreTie = document.getElementById('scoreTie');

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let boardState = Array(9).fill('');
let currentPlayer = 'X';
let isGameActive = true;
const score = { X: 0, O: 0, Tie: 0 };

function updateStatus(message) {
  statusElement.textContent = message;
}

function updateScores() {
  scoreX.textContent = score.X;
  scoreO.textContent = score.O;
  scoreTie.textContent = score.Tie;
}

function resetBoard() {
  boardState = Array(9).fill('');
  currentPlayer = playerSymbolSelect.value;
  isGameActive = true;
  boardElement.querySelectorAll('.cell').forEach((cell) => {
    cell.textContent = '';
    cell.disabled = false;
  });
  updateStatus(`Player ${currentPlayer} starts now.`);

  if (gameModeSelect.value === 'computer' && currentPlayer !== playerSymbolSelect.value) {
    window.requestAnimationFrame(computerMove);
  }
}

function getWinner(board) {
  for (const combo of winningCombinations) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  if (board.every((cell) => cell)) {
    return 'Tie';
  }
  return null;
}

function endGame(winner) {
  isGameActive = false;
  boardElement.querySelectorAll('.cell').forEach((cell) => (cell.disabled = true));

  if (winner === 'Tie') {
    score.Tie += 1;
    updateStatus('It’s a tie. Play again!');
  } else {
    score[winner] += 1;
    updateStatus(`Player ${winner} wins!`);
  }
  updateScores();
}

function isComputerTurn() {
  return gameModeSelect.value === 'computer' && currentPlayer !== playerSymbolSelect.value;
}

function makeMove(index) {
  if (!isGameActive || boardState[index]) return;

  boardState[index] = currentPlayer;
  const cell = boardElement.querySelector(`[data-index="${index}"]`);
  cell.textContent = currentPlayer;
  cell.disabled = true;

  const winner = getWinner(boardState);
  if (winner) {
    endGame(winner);
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateStatus(`Player ${currentPlayer}'s turn.`);

  if (isComputerTurn()) {
    window.requestAnimationFrame(computerMove);
  }
}

function computeBestMove(board, player, aiPlayer) {
  const availableIndices = board
    .map((cell, index) => (cell === '' ? index : null))
    .filter((index) => index !== null);

  const opponent = player === 'X' ? 'O' : 'X';
  const winner = getWinner(board);
  if (winner !== null) {
    if (winner === 'Tie') return { score: 0 };
    return { score: winner === aiPlayer ? 1 : -1 };
  }

  const moves = [];
  for (const index of availableIndices) {
    const nextBoard = [...board];
    nextBoard[index] = player;
    const result = computeBestMove(nextBoard, opponent, aiPlayer);
    moves.push({ index, score: result.score });
  }

  if (player === aiPlayer) {
    return moves.reduce((best, move) => (move.score > best.score ? move : best), moves[0]);
  }

  return moves.reduce((best, move) => (move.score < best.score ? move : best), moves[0]);
}

function computerMove() {
  if (!isGameActive) return;

  const aiSymbol = currentPlayer;
  const move = computeBestMove(boardState, aiSymbol, aiSymbol);
  if (move && typeof move.index === 'number') {
    makeMove(move.index);
  }
}

function handleCellClick(event) {
  const index = Number(event.target.dataset.index);
  if (boardState[index] || !isGameActive || isComputerTurn()) return;
  makeMove(index);
}

boardElement.querySelectorAll('.cell').forEach((cell) => {
  cell.addEventListener('click', handleCellClick);
});

gameModeSelect.addEventListener('change', resetBoard);
playerSymbolSelect.addEventListener('change', resetBoard);
restartButton.addEventListener('click', resetBoard);

resetBoard();
updateScores();
