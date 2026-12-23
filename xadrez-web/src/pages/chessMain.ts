import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/chess.css';

import { Chess } from 'chess.js';
import { icons, renderClassificationSymbol } from '../assets/icons';
import { getPieceSvg, type PieceCode } from '../assets/pieces';
import { ChessController, otherColor } from '../chess/chessController';
import { ClockManager, formatClockMs } from '../chess/clockManager';
import {
  DIFFICULTIES,
  PIECE_NAMES_PT,
  type Color,
  type DifficultyId,
  type GameMode,
  type GameOverState,
  type Move,
  type PieceSymbol,
  type PromotionPiece,
  type Square,
} from '../chess/types';
import { AiClient } from '../engine/aiClient';
import {
  CLASSIFICATION_META,
  formatEvalLabel,
  type GameReviewReport,
  type ReviewInputMove,
  winProbability,
} from '../engine/moveClassifier';
import { OnlinePeerService, type OnlineMessage, type OnlineStatusKind } from '../services/onlinePeer';
import {
  getActivePlayerIdentity,
  recordActivePlayerResultDetailed,
} from '../services/auth';
import { isSafeAvatarDataUrl, renderAvatarElement } from '../services/avatarImage';
import {
  loadProfileStore,
} from '../services/profiles';
import { formatRatingDisplay } from '../services/rating';
import {
  applyThemeToElement,
  getTimeControlMs,
  loadSettings,
  saveSettings,
  TIME_PRESETS,
  type TimePresetId,
  type UserSettings,
} from '../services/settings';
import { soundService } from '../services/sound';
import { BoardInteraction } from '../ui/boardInteraction';
import { BoardRenderer, type MoveAnimation } from '../ui/boardRenderer';
import { confirmAction, escapeHtml, showToast } from '../ui/dom';
import { AccountModal } from '../ui/accountModal';
import { PromotionModal } from '../ui/promotionModal';
import { ReviewPanel } from '../ui/reviewPanel';
import { SettingsModal } from '../ui/settingsModal';
import { ThemeStudioModal } from '../ui/themeStudioModal';

// ==========================================================================
// State & Core Instances
// ==========================================================================

let settings: UserSettings = loadSettings();
const profileStore = loadProfileStore();
const controller = new ChessController();
const aiClient = new AiClient();

let mode: GameMode = 'ai';
let difficulty: DifficultyId = 'intermediate';
let playerColor: Color = 'w';
let flipped = false;
let selectedSquare: Square | null = null;
let legalMoves: Move[] = [];
let hintMove: { from: Square; to: Square } | null = null;
let hintText = '';
let dragSource: Square | null = null;
let dragTarget: Square | null = null;
let aiThinking = false;
let pendingPromotion = false;
let resultDismissed = false;
let eloAppliedForGame = false;
let lastEloDelta = 0;
let lastRatingNote = '';
let reviewReport: GameReviewReport | null = null;
let reviewOpen = false;
let reviewLoading = false;

// DOM refs
const boardEl = document.getElementById('board') as HTMLElement;
const modeSelect = document.getElementById('mode-select') as HTMLSelectElement;
const difficultySelect = document.getElementById('difficulty-select') as HTMLSelectElement;
const colorSelect = document.getElementById('color-select') as HTMLSelectElement;
const timeSelect = document.getElementById('time-select') as HTMLSelectElement;
const difficultyField = document.getElementById('difficulty-field') as HTMLElement;
const colorField = document.getElementById('color-field') as HTMLElement;
const onlineCard = document.getElementById('online-card') as HTMLElement;
const onlineNameInput = document.getElementById('online-name') as HTMLInputElement;
const onlineRoomInput = document.getElementById('online-room') as HTMLInputElement;
const onlineStatusEl = document.getElementById('online-status') as HTMLElement;
const onlineBadgeEl = document.getElementById('online-badge') as HTMLElement;
const pauseOverlay = document.getElementById('pause-overlay') as HTMLElement;
const resultOverlay = document.getElementById('result-overlay') as HTMLElement;
const resultCard = document.getElementById('result-card') as HTMLElement;
const resultIcon = document.getElementById('result-icon') as HTMLElement;
const resultTitle = document.getElementById('result-title') as HTMLElement;
const resultSubtitle = document.getElementById('result-subtitle') as HTMLElement;
const viewingBanner = document.getElementById('viewing-banner') as HTMLElement;
const historyListEl = document.getElementById('history-list') as HTMLElement;
const btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
const btnPauseLabel = document.getElementById('btn-pause-label') as HTMLElement;
const btnUndo = document.getElementById('btn-undo') as HTMLButtonElement;
const btnRedo = document.getElementById('btn-redo') as HTMLButtonElement;
const btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
const btnResign = document.getElementById('btn-resign') as HTMLButtonElement;
const btnNavFirst = document.getElementById('btn-nav-first') as HTMLButtonElement;
const btnNavPrev = document.getElementById('btn-nav-prev') as HTMLButtonElement;
const btnNavNext = document.getElementById('btn-nav-next') as HTMLButtonElement;
const btnNavLast = document.getElementById('btn-nav-last') as HTMLButtonElement;
const btnOpenReview = document.getElementById('btn-open-review') as HTMLButtonElement;
const btnReviewResult = document.getElementById('btn-review-result') as HTMLButtonElement;
const reviewPanelEl = document.getElementById('review-panel') as HTMLElement;
const evalBarEl = document.getElementById('eval-bar') as HTMLElement;
const evalBarFillEl = document.getElementById('eval-bar-fill') as HTMLElement;
const evalBarLabelEl = document.getElementById('eval-bar-label') as HTMLElement;

const reviewPanel = new ReviewPanel(reviewPanelEl, {
  onSelectPly: (viewIndex) => goToHistoryIndex(viewIndex),
  onClose: () => {
    reviewOpen = false;
    reviewPanel.hide();
    renderAll();
  },
  onCancel: () => {
    aiClient.cancelReview();
    reviewLoading = false;
    reviewOpen = false;
    reviewPanel.hide();
    renderAll();
  },
});

const renderer = new BoardRenderer(boardEl);
const promotionModal = new PromotionModal();

const clockManager = new ClockManager({
  onTick: (snap) => {
    controller.updateLatestClocks({ w: snap.w, b: snap.b });
    renderClocks();
  },
  onTimeout: (loserColor, snap) => {
    const over = controller.timeout(loserColor, { w: snap.w, b: snap.b });
    if (over) {
      aiClient.cancel();
      aiThinking = false;
      interaction.cancelActiveDrag();
      selectedSquare = null;
      legalMoves = [];
      clearHint();
      handleGameOverEffects(over);
      soundService.play('gameover');
      renderAll();
      if (mode === 'online' && online.isConnected()) {
        broadcastOnlineState();
      }
    }
  },
});

const online = new OnlinePeerService({
  onStatus: (msg, kind) => setOnlineStatus(msg, kind),
  onMessage: (msg) => handleOnlineMessage(msg),
  onDisconnected: () => {
    renderOnlineBadge();
    renderPlayersAndClocks();
  },
});

// ==========================================================================
// Helpers & Guards
// ==========================================================================

function isGameInProgress(): boolean {
  return controller.getPlyCount() > 0 && !controller.isGameOver();
}

function isAiTurn(): boolean {
  return (
    mode === 'ai' &&
    controller.isViewingLatest() &&
    !controller.isGameOver() &&
    controller.getTurn() !== playerColor
  );
}

