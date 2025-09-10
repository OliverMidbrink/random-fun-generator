"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
class RandomGeneratorViewProvider {
    constructor(context) {
        this.context = context;
    }
    resolveWebviewView(webviewView) {
        webviewView.webview.options = {
            enableScripts: true
        };
        webviewView.webview.html = this.getHtml();
    }
    getHtml() {
        const nonce = getNonce();
        return `<!DOCTYPE html>
		<html lang="en">
		<head>
		<meta charset="UTF-8">
		<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src https: data:; script-src 'nonce-${nonce}';">
		<meta name="viewport" content="width=device-width, initial-scale=1.0">
		<title>Random Generator</title>
		<style>
			:root { color-scheme: light dark; }
			body { margin: 0; font-family: var(--vscode-font-family, sans-serif); color: var(--vscode-foreground); background: transparent; }
			.wrapper { padding: 8px; }
			.h { margin: 0 0 8px 0; font-size: 16px; font-weight: 600; }
			.card { background: color-mix(in srgb, var(--vscode-editor-background) 85%, transparent); border: 1px solid var(--vscode-editorWidget-border, rgba(255,255,255,.12)); border-radius: 10px; padding: 10px; box-shadow: 0 4px 16px rgba(0,0,0,.15); }
			.section { margin-bottom: 10px; }
			.stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; font-size: 11px; opacity: .8; }
			.stats .big { font-weight: 700; font-size: 18px; opacity: 1; }
			.row { display: flex; align-items: center; justify-content: center; gap: 8px; }
			.btn { border: 0; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-weight: 700; }
			.btn:disabled { opacity: .5; cursor: not-allowed; }
			.btn-primary { background: #2e7d32; color: #fff; }
			.btn-warn { background: #c62828; color: #fff; }
			.btn-alt { background: #6a1b9a; color: #fff; }
			.win { text-align: center; margin: 8px 0; font-weight: 700; padding: 6px 10px; border-radius: 999px; }
			.win-pos { background: linear-gradient(90deg,#ffd54f,#ff8f00); color: #000; }
			.win-neg { background: linear-gradient(90deg,#9e9e9e,#757575); color: #fff; }
			.machine { border: 2px solid rgba(255,215,0,.3); border-radius: 14px; padding: 10px; background: linear-gradient(180deg, rgba(255, 193, 7, .15), rgba(255, 87, 34, .15)); }
			.reels { display: flex; justify-content: center; gap: 10px; }
			.reel { position: relative; width: 84px; height: 110px; background: #fff; color: #000; border-radius: 10px; overflow: hidden; border: 2px solid #ddd; }
			.reel-window-top, .reel-window-bot { position: absolute; left: 0; right: 0; height: 10px; z-index: 10; pointer-events: none; }
			.reel-window-top { top: 0; background: linear-gradient(180deg, rgba(0,0,0,.5), transparent); }
			.reel-window-bot { bottom: 0; background: linear-gradient(0deg, rgba(0,0,0,.5), transparent); }
			.reel-content { position: absolute; width: 100%; left: 0; top: 0; will-change: transform, filter; }
			.symbol { display: flex; align-items: center; justify-content: center; width: 100%; height: 110px; font-size: 42px; font-weight: 700; }
			.symbol-final { display: flex; align-items: center; justify-content: center; width: 100%; height: 110px; font-size: 46px; }
			@keyframes spin-reel-fast { 0% { transform: translate3d(0,0,0); } 25% { transform: translate3d(0,-275px,0);} 50% { transform: translate3d(0,-550px,0);} 75% { transform: translate3d(0,-825px,0);} 100% { transform: translate3d(0,-1100px,0);} }
			.animate-spin-reel { animation: spin-reel-fast .18s linear infinite; filter: blur(1px) brightness(1.1); }
			.reel-stopped { animation: slowdown 1s ease-out forwards; }
			@keyframes slowdown { 0% { transform: translate3d(0,-60px,0); filter: blur(.5px);} 70% { transform: translate3d(0,-10px,0); filter: blur(0);} 100% { transform: translate3d(0,0,0); filter: blur(0);} }
			.paytable { font-size: 11px; opacity: .85; }
			.paytable-row { display: flex; justify-content: space-between; margin: 4px 0; }
			.toggle { position: relative; width: 44px; height: 22px; background: #666; border-radius: 999px; cursor: pointer; }
			.knob { position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; background: #fff; border-radius: 50%; transition: transform .2s ease-in-out; }
			.toggle.on { background: #2e7d32; }
			.toggle.on .knob { transform: translateX(22px); }
		</style>
		</head>
		<body>
			<div class="wrapper">
				<h2 class="h">Random Generator</h2>
				<div class="section card">
					<div style="text-align:center">
						<div style="opacity:.8;font-size:12px">Balance</div>
						<div id="balance" class="big">1000 SEK</div>
						<div class="stats" style="margin-top:6px">
							<div>
								<div>Spins: <span id="spins">0</span></div>
								<div>Expected: <span id="expected">0.0</span> SEK</div>
							</div>
							<div>
								<div>Total Won: <span id="totalWon">0</span> SEK</div>
								<div>Biggest Win: <span id="biggestWin">0</span> SEK</div>
							</div>
						</div>
						<div style="margin-top:6px;border-top:1px solid rgba(255,255,255,.12);padding-top:6px">
							<div class="stats">
								<div>Last Win: <span id="lastWin">0</span> SEK</div>
								<div>Edge: <span id="edge">0.0</span>%</div>
							</div>
						</div>
					</div>
				</div>

				<div class="section card machine">
					<div id="debugOutcome" style="display:none;text-align:center;margin-bottom:8px">
						<span id="debugOutcomeText" class="win win-pos" style="display:inline-block">---</span>
					</div>
					<div class="reels">
						<div class="reel"><div class="reel-content" id="reel0"></div><div class="reel-window-top"></div><div class="reel-window-bot"></div></div>
						<div class="reel"><div class="reel-content" id="reel1"></div><div class="reel-window-top"></div><div class="reel-window-bot"></div></div>
						<div class="reel"><div class="reel-content" id="reel2"></div><div class="reel-window-top"></div><div class="reel-window-bot"></div></div>
					</div>
					<div id="winArea" style="margin:8px 0"></div>
					<div class="row" style="margin:8px 0">
						<button id="betMinus" class="btn btn-warn">-15</button>
						<div style="text-align:center">
							<div style="font-size:12px;opacity:.8">Bet</div>
							<div id="bet" style="font-weight:700;font-size:16px">30 SEK</div>
							<div id="betInfo" style="font-size:10px;opacity:.8">Base payouts</div>
						</div>
						<button id="betPlus" class="btn btn-primary">+15</button>
					</div>
					<div class="row">
						<button id="spinBtn" class="btn btn-primary" style="flex:1">SPIN!</button>
						<button id="autoBtn" class="btn btn-alt">AUTO SPIN</button>
					</div>
				</div>

				<div class="section card">
					<div style="text-align:center;font-weight:700;margin-bottom:6px">Prize Table (at <span id="betSmall">30</span> SEK bet)</div>
					<div class="paytable" id="paytable"></div>
					<div style="border-top:1px solid rgba(255,255,255,.12);margin-top:6px;padding-top:6px;text-align:center;font-size:11px;opacity:.85">
						Expected payout: <span id="exp">0.0</span> SEK per spin
					</div>
				</div>

				<div class="section card">
					<div class="row" style="justify-content:space-between">
						<div>
							<div style="font-weight:600;font-size:12px">Debug Mode</div>
							<div style="font-size:11px;opacity:.8">Show predetermined outcome</div>
						</div>
						<div id="debugToggle" class="toggle"><div class="knob"></div></div>
					</div>
				</div>
			</div>

			<script nonce="${nonce}">
			(function(){
				const SYMBOLS = ['🍒','🍋','🍊','🍇','⭐','💎','🔔','🍀'];
				const OUTCOME_GROUPS = [
					{ type: 'loss', probability: 0.64, payout: 0 },
					{ type: 'small_win', probability: 0.30, payout: 60 },
					{ type: 'medium_win', probability: 0.03, payout: 100 },
					{ type: 'big_win', probability: 0.02, payout: 200 },
					{ type: 'huge_win', probability: 0.01, payout: 300 },
					{ type: 'jackpot', probability: 0.001, payout: 2000 },
				];

				function createExtendedSymbols() {
					const extended = [];
					for (let i = 0; i < 20; i++) extended.push(...SYMBOLS);
					return extended;
				}

				function determineOutcome() {
					const random = Math.random();
					let cumulative = 0;
					for (const outcome of OUTCOME_GROUPS) {
						cumulative += outcome.probability;
						if (random <= cumulative) return outcome;
					}
					return OUTCOME_GROUPS[0];
				}

				function generateSymbolCombination(outcome) {
					if (outcome.type === 'loss') {
						let s;
						do {
							s = [
								SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)],
								SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)],
								SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)]
							];
						} while (s[0]===s[1] || s[1]===s[2] || s[0]===s[2]);
						return s;
					} else if (outcome.type === 'small_win') {
						const match = SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)];
						const different = SYMBOLS.filter(x=>x!==match)[Math.floor(Math.random()*(SYMBOLS.length-1))];
						const pos = Math.floor(Math.random()*3);
						const arr = [match, match, match];
						arr[pos] = different;
						return arr;
					} else {
						const sym = SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)];
						return [sym, sym, sym];
					}
				}

				const extendedSymbols = createExtendedSymbols();
				let finalSymbols = [SYMBOLS[0], SYMBOLS[0], SYMBOLS[0]];
				let reelAnimations = [false,false,false];
				let spinning = false;
				let balance = 1000;
				let bet = 30;
				let lastWin = 0;
				let spinCount = 0;
				let totalWon = 0;
				let biggestWin = 0;
				let autoSpin = false;
				let debugMode = false;
				let currentOutcome = null;
				let currentPredeterminedSymbols = null;

				const q = (id)=>document.getElementById(id);
				const format = (n)=>n.toString();

				function updateStats() {
					const scaling = bet/30;
					const expected = OUTCOME_GROUPS.reduce((s,o)=>s + (o.probability * o.payout * scaling), 0);
					q('balance').textContent = format(balance) + ' SEK';
					q('spins').textContent = format(spinCount);
					q('totalWon').textContent = format(totalWon);
					q('biggestWin').textContent = format(biggestWin);
					q('lastWin').textContent = format(lastWin);
					q('expected').textContent = expected.toFixed(1);
					q('exp').textContent = expected.toFixed(1);
					q('edge').textContent = bet > 0 ? (((bet - expected)/bet)*100).toFixed(1) : '0.0';
					q('bet').textContent = bet + ' SEK';
					q('betSmall').textContent = bet;
					q('betInfo').textContent = bet===15? 'Half payouts' : bet===30? 'Base payouts' : bet===60? 'Double payouts' : (bet/30).toFixed(1)+'x payouts';
					// paytable
					const pt = OUTCOME_GROUPS.filter(o=>o.payout>0).map(o=>{
						const name = o.type==='small_win' ? 'Two of a Kind' : 'Three of a Kind';
						const amount = Math.round(o.payout * scaling);
						const prob = (o.probability*100).toFixed(o.probability < 0.01 ? 2 : 1);
						return '<div class="paytable-row"><span>' + name + '</span><span>' + amount + ' SEK <span style="opacity:.7">(' + prob + '%)</span></span></div>';
					}).join('');
					q('paytable').innerHTML = pt;
				}

				function renderReel(i) {
					const el = q('reel'+i);
					el.className = 'reel-content';
					if (reelAnimations[i]) {
						el.classList.add('animate-spin-reel');
						el.innerHTML = extendedSymbols.map(function(s){ return '<div class="symbol">' + s + '</div>'; }).join('');
					} else {
						el.classList.add('reel-stopped');
						el.innerHTML = '<div class="symbol-final">' + finalSymbols[i] + '</div>';
					}
				}

				function setWinMessage() {
					const area = q('winArea');
					area.innerHTML = '';
					if (!spinning) {
						if (lastWin > 0) {
							area.innerHTML = '<div class="win win-pos">🎉 WIN! +' + lastWin + ' SEK 🎉</div>';
						} else if (spinCount > 0) {
							area.innerHTML = '<div class="win win-neg">😔 Almost! Try again!</div>';
						}
					}
				}

				function applyOutcome(outcome) {
					const scaling = bet/30;
					const winAmount = Math.round(outcome.payout * scaling);
					if (winAmount > 0) {
						lastWin = winAmount;
						balance += winAmount;
						totalWon += winAmount;
						biggestWin = Math.max(biggestWin, winAmount);
					} else {
						lastWin = 0;
					}
				}

				function spin() {
					if (spinning || balance < bet) return;
					spinning = true;
					balance -= bet;
					spinCount += 1;
					reelAnimations = [true,true,true];
					currentOutcome = determineOutcome();
					currentPredeterminedSymbols = generateSymbolCombination(currentOutcome);
					// show debug
					q('debugOutcome').style.display = debugMode ? 'block' : 'none';
					q('debugOutcomeText').textContent = currentPredeterminedSymbols.join(' ');
					for (let i=0;i<3;i++) renderReel(i);
					updateStats();
					setWinMessage();

					const durations = [2000, 2500, 3000];
					durations.forEach((d, i)=>{
						setTimeout(()=>{
							reelAnimations[i] = false;
							finalSymbols[i] = currentPredeterminedSymbols[i];
							renderReel(i);
							if (i===2) {
								setTimeout(()=>{
									spinning = false;
									applyOutcome(currentOutcome);
									currentOutcome = null;
									currentPredeterminedSymbols = null;
									updateStats();
									setWinMessage();
									if (autoSpin && balance >= bet) {
										setTimeout(spin, 1000);
									} else if (autoSpin && balance < bet) {
										autoSpin = false; updateButtons();
									}
								}, 500);
							}
						}, d);
					});
				}

				function changeBet(delta) {
					const nb = Math.max(15, Math.min(120, bet + delta));
					bet = nb;
					updateStats();
					updateButtons();
				}

				function updateButtons() {
					q('spinBtn').disabled = spinning || balance < bet;
					q('autoBtn').disabled = balance < bet;
					q('autoBtn').textContent = autoSpin ? 'STOP AUTO' : 'AUTO SPIN';
				}

				q('spinBtn').addEventListener('click', ()=> spin());
				q('autoBtn').addEventListener('click', ()=> { if (balance >= bet) { autoSpin = !autoSpin; updateButtons(); if (autoSpin && !spinning) spin(); }});
				q('betMinus').addEventListener('click', ()=> changeBet(-15));
				q('betPlus').addEventListener('click', ()=> changeBet(15));
				q('debugToggle').addEventListener('click', ()=> { debugMode = !debugMode; q('debugToggle').classList.toggle('on', debugMode); q('debugOutcome').style.display = debugMode && spinning && currentPredeterminedSymbols ? 'block' : 'none'; });

				// initial render
				for (let i=0;i<3;i++) renderReel(i);
				updateStats();
				updateButtons();
			})();
			</script>
		</body>
		</html>`;
    }
}
RandomGeneratorViewProvider.viewType = 'randomGeneratorView';
function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
function activate(context) {
    const provider = new RandomGeneratorViewProvider(context);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(RandomGeneratorViewProvider.viewType, provider, { webviewOptions: { retainContextWhenHidden: true } }));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map