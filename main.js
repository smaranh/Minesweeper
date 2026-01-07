
import { initGameState, initView } from "./utils/index.js"

const INIT_GAME_STATE = {
	cols: 10,
	rows: 12,
	minesCount: 12
}

function main() {
	const state = initGameState(INIT_GAME_STATE);
	initView(state);
}

main();