function canHumanInteract(): boolean {
  if (controller.isGameOver()) return false;
  if (pendingPromotion) return false;
  if (aiThinking) return false;
  if (clockManager.getState().paused) return false;
  if (!controller.isViewingLatest()) return false;
  if (mode === 'ai' && controller.getTurn() !== playerColor) return false;
  if (mode === 'online') {
    if (!online.isConnected()) return false;
    if (controller.getTurn() !== online.myColor()) return false;
  }
  return true;
}

function clearHint(): void {
  hintMove = null;
  hintText = '';
  btnHint.classList.remove('is-active');
}

function getOpponentName(color: Color): string {
  const me = getActivePlayerIdentity(profileStore).displayName;
  if (mode === 'pvp') return color === 'w' ? 'Brancas' : 'Pretas';
  if (mode === 'online') {
    if (online.role === 'host') return color === 'w' ? online.localName || me : online.remoteName || 'Aguardando';
    if (online.role === 'guest') return color === 'b' ? online.localName || me : online.remoteName || 'Aguardando';
    return color === 'w' ? me : 'Aguardando';
  }
  const diff = DIFFICULTIES[difficulty];
  const aiLabel = `Computador (${diff.elo})`;
  return color === playerColor ? me : aiLabel;
}

function handleGameOverEffects(over: GameOverState): void {
  clockManager.stop();
  if (!eloAppliedForGame) {
    const oppElo = mode === 'ai' ? DIFFICULTIES[difficulty].elo : getActivePlayerIdentity(profileStore).elo;
    const oppName = mode === 'ai' ? `Computador (${oppElo})` : getOpponentName(otherColor(playerColor));
    const res = recordActivePlayerResultDetailed(profileStore, {
      over,
      playerColor,
      opponentName: oppName,
      opponentElo: oppElo,
      mode,
      plyCount: controller.getPlyCount(),
    });
    lastEloDelta = res.delta;
    lastRatingNote = res.note;
    eloAppliedForGame = true;
    renderHeaderProfile();
  }
}

function setOnlineStatus(message: string, kind: OnlineStatusKind): void {
  onlineStatusEl.textContent = message;
  onlineStatusEl.className = `online-status${kind ? ` ${kind}` : ''}`;
  renderOnlineBadge();
}

function renderOnlineBadge(): void {
  if (online.isConnected()) {
    onlineBadgeEl.textContent = `Sala ${online.roomCode}`;
    onlineBadgeEl.className = 'badge badge-accent';
  } else if (online.roomCode) {
    onlineBadgeEl.textContent = 'Conectando';
    onlineBadgeEl.className = 'badge';
  } else {
    onlineBadgeEl.textContent = 'Offline';
    onlineBadgeEl.className = 'badge';
  }
}

function broadcastOnlineState(): void {
  const tc = getTimeControlMs(settings);
  const clocks = clockManager.getState();
  online.send({
    type: 'state',
    state: {
      pgn: controller.getPgn(),
      fen: controller.getFen(),
      clocks: { w: clocks.w, b: clocks.b },
      timerEnabled: tc.enabled,
      incrementMs: tc.incrementMs,
      gameOver: controller.getGameOver(),
    },
  });
}

function handleOnlineMessage(msg: OnlineMessage): void {
  if (msg.type === 'hello') {
    online.remoteName = msg.name.slice(0, 20);
    if (online.role === 'host') {
      startNewGameInternal(false);
      const tc = getTimeControlMs(settings);
      const clocks = clockManager.getState();
      online.send({
        type: 'start',
        roomCode: online.roomCode,
        hostName: online.localName,
        guestName: online.remoteName,
        state: {
          pgn: controller.getPgn(),
          fen: controller.getFen(),
          clocks: { w: clocks.w, b: clocks.b },
          timerEnabled: tc.enabled,
          incrementMs: tc.incrementMs,
          gameOver: null,
        },
      });
      setOnlineStatus(`Sala ${online.roomCode} conectada · Você joga de Brancas contra ${online.remoteName}`, 'ok');
    }
    renderAll();
    return;
  }

  if (msg.type === 'start') {
    online.remoteName = msg.hostName.slice(0, 20);
    flipped = online.myColor() === 'b';
    applyRemoteState(msg.state);
    setOnlineStatus(`Sala ${online.roomCode} conectada · Você joga de Pretas contra ${online.remoteName}`, 'ok');
    return;
  }

  if (msg.type === 'state') {
    applyRemoteState(msg.state);
    return;
  }

  if (msg.type === 'leave') {
    online.remoteName = '';
    setOnlineStatus('O oponente saiu da sala', 'warn');
    renderAll();
  }
}

function applyRemoteState(remote: {
  pgn: string;
  fen: string;
  clocks: Record<Color, number>;
  timerEnabled: boolean;
  incrementMs: number;
  gameOver: GameOverState | null;
}): void {
  clockManager.stop();
  controller.loadFromOnline(remote.pgn, remote.fen, remote.clocks, remote.gameOver);
  clockManager.configure(remote.clocks.w, remote.incrementMs, remote.timerEnabled);
  clockManager.setClocks(remote.clocks.w, remote.clocks.b);
  if (remote.timerEnabled && !remote.gameOver && controller.getPlyCount() > 0) {
    clockManager.startFor(controller.getTurn());
  }
  selectedSquare = null;
  legalMoves = [];
  clearHint();
  resultDismissed = false;
  renderAll();
}

// ==========================================================================
// Move Execution & AI
// ==========================================================================

async function executeMoveAttempt(from: Square, to: Square, viaDrag: boolean): Promise<void> {
  if (!canHumanInteract()) {
    selectedSquare = null;
    legalMoves = [];
    renderAll();
    return;
  }

  const legal = controller.getLegalMovesFrom(from).find((m) => m.to === to);
  if (!legal) {
    soundService.play('illegal');
    selectedSquare = null;
    legalMoves = [];
    renderAll();
    return;
  }

  let promotion: PromotionPiece | undefined;
  if (legal.promotion) {
    pendingPromotion = true;
    selectedSquare = from;
    legalMoves = [];
    renderBoardOnly();
    const picked = await promotionModal.pick(controller.getTurn(), settings.pieceStyle);
    pendingPromotion = false;
    if (!picked) {
      selectedSquare = null;
      legalMoves = [];
      renderBoardOnly();
      return;
    }
    promotion = picked;
  }

  commitMove(from, to, promotion, viaDrag);
}

function buildMoveAnimationFromRecord(
  rec: {
    color: Color;
    from: Square;
    to: Square;
    flags: string;
    captured?: PieceSymbol;
    promotion?: PieceSymbol;
    piece?: PieceSymbol;
  },
  isDropSettle: boolean,
  inCheckKing: Square | null,
): MoveAnimation {
  const anim: MoveAnimation = {
    from: rec.from,
    to: rec.to,
    isKnight: rec.piece === 'n',
    isDropSettle,
    isPromotion: Boolean(rec.promotion),
    isCheckKing: inCheckKing,
  };
  if (rec.flags.includes('k')) {
    anim.rookFrom = rec.color === 'w' ? 'h1' : 'h8';
    anim.rookTo = rec.color === 'w' ? 'f1' : 'f8';
  } else if (rec.flags.includes('q')) {
    anim.rookFrom = rec.color === 'w' ? 'a1' : 'a8';
    anim.rookTo = rec.color === 'w' ? 'd1' : 'd8';
  }
  if (rec.captured) {
    const opp = otherColor(rec.color);
    anim.capturedPiece = `${opp}${rec.captured.toUpperCase()}` as PieceCode;
    anim.capturedSquare = rec.flags.includes('e')
      ? (`${rec.to[0]}${rec.from[1]}` as Square)
      : rec.to;
  }
  return anim;
}

