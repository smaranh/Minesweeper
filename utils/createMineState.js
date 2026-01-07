import { MINE_VALUE } from "./Constants.js"

export function initGameState({ cols, rows, minesCount }) {
	const state = {
		minesCount,
		minesLeft: minesCount,
		isGameOver: false,
		fieldsLeft: cols * rows,
		fields: Array.from({ length: rows }, () => Array.from({ length: cols }).fill(MINE_VALUE.EMPTY)),
		timerStart: undefined,
		timerInterval: undefined,
	};

	insertMines(state, minesCount);

	return state;
}

function updateMineNeighbors(state, row, col) {
	const cols = state.fields[0].length
	const rows = state.fields.length

	const surroundingCells = [
		[row - 1, col - 1],
		[row - 1, col],
		[row - 1, col + 1],
		[row, col + 1],
		[row + 1, col + 1],
		[row + 1, col],
		[row + 1, col - 1],
		[row, col - 1]
	]

	for (const cell of surroundingCells) {
		const [cellRow, cellCol] = cell
		if (cellRow >= 0 && cellRow < rows && cellCol >= 0 && cellCol < cols) {
			if (state.fields[cellRow][cellCol] !== MINE_VALUE.MINE) {
				state.fields[cellRow][cellCol] += 1
			}
		}
	}
}

function insertMines(state, minesCount) {
	const size = state.fieldsLeft;

	const indices = new Set();
	while (indices.size < minesCount) {
		const index = Math.floor(Math.random() * size)
		indices.add(index)
	}

	const cols = state.fields[0].length
	for (const index of indices) {
		const row = Math.floor(index / cols)
		const col = index % cols

		state.fields[row][col] = MINE_VALUE.MINE
		updateMineNeighbors(state, row, col)
	}

	state.fieldsLeft -= minesCount;
}
