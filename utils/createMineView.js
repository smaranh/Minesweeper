import { MINE_VALUE } from "./Constants.js"
import { initGameState } from "./createMineState.js"

export function initView(state) {
	const view = {
		minesLeft: document.getElementById("mines-left"),
		timer: document.getElementById("timer"),
		smiley: document.getElementById("smiley"),
		grid: document.getElementById("grid"),
	}

	createFieldButtons(view, state);
	resetView(view, state);
	handleGameEvents(view, state);
}

function createFieldButton(row, col) {
	const button = document.createElement('button');

	button.dataset.row = row;
	button.dataset.col = col;

	return button
}

function resetView(view, state) {
	view.smiley.removeAttribute('class');
	view.minesLeft.innerText = `${state.minesLeft}`.padStart(3, '0');
	view.timer.innerText = '000';

	for (const button of view.grid.children) {
		button.innerText = '';
		button.disabled = false;
		button.removeAttribute('class')
	}
}

function restartGame(view, state) {
	clearInterval(state.timerInterval);

	const newState = initGameState({
		rows: state.fields.length,
		cols: state.fields[0].length,
		minesCount: state.minesCount
	});

	Object.assign(state, newState);

	resetView(view, state)
}

function ensureTimerStarted(view, state) {
	if (state.timerInterval) {
		return;
	}

	state.timerStart = new Date();
	state.timerInterval = setInterval(() => {
		const secondsElapsed = Math.floor((new Date() - state.timerStart) / 1000)
		view.timer.innerText = `${secondsElapsed}`.padStart(3, '0')
	}, 1000);
}

function handleGameEvents(view, state) {
	view.smiley.addEventListener('click', () => {
		restartGame(view, state);
	});

	view.grid.addEventListener('contextmenu', (event) => {
		event.preventDefault();
		const button = event.target;
		if (button.disabled) return;
		const isFlagged = button.classList.toggle('flagged');

		state.minesLeft += isFlagged ? -1 : 1;
		view.minesLeft.innerText = `${state.minesLeft}`.padStart(3, '0');
	});

	view.grid.addEventListener('mousedown', (event) => {
		if (state.isGameOver) return;
		if (event.target.tagName !== 'BUTTON') return;
		ensureTimerStarted(view, state);

		if (event.button !== 2) {
			handleFieldReveal(view, state, event.target);
		}
	})
}

function handleFieldReveal(view, state, button) {
	if (button.classList.contains('flagged')) return;

	const { row, col } = getButtonPosition(button);
	const value = state.fields[row][col];

	switch (value) {
		case MINE_VALUE.MINE:
			if (revealField(state, button)) {
				button.classList.add('exploded');
				view.smiley.className = 'lost';
				gameOver(state, view);
			}
			break;

		case MINE_VALUE.EMPTY:
			revealEmptyAreas(view.grid, state, row, col);
			break;

		default:
			revealField(state, button);
	}

	if (state.fieldsLeft === 0) {
		view.smiley.className = 'won';
		gameOver(state, view);
	}
}

function revealEmptyAreas(grid, state, row, col) {
	const rows = state.fields.length;
	const cols = state.fields[0].length;
	const visited = new Set();

	function visit(i, j) {

		if (i < 0 || i >= rows || j < 0 || j >= cols) return;

		const index = j * rows + i;
		if (visited.has(index)) return;
		visited.add(index);
		revealField(state, grid.children[index]);

		if (state.fields[i][j] !== MINE_VALUE.EMPTY) return;

		visit(i, j + 1);
		visit(i, j - 1);
		visit(i - 1, j);
		visit(i + 1, j);
	}

	visit(row, col);
}

function gameOver(state, view) {
	clearInterval(state.timerInterval);
	state.isGameOver = true;

	for (const button of view.grid.children) {
		const { row, col } = getButtonPosition(button);

		if (state.fields[row][col] === MINE_VALUE.MINE) {
			revealField(state, button);
		}
	}
}

function revealField(state, button) {
	if (button.disabled) return false;

	button.disabled = true;
	button.classList.remove('flagged');

	const { row, col } = getButtonPosition(button);
	const value = state.fields[row][col];

	switch (value) {
		case MINE_VALUE.MINE:
			button.className = 'mine';
			break;

		case MINE_VALUE.EMPTY:
			state.fieldsLeft--;
			break;

		default:
			button.className = `value-${value}`;
			button.innerText = value;
			state.fieldsLeft--;
			break;
	}

	return true;
}

function createFieldButtons(view, state) {
	const rows = state.fields.length;
	const cols = state.fields[0].length;

	const buttons = new DocumentFragment();

	for (let row = 0; row < rows; row++) {
		for (let col = 0; col < cols; col++) {
			const button = createFieldButton(row, col);
			buttons.append(button);
		}
	}

	view.grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
	view.grid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

	view.grid.append(buttons);
}

function getButtonPosition(button) {
	return {
		row: Number(button.dataset.row),
		col: Number(button.dataset.col)
	}
}