function buildReverseAnimationFromRecord(rec: {
  color: Color;
  from: Square;
  to: Square;
  flags: string;
  san: string;
}): MoveAnimation {
  const anim: MoveAnimation = {
    from: rec.to,
    to: rec.from,
    isKnight: rec.san.startsWith('N'),
  };
  if (rec.flags.includes('k')) {
    anim.rookFrom = rec.color === 'w' ? 'f1' : 'f8';
    anim.rookTo = rec.color === 'w' ? 'h1' : 'h8';
  } else if (rec.flags.includes('q')) {
    anim.rookFrom = rec.color === 'w' ? 'd1' : 'd8';
    anim.rookTo = rec.color === 'w' ? 'a1' : 'a8';
  }
  return anim;
}

function commitMove(from: Square, to: Square, promotion: PromotionPiece | undefined, viaDrag: boolean): void {
  const prevPly = controller.getPlyCount();
  const clocksBefore = clockManager.getState();
  const res = controller.makeMove(from, to, promotion, { w: clocksBefore.w, b: clocksBefore.b });
  if (!res) {
    soundService.play('illegal');
    return;
  }

  selectedSquare = null;
  legalMoves = [];
  clearHint();

  const { move, gameOver } = res;

  // Clock handling
  if (!gameOver) {
    if (clockManager.getState().enabled) {
      if (prevPly === 0 && !clockManager.getState().running) {
        clockManager.startFor(controller.getTurn());
      } else {
        clockManager.switchTurn(move.color, controller.getTurn(), true);
      }
      const nowClocks = clockManager.getState();
      controller.updateLatestClocks({ w: nowClocks.w, b: nowClocks.b });
    }
  } else {
    handleGameOverEffects(gameOver);
  }

  // Sound effect
  if (gameOver) {
    soundService.play('gameover');
  } else if (controller.isInCheck()) {
    soundService.play('check');
  } else if (move.promotion) {
    soundService.play('promote');
  } else if (move.flags.includes('k') || move.flags.includes('q')) {
    soundService.play('castle');
  } else if (move.captured) {
    soundService.play('capture');
  } else {
    soundService.play('move');
  }

  const inCheckKing = controller.isInCheck() ? controller.getKingSquare(controller.getTurn()) : null;
  const anim = buildMoveAnimationFromRecord(
    {
      color: move.color,
      from: move.from,
      to: move.to,
      flags: move.flags,
      piece: move.piece,
      ...(move.captured ? { captured: move.captured } : {}),
      ...(move.promotion ? { promotion: move.promotion } : {}),
    },
    viaDrag,
    inCheckKing,
  );

  renderAll(anim);

  if (mode === 'online' && online.isConnected()) {
    broadcastOnlineState();
  } else if (isAiTurn()) {
    void triggerAiMove();
  }
}

async function triggerAiMove(): Promise<void> {
  if (!isAiTurn() || clockManager.getState().paused) return;
  aiThinking = true;
  renderPlayersAndClocks();

  const fen = controller.getFen();
  const result = await aiClient.search(fen, difficulty);

  aiThinking = false;
  if (!result || !isAiTurn() || clockManager.getState().paused) {
    renderPlayersAndClocks();
    return;
  }

  commitMove(result.from, result.to, result.promotion, false);
}

// ==========================================================================
// Board Interaction
// ==========================================================================

const interaction = new BoardInteraction(boardEl, renderer, {
  canInteract: () => canHumanInteract(),
  isFlipped: () => flipped,
  getTurn: () => controller.getTurn(),
  getPieceAt: (sq) => {
    const snap = controller.getSnapshot();
    const matrix = controller.getBoardMatrix(snap.fen);
    const r = 8 - parseInt(sq[1] ?? '1', 10);
    const c = sq.charCodeAt(0) - 97;
    return matrix[r]?.[c] ?? null;
  },
  getPieceStyle: () => settings.pieceStyle,
  getSelected: () => selectedSquare,
  isLegalTarget: (from, to) => controller.getLegalMovesFrom(from).some((m) => m.to === to),
  areAnimationsEnabled: () => settings.animations,
  onSelect: (sq) => {
    if (!sq) {
      selectedSquare = null;
      legalMoves = [];
    } else {
      selectedSquare = sq;
      legalMoves = controller.getLegalMovesFrom(sq);
    }
    renderBoardOnly();
  },
  onAttemptMove: (from, to, viaDrag) => {
    void executeMoveAttempt(from, to, viaDrag);
  },
  onDragStateChange: (src, tgt) => {
    dragSource = src;
    dragTarget = tgt;
    renderBoardOnly();
  },
  onFocusChange: () => {
    renderBoardOnly();
  },
});

// ==========================================================================
// Rendering
// ==========================================================================

function renderIconsOnce(): void {
  const brand = document.getElementById('arena-brand-mark');
  if (brand) brand.innerHTML = icons.brand;
  document.getElementById('btn-back-home')?.insertAdjacentHTML('afterbegin', icons.arrowLeft());
  document.getElementById('btn-new-game')?.insertAdjacentHTML('afterbegin', icons.plus());
  document.getElementById('btn-open-themes')?.insertAdjacentHTML('afterbegin', icons.palette());
  document.getElementById('btn-open-settings')?.insertAdjacentHTML('afterbegin', icons.settings());
  document.getElementById('btn-undo')?.insertAdjacentHTML('afterbegin', icons.undo());
  document.getElementById('btn-redo')?.insertAdjacentHTML('afterbegin', icons.redo());
  document.getElementById('btn-flip')?.insertAdjacentHTML('afterbegin', icons.flip());
  document.getElementById('btn-pause')?.insertAdjacentHTML('afterbegin', icons.pause());
  document.getElementById('btn-hint')?.insertAdjacentHTML('afterbegin', icons.lightbulb());
  document.getElementById('btn-resign')?.insertAdjacentHTML('afterbegin', icons.flag());
  document.getElementById('btn-copy-pgn')?.insertAdjacentHTML('afterbegin', icons.copy());
  document.getElementById('btn-export-pgn')?.insertAdjacentHTML('afterbegin', icons.download());
  document.getElementById('pause-overlay-icon')?.insertAdjacentHTML('afterbegin', icons.pause());
  btnOpenReview.insertAdjacentHTML('afterbegin', icons.analysis());
  btnReviewResult.insertAdjacentHTML('afterbegin', icons.analysis());
  btnNavFirst.innerHTML = icons.first();
  btnNavPrev.innerHTML = icons.prev();
  btnNavNext.innerHTML = icons.next();
  btnNavLast.innerHTML = icons.last();
}

function renderHeaderProfile(): void {
  const identity = getActivePlayerIdentity(profileStore);
  const avatar = document.getElementById('arena-avatar');
  const elo = document.getElementById('arena-elo');
  if (avatar) {
    renderAvatarElement(avatar, {
      displayName: identity.displayName,
      avatarColor: identity.avatarColor,
      avatarImage: identity.avatarImage,
    });
  }
  if (elo) elo.textContent = formatRatingDisplay(identity.elo, identity.stats.games);
}

