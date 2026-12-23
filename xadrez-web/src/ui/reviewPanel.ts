import { icons, renderClassificationSymbol } from '../assets/icons';
import {
  CLASSIFICATION_META,
  CLASSIFICATION_ORDER,
  formatEvalLabel,
  type GameReviewReport,
  type MoveClassification,
  type ReviewedMove,
} from '../engine/moveClassifier';
import { escapeHtml } from './dom';

export interface ReviewPanelCallbacks {
  onSelectPly: (viewIndex: number) => void;
  onClose: () => void;
  onCancel: () => void;
}

/**
 * Side-panel Post-Game Move Reviewer displaying:
 * - Analysis progress bar while Web Worker runs
 * - White/Black accuracy cards
 * - Interactive SVG evaluation graph (click to jump)
 * - Current move critique card + best move recommendation + nav buttons
 * - Complete 11-tier classification breakdown table (click to jump to matching moves)
 */
export class ReviewPanel {
  private lastFilterIdx = new Map<MoveClassification, number>();

  constructor(
    private readonly rootEl: HTMLElement,
    private readonly cb: ReviewPanelCallbacks,
  ) {
    this.rootEl.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      if (target.closest('[data-review-close]')) {
        this.cb.onClose();
        return;
      }
      if (target.closest('[data-review-cancel]')) {
        this.cb.onCancel();
        return;
      }
      const navBtn = target.closest<HTMLElement>('[data-review-goto]');
      if (navBtn?.dataset.reviewGoto) {
        const idx = parseInt(navBtn.dataset.reviewGoto, 10);
        if (!Number.isNaN(idx)) this.cb.onSelectPly(idx);
        return;
      }
      const catRow = target.closest<HTMLElement>('[data-review-cat]');
      if (catRow?.dataset.reviewCat && this.lastReport) {
        const cat = catRow.dataset.reviewCat as MoveClassification;
        const matching = this.lastReport.moves.filter((m) => m.classification === cat);
        if (matching.length === 0) return;
        const prev = this.lastFilterIdx.get(cat) ?? -1;
        const nextIdx = (prev + 1) % matching.length;
        this.lastFilterIdx.set(cat, nextIdx);
        const chosen = matching[nextIdx];
        if (chosen) this.cb.onSelectPly(chosen.plyIndex + 1);
      }
    });
  }

  private lastReport: GameReviewReport | null = null;

  public showLoading(done: number, total: number): void {
    this.rootEl.classList.remove('hidden');
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    this.rootEl.innerHTML = `
      <div class="side-card-head">
        <h2 class="side-card-title">Revisão da partida</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-review-cancel>Cancelar</button>
      </div>
      <div class="review-loading">
        <div class="review-progress-meta">
          <span>Analisando lances</span>
          <span class="mono-num">${done} / ${total}</span>
        </div>
        <div class="review-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}">
          <div class="review-progress-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }

  public hide(): void {
    this.rootEl.classList.add('hidden');
    this.lastReport = null;
  }

  public render(report: GameReviewReport, viewIndex: number): void {
    this.lastReport = report;
    this.rootEl.classList.remove('hidden');

    const activeMove: ReviewedMove | null =
      viewIndex > 0 ? (report.moves[viewIndex - 1] ?? null) : null;
    const total = report.moves.length;

    const evalGraphHtml = this.buildEvalGraph(report.evalCurveWhite, viewIndex);
    const critiqueHtml = activeMove
      ? this.buildCritiqueCard(activeMove, viewIndex, total, report)
      : this.buildStartCard(total, report);
    const breakdownHtml = this.buildBreakdown(report);

    this.rootEl.innerHTML = `
      <div class="side-card-head">
        <h2 class="side-card-title">Revisão da partida</h2>
        <button type="button" class="btn btn-ghost btn-sm btn-icon" data-review-close aria-label="Fechar revisão">${icons.close()}</button>
      </div>

      <div class="review-accuracy-grid">
        <div class="review-acc-box">
          <span class="review-acc-label">Brancas</span>
          <span class="review-acc-value">${report.white.accuracy.toFixed(1)}%</span>
        </div>
        <div class="review-acc-box">
          <span class="review-acc-label">Pretas</span>
          <span class="review-acc-value">${report.black.accuracy.toFixed(1)}%</span>
        </div>
      </div>

      ${evalGraphHtml}
      ${critiqueHtml}
      ${breakdownHtml}
    `;
  }

  private buildStartCard(total: number, report: GameReviewReport): string {
    const critical = this.findCriticalViewIndex(report);
    return `
      <div class="review-critique">
        <div class="review-critique-top">
          <span class="review-class-name">Posição inicial</span>
          <span class="badge">0.0</span>
        </div>
        <p class="review-comment">Use os botões abaixo ou clique em qualquer lance do histórico para ver a avaliação</p>
        <div class="review-nav-row">
          <button type="button" class="btn btn-sm" disabled>Anterior</button>
          <button type="button" class="btn btn-sm btn-primary" data-review-goto="${total > 0 ? 1 : 0}" ${total === 0 ? 'disabled' : ''}>Primeiro lance</button>
          ${critical ? `<button type="button" class="btn btn-sm" data-review-goto="${critical}">Momento crítico</button>` : ''}
        </div>
      </div>
    `;
  }

  private buildCritiqueCard(
    move: ReviewedMove,
    viewIndex: number,
    total: number,
    report: GameReviewReport,
  ): string {
    const meta = CLASSIFICATION_META[move.classification];
    const evalLabel = formatEvalLabel(move.evalAfterWhite);
    const bestDiffers =
      move.bestMove &&
      `${move.bestMove.from}${move.bestMove.to}` !== `${move.from}${move.to}`;
    const critical = this.findCriticalViewIndex(report);

    return `
      <div class="review-critique">
        <div class="review-critique-top">
          <div class="review-class-row">
            <span class="review-badge-inline" style="background:${meta.color};color:${meta.ink};">${renderClassificationSymbol(move.classification)}</span>
            <span class="review-class-name">${escapeHtml(meta.label)}</span>
          </div>
          <span class="badge">${escapeHtml(move.moveNumber + (move.color === 'w' ? '.' : '...') + ' ' + move.san)} · ${evalLabel}</span>
        </div>
        <p class="review-comment">${escapeHtml(move.comment)}</p>
        ${
          bestDiffers && move.bestMove
            ? `<div class="review-best-line">Melhor lance: <span class="mono-num">${escapeHtml(move.bestMove.san)}</span></div>`
            : ''
        }
        <div class="review-nav-row">
          <button type="button" class="btn btn-sm" data-review-goto="${Math.max(0, viewIndex - 1)}">Anterior</button>
          <button type="button" class="btn btn-sm" data-review-goto="${Math.min(total, viewIndex + 1)}" ${viewIndex >= total ? 'disabled' : ''}>Próximo</button>
          ${critical && critical !== viewIndex ? `<button type="button" class="btn btn-sm" data-review-goto="${critical}">Crítico</button>` : ''}
        </div>
      </div>
    `;
  }

  private findCriticalViewIndex(report: GameReviewReport): number | null {
    let bestIdx: number | null = null;
    let bestScore = -1;
    const priority: Record<MoveClassification, number> = {
      blunder: 100,
      miss: 90,
      brilliant: 85,
      great: 80,
      mistake: 70,
      tricky: 55,
      inaccuracy: 40,
      best: 20,
      excellent: 15,
      good: 10,
      book: 5,
    };
    for (const m of report.moves) {
      const score = priority[m.classification] + Math.min(200, m.cpLoss / 10);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = m.plyIndex + 1;
      }
    }
    return bestIdx;
  }

  private buildBreakdown(report: GameReviewReport): string {
    const rows = CLASSIFICATION_ORDER.map((id) => {
      const meta = CLASSIFICATION_META[id];
      const wc = report.white.counts[id];
      const bc = report.black.counts[id];
      const hasAny = wc + bc > 0;
      return `
        <button type="button" class="review-cat-row${hasAny ? ' is-clickable' : ''}" data-review-cat="${id}" ${hasAny ? '' : 'disabled'} title="${escapeHtml(meta.description)}">
          <span class="review-cat-w">${wc}</span>
          <span class="review-cat-mid">
            <span class="review-badge-inline review-badge-sm" style="background:${meta.color};color:${meta.ink};">${renderClassificationSymbol(id)}</span>
            <span class="review-cat-label">${escapeHtml(meta.label)}</span>
          </span>
          <span class="review-cat-b">${bc}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="review-breakdown">
        <div class="review-breakdown-head">
          <span>Brancas</span>
          <span>Classificação</span>
          <span>Pretas</span>
        </div>
        ${rows}
      </div>
    `;
  }

  private buildEvalGraph(curve: number[], activeIndex: number): string {
    const w = 320;
    const h = 64;
    const maxCp = 700;
    const count = Math.max(2, curve.length);

    const clampY = (cp: number): number => {
      const normalized = Math.max(-maxCp, Math.min(maxCp, cp));
      return h / 2 - (normalized / maxCp) * (h / 2 - 4);
    };

    const points = curve.map((cp, idx) => {
      const x = (idx / (count - 1)) * w;
      const y = clampY(cp);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const areaPoints = `0,${h} ${points.join(' ')} ${w},${h}`;
    const activeX = (Math.min(activeIndex, count - 1) / (count - 1)) * w;
    const activeY = clampY(curve[Math.min(activeIndex, curve.length - 1)] ?? 0);

    const hitAreas = curve
      .map((_, idx) => {
        const segW = w / count;
        const x = (idx / (count - 1)) * w - segW / 2;
        return `<rect x="${Math.max(0, x).toFixed(1)}" y="0" width="${segW.toFixed(1)}" height="${h}" fill="transparent" data-review-goto="${idx}" style="cursor:pointer;" />`;
      })
      .join('');

    return `
      <div class="review-graph-wrap" aria-label="Gráfico de avaliação da partida">
        <svg viewBox="0 0 ${w} ${h}" class="review-graph" preserveAspectRatio="none">
          <rect x="0" y="0" width="${w}" height="${h}" fill="#21201d" />
          <line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" stroke="rgba(241,241,237,0.16)" stroke-dasharray="3 3" />
          <polygon points="${areaPoints}" fill="rgba(241,241,237,0.2)" />
          <polyline points="${points.join(' ')}" fill="none" stroke="#f1f1ed" stroke-width="1.5" />
          <line x1="${activeX.toFixed(1)}" y1="0" x2="${activeX.toFixed(1)}" y2="${h}" stroke="#81b64c" stroke-width="1.5" />
          <circle cx="${activeX.toFixed(1)}" cy="${activeY.toFixed(1)}" r="3.5" fill="#81b64c" stroke="#262522" stroke-width="1.5" />
          ${hitAreas}
        </svg>
      </div>
    `;
  }
}
