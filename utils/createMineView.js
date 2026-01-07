import { MINE_VALUE } from "./Constants.js"

export function mineView(state) {
	const view = {
		minesLeft: document.getElementById("mines-left"),
		timer: document.getElementById("timer"),
		smiley: document.getElementById("smiley"),
		grid: document.getElementById("grid"),
	}

	createFieldButtons(view, state);

	console.log(view)
}

function createFieldButton(row, col) {
	const button = document.createElement('button');

	button.dataset.row = row;
	button.dataset.col = col;

	return button
}

function revealField(state, button) {
	if (button.disabled) return false

	button.disable = true
	button.classList.remove('flagged')

	const { row, col } = getButtonPosition(button);
	const value = state.fields[row][col]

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

	return true
}

function createFieldButtons(view, state) {
	const rows = state.fields.length;
	const cols = state.fields[0].length;

	const buttons = new DocumentFragment();

	for (let row = 0; row < rows; row++) {
		for (let col = 0; col < cols; col++) {
			const button = createFieldButton(row, col);
			button.addEventListener('click', (e) => {
				revealField(state, e.target)
			})

			buttons.append(button)
		}
	}

	view.grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
	view.grid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

	view.grid.append(buttons)
}

function getButtonPosition(button) {
	return {
		row: Number(button.dataset.row),
		col: Number(button.dataset.col)
	}
}