function renderTimeSelect(): void {
  const options = TIME_PRESETS.map(
    (p) =>
      `<option value="${p.id}"${p.id === settings.timePreset ? ' selected' : ''}>${escapeHtml(p.label)}</option>`,
  );
  if (settings.timePreset === 'custom') {
    const label =
      settings.timeIncrement > 0
        ? `${settings.timeMinutes}+${settings.timeIncrement}`
        : `${settings.timeMinutes} min`;
    options.push(`<option value="custom" selected>${escapeHtml(label)}</option>`);
  }
  timeSelect.innerHTML = options.join('');
}

function renderSubtitle(): void {
  const sub = document.getElementById('arena-subtitle');
  if (!sub) return;
  const tc = getTimeControlMs(settings);
  if (mode === 'ai') {
    sub.textContent = `Computador · ${DIFFICULTIES[difficulty].label} · ${tc.label}`;
  } else if (mode === 'pvp') {
    sub.textContent = `2 jogadores local · ${tc.label}`;
  } else if (mode === 'online') {
    sub.textContent = `Sala online · ${tc.label}`;
  }
}

function renderModeControls(): void {
  modeSelect.value = mode;
  difficultySelect.value = difficulty;
  colorSelect.value = playerColor;
  difficultyField.classList.toggle('hidden', mode !== 'ai');
  colorField.classList.toggle('hidden', mode !== 'ai');
  onlineCard.classList.toggle('hidden', mode !== 'online');
  renderTimeSelect();
  renderSubtitle();
  renderOnlineBadge();
}

function renderBoardOnly(anim?: MoveAnimation | null): void {
  const snap = controller.getSnapshot();
  const inCheckKing = snap.inCheck ? controller.getKingSquare(snap.turn, snap.fen) : null;
  const viewingLatest = controller.isViewingLatest();

  const viewIdx = controller.getViewIndex();
  const activeReviewMove =
    reviewOpen && reviewReport && viewIdx > 0
      ? (reviewReport.moves[viewIdx - 1] ?? null)
      : null;

  const reviewBadge = activeReviewMove
    ? { square: activeReviewMove.to, classification: activeReviewMove.classification }
    : null;
  const bestMoveArrow =
    activeReviewMove?.bestMove &&
    `${activeReviewMove.bestMove.from}${activeReviewMove.bestMove.to}` !==
      `${activeReviewMove.from}${activeReviewMove.to}`
      ? { from: activeReviewMove.bestMove.from, to: activeReviewMove.bestMove.to }
      : null;

  renderer.render(
    {
      fen: snap.fen,
      flipped,
      turn: snap.turn,
      interactive: canHumanInteract(),
      selected: viewingLatest ? selectedSquare : null,
      focusedSquare: interaction.getFocusedSquare(),
      legalMoves: viewingLatest ? legalMoves : [],
      lastMove: snap.lastMove,
      hintMove: viewingLatest ? hintMove : null,
      dragTarget,
      dragSource,
      inCheckKing,
      reviewBadge,
      bestMoveArrow,
      pieceStyle: settings.pieceStyle,
      showLegalMoves: settings.showLegalMoves,
      highlightLastMove: settings.highlightLastMove,
      showCoords: settings.showCoords,
      animations: settings.animations,
    },
    anim,
  );
}

function renderCapturedRow(el: HTMLElement | null, pieces: PieceSymbol[], colorCaptured: Color, advantage: number): void {
  if (!el) return;
  const html = pieces
    .map((p) => {
      const code = `${colorCaptured}${p.toUpperCase()}` as PieceCode;
      return `<span class="captured-piece" title="${PIECE_NAMES_PT[p]}">${getPieceSvg(code, settings.pieceStyle)}</span>`;
    })
    .join('');
  const advHtml = advantage > 0 ? `<span class="material-adv">+${advantage}</span>` : '';
  el.innerHTML = html + advHtml;
}

function renderClocks(): void {
  const snap = controller.getSnapshot();
  const clockState = clockManager.getState();
  const topColor: Color = flipped ? 'w' : 'b';
  const bottomColor: Color = flipped ? 'b' : 'w';
  const over = controller.getGameOver();
  const viewingLatest = controller.isViewingLatest();

  const updateClockEl = (barId: string, clockId: string, color: Color): void => {
    const bar = document.getElementById(barId);
    const clockEl = document.getElementById(clockId);
    if (!bar || !clockEl) return;

    const ms = viewingLatest && clockState.enabled ? clockState[color] : snap.clocks[color];
    if (!clockState.enabled) {
      clockEl.textContent = 'Sem limite';
      clockEl.classList.add('is-unlimited');
    } else {
      clockEl.textContent = formatClockMs(ms);
      clockEl.classList.remove('is-unlimited');
    }

    bar.classList.toggle('is-turn', !snap.gameOver && snap.turn === color && viewingLatest && !clockState.paused);
    bar.classList.toggle('is-low-time', clockState.enabled && ms > 0 && ms <= 20000);
    bar.classList.toggle('is-flagged', over?.type === 'timeout' && over.winner === otherColor(color));
  };

  updateClockEl('top-player-bar', 'top-clock', topColor);
  updateClockEl('bottom-player-bar', 'bottom-clock', bottomColor);
}

function renderPlayersAndClocks(): void {
  const topColor: Color = flipped ? 'w' : 'b';
  const bottomColor: Color = flipped ? 'b' : 'w';

  const topBadge = document.getElementById('top-piece-badge');
  const bottomBadge = document.getElementById('bottom-piece-badge');
  if (topBadge) {
    topBadge.className = `player-piece-badge ${topColor === 'w' ? 'is-white' : 'is-black'}`;
    topBadge.innerHTML = getPieceSvg(topColor === 'w' ? 'wK' : 'bK', settings.pieceStyle);
  }
  if (bottomBadge) {
    bottomBadge.className = `player-piece-badge ${bottomColor === 'w' ? 'is-white' : 'is-black'}`;
    bottomBadge.innerHTML = getPieceSvg(bottomColor === 'w' ? 'wK' : 'bK', settings.pieceStyle);
  }

  const topName = document.getElementById('top-player-name');
  const bottomName = document.getElementById('bottom-player-name');
  const bottomTag = document.getElementById('bottom-player-tag');
  const topLabel = getOpponentName(topColor);
  const bottomLabel = getOpponentName(bottomColor);
  const bottomColorName = bottomColor === 'w' ? 'Brancas' : 'Pretas';
  if (topName) topName.textContent = topLabel;
  if (bottomName) bottomName.textContent = bottomLabel;
  if (bottomTag) {
    bottomTag.textContent = bottomColorName;
    bottomTag.classList.toggle('hidden', mode === 'pvp' || bottomLabel === bottomColorName);
  }

  const identity = getActivePlayerIdentity(profileStore);
  const updateMiniAvatar = (nameEl: HTMLElement | null, isMe: boolean): void => {
    const row = nameEl?.parentElement;
    if (!row) return;
    let mini = row.querySelector<HTMLImageElement>('img.player-mini-avatar');
    if (isMe && isSafeAvatarDataUrl(identity.avatarImage)) {
      if (!mini) {
        mini = document.createElement('img');
        mini.className = 'player-mini-avatar';
        mini.alt = '';
        mini.decoding = 'async';
        row.insertBefore(mini, nameEl);
      }
      if (mini.getAttribute('src') !== identity.avatarImage) {
        mini.src = identity.avatarImage;
      }
    } else if (mini) {
      mini.remove();
    }
  };
  const topIsMe = mode === 'ai' ? topColor === playerColor : mode === 'online' && topColor === online.myColor();
  const bottomIsMe = mode === 'ai' ? bottomColor === playerColor : mode === 'online' && bottomColor === online.myColor();
  updateMiniAvatar(topName, topIsMe);
  updateMiniAvatar(bottomName, bottomIsMe);

  const thinkPill = document.getElementById('ai-thinking-pill');
  if (thinkPill) {
    const showThink = aiThinking && mode === 'ai' && controller.isViewingLatest();
    thinkPill.classList.toggle('hidden', !showThink);
  }

  const captured = controller.getCapturedAndAdvantage();
  const topCapturedEl = document.getElementById('top-captured');
  const bottomCapturedEl = document.getElementById('bottom-captured');
  const topPieces = topColor === 'w' ? captured.byWhite : captured.byBlack;
  const bottomPieces = bottomColor === 'w' ? captured.byWhite : captured.byBlack;
  const topAdv = topColor === 'w' ? captured.advantageWhite : -captured.advantageWhite;
  const bottomAdv = bottomColor === 'w' ? captured.advantageWhite : -captured.advantageWhite;

  renderCapturedRow(topCapturedEl, topPieces, otherColor(topColor), topAdv);
  renderCapturedRow(bottomCapturedEl, bottomPieces, otherColor(bottomColor), bottomAdv);

  renderClocks();
}

function renderStatusAndControls(): void {
  const snap = controller.getSnapshot();
  const viewingLatest = controller.isViewingLatest();
  const clockState = clockManager.getState();
  const over = snap.gameOver;

  const turnInd = document.getElementById('turn-indicator');
  const statusText = document.getElementById('status-text');
  const statusHint = document.getElementById('status-hint');
  const turnBadge = document.getElementById('turn-badge');

  if (turnInd) turnInd.className = `turn-indicator${snap.turn === 'b' ? ' is-black' : ''}`;
  if (turnBadge) {
    const moveNo = Math.floor(controller.getViewIndex() / 2) + 1;
    turnBadge.textContent = `Lance ${moveNo}`;
  }

  if (statusText && statusHint) {
    if (over) {
      statusText.className = 'status-text is-over';
      if (over.type === 'checkmate') {
        const w = over.winner === 'w' ? 'Brancas' : 'Pretas';
        statusText.textContent = `Xeque-mate · ${w} venceram`;
      } else if (over.type === 'timeout') {
        const w = over.winner === 'w' ? 'Brancas' : 'Pretas';
        statusText.textContent = `Tempo esgotado · ${w} venceram`;
      } else if (over.type === 'resign') {
        const w = over.winner === 'w' ? 'Brancas' : 'Pretas';
        statusText.textContent = `Abandono · ${w} venceram`;
      } else {
        statusText.textContent = over.reason;
      }
      statusHint.textContent = 'Inicie uma nova partida ou revise o histórico';
    } else if (clockState.paused) {
      statusText.className = 'status-text';
      statusText.textContent = 'Partida pausada';
      statusHint.textContent = 'Clique em Retomar para continuar';
    } else if (snap.inCheck) {
      statusText.className = 'status-text is-check';
      statusText.textContent = `Xeque nas ${snap.turn === 'w' ? 'brancas' : 'pretas'}`;
      statusHint.textContent = 'Proteja ou mova o rei para continuar';
    } else {
      statusText.className = 'status-text';
      statusText.textContent = `Vez das ${snap.turn === 'w' ? 'brancas' : 'pretas'}`;
      if (!viewingLatest) {
        statusHint.textContent = 'Visualizando um lance anterior';
      } else if (hintMove && hintText) {
        statusHint.textContent = hintText;
      } else if (mode === 'online' && !online.isConnected()) {
        statusHint.textContent = 'Conecte-se a uma sala para começar';
      } else if (aiThinking) {
        statusHint.textContent = 'Computador analisando a posição';
      } else {
        statusHint.textContent = 'Arraste ou clique em uma peça para mover';
      }
    }
  }

  viewingBanner.classList.toggle('hidden', viewingLatest);
  pauseOverlay.classList.toggle('hidden', !clockState.paused || Boolean(over));

  // Action button states
  const canUndoNow = mode !== 'online' && controller.canUndo() && !aiThinking;
  const canRedoNow = mode !== 'online' && controller.canRedo() && !aiThinking;
  btnUndo.disabled = !canUndoNow;
  btnRedo.disabled = !canRedoNow;

  const canPause = clockState.enabled && !over && controller.getPlyCount() > 0 && mode !== 'online';
  btnPause.disabled = !canPause;
  btnPauseLabel.textContent = clockState.paused ? 'Retomar' : 'Pausar';

  const canHintNow = canHumanInteract();
  btnHint.disabled = !canHintNow;

  const canResignNow = !over && (mode !== 'online' || online.isConnected()) && controller.getPlyCount() > 0;
  btnResign.disabled = !canResignNow;

  const canReviewNow = Boolean(over) && controller.getPlyCount() > 0 && !reviewLoading;
  btnOpenReview.classList.toggle('hidden', !canReviewNow);
  btnOpenReview.textContent = reviewReport ? 'Ver revisão' : 'Revisar partida';
  btnOpenReview.insertAdjacentHTML('afterbegin', icons.analysis());
}

function renderHistory(): void {
  const history = controller.getHistory();
  const moveCountBadge = document.getElementById('move-count-badge');
  const navPos = document.getElementById('nav-position');
  const total = controller.getLatestIndex();
  const cur = controller.getViewIndex();

  if (moveCountBadge) {
    const count = history.length;
    moveCountBadge.textContent = `${count} ${count === 1 ? 'lance' : 'lances'}`;
  }
  if (navPos) navPos.textContent = `${cur} / ${total}`;

  btnNavFirst.disabled = cur <= 0;
  btnNavPrev.disabled = cur <= 0;
  btnNavNext.disabled = cur >= total;
  btnNavLast.disabled = cur >= total;

  if (history.length === 0) {
    historyListEl.innerHTML = '<p class="history-empty">Nenhum lance registrado</p>';
    return;
  }

  const activePly = cur - 1;
  const rows: string[] = [];
  const badgeForPly = (idx: number): string => {
    if (!reviewReport) return '';
    const rm = reviewReport.moves[idx];
    if (!rm) return '';
    const meta = CLASSIFICATION_META[rm.classification];
    return `<span class="history-ply-badge" style="background:${meta.color};color:${meta.ink};" title="${escapeHtml(meta.label)}">${renderClassificationSymbol(rm.classification)}</span>`;
  };
  for (let i = 0; i < history.length; i += 2) {
    const w = history[i];
    const b = history[i + 1];
    if (!w) continue;
    rows.push(`
      <div class="history-row">
        <span class="history-num">${w.moveNumber}.</span>
        <button type="button" class="history-ply${activePly === i ? ' is-active' : ''}" data-ply="${i}"><span>${escapeHtml(w.san)}</span>${badgeForPly(i)}</button>
        ${
          b
            ? `<button type="button" class="history-ply${activePly === i + 1 ? ' is-active' : ''}" data-ply="${i + 1}"><span>${escapeHtml(b.san)}</span>${badgeForPly(i + 1)}</button>`
            : '<span></span>'
        }
      </div>
    `);
  }
  historyListEl.innerHTML = rows.join('');

  const activeEl = historyListEl.querySelector<HTMLElement>('.history-ply.is-active');
  if (activeEl) {
    historyListEl.scrollTop = Math.max(0, activeEl.offsetTop - historyListEl.clientHeight / 2);
  }
}

function renderResultOverlay(): void {
  const over = controller.getGameOver();
  if (!over || resultDismissed || !controller.isViewingLatest()) {
    resultOverlay.classList.add('hidden');
    return;
  }

  let tone = 'tone-draw';
  let iconHtml = icons.handshake();
  let title = 'Empate';
  let subtitle = over.reason;

  if (over.winner) {
    const winnerName = over.winner === 'w' ? 'Brancas' : 'Pretas';
    if (mode === 'ai') {
      const won = over.winner === playerColor;
      tone = won ? 'tone-win' : 'tone-loss';
      iconHtml = won ? icons.trophy() : icons.flag();
      title = won ? 'Vitória' : 'Derrota';
      subtitle = `${over.reason} · ${won ? 'Você venceu' : 'Computador venceu'}`;
    } else {
      tone = 'tone-win';
      iconHtml = icons.trophy();
      title = `${winnerName} venceram`;
      subtitle = over.reason;
    }
  }

  if (mode === 'ai' && eloAppliedForGame) {
    const sign = lastEloDelta >= 0 ? '+' : '';
    subtitle += ` (${sign}${lastEloDelta} Elo${lastRatingNote ? ` · ${lastRatingNote}` : ''})`;
  }

  resultCard.className = `overlay-card ${tone}`;
  resultIcon.innerHTML = iconHtml;
  resultTitle.textContent = title;
  resultSubtitle.textContent = subtitle;
  resultOverlay.classList.remove('hidden');
}

function renderEvalBarAndReview(): void {
  const showEval = reviewOpen && reviewReport !== null;
  evalBarEl.classList.toggle('hidden', !showEval);
  if (showEval && reviewReport) {
    const idx = Math.min(controller.getViewIndex(), reviewReport.evalCurveWhite.length - 1);
    const evalWhite = reviewReport.evalCurveWhite[idx] ?? 0;
    const pct = Math.max(4, Math.min(96, Math.round(winProbability(evalWhite))));
    evalBarFillEl.style.height = `${pct}%`;
    evalBarFillEl.style.width = window.innerWidth <= 760 ? `${pct}%` : '100%';
    evalBarLabelEl.textContent = formatEvalLabel(evalWhite);
    reviewPanel.render(reviewReport, controller.getViewIndex());
  } else if (!reviewLoading) {
    reviewPanel.hide();
  }
}

function renderAll(anim?: MoveAnimation | null): void {
  applyThemeToElement(document.documentElement, settings);
  soundService.setEnabled(settings.sounds);
  renderHeaderProfile();
  renderModeControls();
  renderBoardOnly(anim);
  renderPlayersAndClocks();
  renderStatusAndControls();
  renderHistory();
  renderResultOverlay();
  renderEvalBarAndReview();
}

function resetReviewState(): void {
  aiClient.cancelReview();
  reviewReport = null;
  reviewOpen = false;
  reviewLoading = false;
  reviewPanel.hide();
  evalBarEl.classList.add('hidden');
}

function buildReviewMoves(): ReviewInputMove[] {
  const replay = new Chess();
  const history = controller.getHistory();
  const input: ReviewInputMove[] = [];
  for (const rec of history) {
    const fenBefore = replay.fen();
    try {
      const m = replay.move({
        from: rec.from,
        to: rec.to,
        ...(rec.promotion ? { promotion: rec.promotion } : {}),
      });
      input.push({
        plyIndex: rec.plyIndex,
        moveNumber: rec.moveNumber,
        color: rec.color,
        san: rec.san,
        from: m.from,
        to: m.to,
        piece: m.piece,
        ...(m.captured ? { captured: m.captured } : {}),
        ...(m.promotion === 'q' || m.promotion === 'r' || m.promotion === 'b' || m.promotion === 'n'
          ? { promotion: m.promotion }
          : {}),
        fenBefore,
        fenAfter: replay.fen(),
      });
    } catch {
      break;
    }
  }
  return input;
}

async function startGameReview(): Promise<void> {
  if (!controller.isGameOver() || controller.getPlyCount() === 0) return;
  resultDismissed = true;
  reviewOpen = true;

  if (reviewReport) {
    renderAll();
    return;
  }

  const moves = buildReviewMoves();
  if (moves.length === 0) return;

  reviewLoading = true;
  reviewPanel.showLoading(0, moves.length);
  renderResultOverlay();
  renderStatusAndControls();

  const report = await aiClient.reviewGame(moves, (done, total) => {
    if (reviewLoading) {
      reviewPanel.showLoading(done, total);
    }
  });

  if (!report) return; // cancelled
  reviewLoading = false;
  reviewReport = report;
  reviewOpen = true;

  // Jump to the first move so user immediately sees badge + critique
  controller.setViewIndex(Math.min(1, controller.getLatestIndex()));
  renderAll();
}

// ==========================================================================
// Game Actions
// ==========================================================================

function startNewGameInternal(broadcastOnline = true): void {
  aiClient.cancel();
  resetReviewState();
  aiThinking = false;
  pendingPromotion = false;
  interaction.cancelActiveDrag();
  selectedSquare = null;
  legalMoves = [];
  clearHint();
  resultDismissed = false;
  eloAppliedForGame = false;
  lastEloDelta = 0;
  lastRatingNote = '';

  const tc = getTimeControlMs(settings);
  controller.reset({ initialClockMs: tc.initialMs });
  clockManager.configure(tc.initialMs, tc.incrementMs, tc.enabled);

  if (mode === 'ai') {
    flipped = playerColor === 'b';
  } else if (mode === 'online' && online.role) {
    flipped = online.myColor() === 'b';
  } else {
    flipped = false;
  }

  renderAll();

  if (mode === 'online' && broadcastOnline && online.isConnected()) {
    broadcastOnlineState();
    showToast('Partida reiniciada na sala', 'info');
    return;
  }

  if (isAiTurn()) {
    void triggerAiMove();
  }
}

async function confirmAndNewGame(): Promise<void> {
  if (isGameInProgress()) {
    const ok = await confirmAction({
      title: 'Iniciar nova partida?',
      description: 'A partida atual ainda está em andamento e será perdida.',
      confirmLabel: 'Nova partida',
      cancelLabel: 'Continuar jogando',
      danger: true,
    });
    if (!ok) return;
  }
  startNewGameInternal(true);
}

function goToHistoryIndex(index: number): void {
  const prevIdx = controller.getViewIndex();
  const clampedTarget = Math.max(0, Math.min(controller.getLatestIndex(), index));
  const history = controller.getHistory();

  clearHint();
  selectedSquare = null;
  legalMoves = [];
  controller.setViewIndex(clampedTarget);

  let anim: MoveAnimation | null = null;
  if (clampedTarget === prevIdx + 1) {
    const rec = history[prevIdx];
    if (rec) {
      const snap = controller.getSnapshot();
      const inCheckKing = snap.inCheck ? controller.getKingSquare(snap.turn, snap.fen) : null;
      anim = buildMoveAnimationFromRecord(
        {
          color: rec.color,
          from: rec.from,
          to: rec.to,
          flags: rec.flags,
          ...(rec.san.startsWith('N') ? { piece: 'n' as const } : {}),
          ...(rec.captured ? { captured: rec.captured } : {}),
          ...(rec.promotion ? { promotion: rec.promotion } : {}),
        },
        false,
        inCheckKing,
      );
    }
  } else if (clampedTarget === prevIdx - 1) {
    const rec = history[clampedTarget];
    if (rec) {
      anim = buildReverseAnimationFromRecord(rec);
    }
  }

  renderAll(anim);
}

function handleUndo(): void {
  if (mode === 'online' || aiThinking || !controller.canUndo()) return;
  const steps = mode === 'ai' && controller.getPlyCount() >= 2 && controller.getTurn() === playerColor ? 2 : 1;
  const history = controller.getHistory();
  const lastRec = steps === 1 ? history[history.length - 1] : undefined;

  resetReviewState();
  clearHint();
  selectedSquare = null;
  legalMoves = [];
  controller.undo(steps);
  resultDismissed = false;
  eloAppliedForGame = false;
  const anim = lastRec ? buildReverseAnimationFromRecord(lastRec) : null;
  renderAll(anim);
}

function handleRedo(): void {
  if (mode === 'online' || aiThinking || !controller.canRedo()) return;
  clearHint();
  selectedSquare = null;
  legalMoves = [];
  const steps = mode === 'ai' ? 2 : 1;
  const redone = controller.redo(steps);
  let anim: MoveAnimation | null = null;
  if (redone === 1) {
    const history = controller.getHistory();
    const rec = history[history.length - 1];
    if (rec) {
      const snap = controller.getSnapshot();
      const inCheckKing = snap.inCheck ? controller.getKingSquare(snap.turn, snap.fen) : null;
      anim = buildMoveAnimationFromRecord(
        {
          color: rec.color,
          from: rec.from,
          to: rec.to,
          flags: rec.flags,
          ...(rec.san.startsWith('N') ? { piece: 'n' as const } : {}),
          ...(rec.captured ? { captured: rec.captured } : {}),
          ...(rec.promotion ? { promotion: rec.promotion } : {}),
        },
        false,
        inCheckKing,
      );
    }
  }
  renderAll(anim);
}

async function handleHint(): Promise<void> {
  if (!canHumanInteract()) return;
  if (hintMove) {
    clearHint();
    renderAll();
    return;
  }
  btnHint.disabled = true;
  const fen = controller.getFen();
  const suggestion = await aiClient.search(fen, 'intermediate');
  btnHint.disabled = false;
  if (!suggestion || !canHumanInteract()) return;
  hintMove = { from: suggestion.from, to: suggestion.to };
  hintText = `Sugestão: ${suggestion.san} (${suggestion.from} → ${suggestion.to})`;
  btnHint.classList.add('is-active');
  renderAll();
}

async function handleResign(): Promise<void> {
  if (controller.isGameOver()) return;
  const ok = await confirmAction({
    title: 'Abandonar partida?',
    description: 'Você deseja realmente desistir desta partida? Isso contará como derrota.',
    confirmLabel: 'Abandonar',
    cancelLabel: 'Continuar jogando',
    danger: true,
  });
  if (!ok) return;

  const loser: Color =
    mode === 'ai' ? playerColor : mode === 'online' ? online.myColor() : controller.getTurn();
  const over = controller.resign(loser);
  if (over) {
    aiClient.cancel();
    aiThinking = false;
    handleGameOverEffects(over);
    soundService.play('gameover');
    resultDismissed = false;
    renderAll();
    if (mode === 'online' && online.isConnected()) broadcastOnlineState();
  }
}

async function copyPgn(): Promise<void> {
  const pgn = controller.getPgn({
    white: getOpponentName('w'),
    black: getOpponentName('b'),
  });
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(pgn);
    } else {
      const ta = document.createElement('textarea');
      ta.value = pgn;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast('PGN copiado para a área de transferência', 'success');
  } catch {
    showToast('Não foi possível copiar o PGN', 'error');
  }
}

function exportPgn(): void {
  const pgn = controller.getPgn({
    white: getOpponentName('w'),
    black: getOpponentName('b'),
  });
  const blob = new Blob([pgn], { type: 'application/x-chess-pgn;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `xadreex-${new Date().toISOString().slice(0, 10)}.pgn`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Arquivo .pgn exportado', 'success');
}

// ==========================================================================
// Modals
// ==========================================================================

const themeStudio = new ThemeStudioModal({
  getSettings: () => settings,
  onApply: (next) => {
    settings = next;
    saveSettings(settings);
    renderAll();
  },
});

const settingsModal = new SettingsModal({
  getSettings: () => settings,
  onSave: (next, timeChanged) => {
    settings = next;
    saveSettings(settings);
    if (timeChanged && controller.getPlyCount() === 0) {
      const tc = getTimeControlMs(settings);
      clockManager.configure(tc.initialMs, tc.incrementMs, tc.enabled);
      controller.updateLatestClocks({ w: tc.initialMs, b: tc.initialMs });
    }
    renderAll();
  },
});

const accountModal = new AccountModal({
  getGuestStore: () => profileStore,
  onAuthChange: () => {
    renderHeaderProfile();
    renderPlayersAndClocks();
  },
});

// ==========================================================================
// URL Params & Events
// ==========================================================================

function applyQueryParams(): void {
  const params = new URLSearchParams(window.location.search);
  const qMode = params.get('mode');
  if (qMode === 'ai' || qMode === 'pvp' || qMode === 'online') mode = qMode;

  const qDiff = params.get('difficulty') as DifficultyId | null;
  if (qDiff && qDiff in DIFFICULTIES) difficulty = qDiff;

  const qColor = params.get('color');
  if (qColor === 'w' || qColor === 'b') playerColor = qColor;

  const qTime = params.get('time') as TimePresetId | null;
  const preset = qTime ? TIME_PRESETS.find((p) => p.id === qTime) : undefined;
  if (preset) {
    settings = {
      ...settings,
      timePreset: preset.id,
      timeMinutes: preset.minutes,
      timeIncrement: preset.increment,
    };
    saveSettings(settings);
  }

  const qRoom = params.get('room');
  if (qRoom) {
    onlineRoomInput.value = qRoom.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  }
  onlineNameInput.value = getActivePlayerIdentity(profileStore).displayName;
}

function bindEvents(): void {
  // Back to home confirmation if active game
  document.getElementById('btn-back-home')?.addEventListener('click', async (e) => {
    if (!isGameInProgress()) return;
    e.preventDefault();
    const ok = await confirmAction({
      title: 'Sair da partida?',
      description: 'Há uma partida em andamento. Se você voltar ao início agora, o progresso será perdido.',
      confirmLabel: 'Voltar ao início',
      cancelLabel: 'Continuar jogando',
      danger: true,
    });
    if (ok) {
      clockManager.destroy();
      aiClient.destroy();
      window.location.href = './index.html';
    }
  });

  document.getElementById('btn-new-game')?.addEventListener('click', () => void confirmAndNewGame());
  document.getElementById('btn-result-new')?.addEventListener('click', () => startNewGameInternal(true));
  btnReviewResult.addEventListener('click', () => void startGameReview());
  btnOpenReview.addEventListener('click', () => void startGameReview());
  document.getElementById('btn-dismiss-result')?.addEventListener('click', () => {
    resultDismissed = true;
    renderResultOverlay();
  });

  document.getElementById('btn-open-themes')?.addEventListener('click', () => themeStudio.open());
  document.getElementById('btn-open-settings')?.addEventListener('click', () => settingsModal.open());
  document.getElementById('btn-open-profile')?.addEventListener('click', () => accountModal.open('signup'));

  btnUndo.addEventListener('click', handleUndo);
  btnRedo.addEventListener('click', handleRedo);
  document.getElementById('btn-flip')?.addEventListener('click', () => {
    flipped = !flipped;
    renderAll();
  });

  const togglePause = (): void => {
    const cs = clockManager.getState();
    if (!cs.enabled || controller.isGameOver() || mode === 'online') return;
    if (cs.paused) {
      clockManager.resume();
      if (isAiTurn()) void triggerAiMove();
    } else {
      clockManager.pause();
      interaction.cancelActiveDrag();
    }
    renderAll();
  };
  btnPause.addEventListener('click', togglePause);
  document.getElementById('btn-resume-overlay')?.addEventListener('click', togglePause);

  btnHint.addEventListener('click', () => void handleHint());
  btnResign.addEventListener('click', () => void handleResign());

  document.getElementById('btn-return-latest')?.addEventListener('click', () => {
    goToHistoryIndex(controller.getLatestIndex());
  });

  // Side match controls
  modeSelect.addEventListener('change', async () => {
    const nextMode = modeSelect.value as GameMode;
    if (isGameInProgress()) {
      const ok = await confirmAction({
        title: 'Trocar modo de jogo?',
        description: 'Trocar o modo iniciará uma nova partida e descartará a atual.',
        confirmLabel: 'Trocar modo',
        cancelLabel: 'Cancelar',
      });
      if (!ok) {
        modeSelect.value = mode;
        return;
      }
    }
    mode = nextMode;
    startNewGameInternal(false);
  });

  difficultySelect.addEventListener('change', () => {
    difficulty = difficultySelect.value as DifficultyId;
    renderSubtitle();
    renderPlayersAndClocks();
    if (isAiTurn()) void triggerAiMove();
  });

  colorSelect.addEventListener('change', async () => {
    const nextColor = colorSelect.value as Color;
    if (isGameInProgress()) {
      const ok = await confirmAction({
        title: 'Trocar cor?',
        description: 'Trocar sua cor reiniciará a partida atual.',
        confirmLabel: 'Reiniciar',
        cancelLabel: 'Cancelar',
      });
      if (!ok) {
        colorSelect.value = playerColor;
        return;
      }
    }
    playerColor = nextColor;
    startNewGameInternal(false);
  });

  timeSelect.addEventListener('change', () => {
    const id = timeSelect.value as TimePresetId;
    const preset = TIME_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    settings = {
      ...settings,
      timePreset: preset.id,
      timeMinutes: preset.minutes,
      timeIncrement: preset.increment,
    };
    saveSettings(settings);
    if (controller.getPlyCount() === 0) {
      const tc = getTimeControlMs(settings);
      clockManager.configure(tc.initialMs, tc.incrementMs, tc.enabled);
      controller.updateLatestClocks({ w: tc.initialMs, b: tc.initialMs });
    } else {
      showToast('Novo tempo aplicado na próxima partida', 'info');
    }
    renderAll();
  });

  // Online room actions
  document.getElementById('btn-create-room')?.addEventListener('click', () => {
    const name = onlineNameInput.value || getActivePlayerIdentity(profileStore).displayName;
    const code = onlineRoomInput.value || online.generateRoomCode();
    onlineRoomInput.value = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    void online.createRoom(name, onlineRoomInput.value);
  });

  document.getElementById('btn-join-room')?.addEventListener('click', () => {
    const name = onlineNameInput.value || getActivePlayerIdentity(profileStore).displayName;
    void online.joinRoom(name, onlineRoomInput.value);
  });

  document.getElementById('btn-copy-link')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(online.makeShareLink());
      showToast('Link da sala copiado', 'success');
    } catch {
      showToast('Copie o link direto da barra do navegador', 'warn');
    }
  });

  document.getElementById('btn-leave-room')?.addEventListener('click', () => {
    online.leaveRoom();
  });

  // History navigation & clicks
  btnNavFirst.addEventListener('click', () => goToHistoryIndex(0));
  btnNavPrev.addEventListener('click', () => goToHistoryIndex(controller.getViewIndex() - 1));
  btnNavNext.addEventListener('click', () => goToHistoryIndex(controller.getViewIndex() + 1));
  btnNavLast.addEventListener('click', () => goToHistoryIndex(controller.getLatestIndex()));

  historyListEl.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('.history-ply[data-ply]') : null;
    const ply = btn?.dataset.ply ? parseInt(btn.dataset.ply, 10) : NaN;
    if (Number.isNaN(ply)) return;
    goToHistoryIndex(ply + 1);
  });

  document.getElementById('btn-copy-pgn')?.addEventListener('click', () => void copyPgn());
  document.getElementById('btn-export-pgn')?.addEventListener('click', exportPgn);

  // Keyboard shortcuts for reviewing moves (ArrowLeft / ArrowRight / Home / End)
  document.addEventListener('keydown', (e) => {
    if (!reviewOpen || !reviewReport) return;
    const tag = (e.target instanceof HTMLElement ? e.target.tagName : '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.target instanceof HTMLElement && boardEl.contains(e.target)) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToHistoryIndex(controller.getViewIndex() - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToHistoryIndex(controller.getViewIndex() + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToHistoryIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToHistoryIndex(controller.getLatestIndex());
    }
  });

  // Unlock Web Audio on first user interaction
  window.addEventListener('pointerdown', () => soundService.unlock(), { once: true, passive: true });
  window.addEventListener('keydown', () => soundService.unlock(), { once: true, passive: true });

  // Prevent accidental tab close during active game
  window.addEventListener('beforeunload', (e) => {
    if (isGameInProgress()) {
      e.preventDefault();
    }
  });

  // Expose minimal read-only state hook for automated checks (never mutates rules)
  (window as unknown as { __XADREEX_DEBUG__?: () => object }).__XADREEX_DEBUG__ = () => ({
    mode,
    difficulty,
    flipped,
    fen: controller.getFen(),
    turn: controller.getTurn(),
    plyCount: controller.getPlyCount(),
    viewIndex: controller.getViewIndex(),
    gameOver: controller.getGameOver(),
    clocks: clockManager.getState(),
    settings,
    isOnlineConnected: online.isConnected(),
    reviewOpen,
    reviewLoading,
    reviewSummary: reviewReport
      ? {
          whiteAccuracy: reviewReport.white.accuracy,
          blackAccuracy: reviewReport.black.accuracy,
          moveCount: reviewReport.moves.length,
          classifications: reviewReport.moves.map((m) => ({
            ply: m.plyIndex,
            san: m.san,
            classification: m.classification,
            hasBestMove: Boolean(m.bestMove),
          })),
        }
      : null,
  });
}

// Boot
renderIconsOnce();
applyQueryParams();
bindEvents();
startNewGameInternal(false);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // ignore SW registration errors
    });
  });
}
