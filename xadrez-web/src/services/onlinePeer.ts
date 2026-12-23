import type { DataConnection, Peer } from 'peerjs';
import type { Color, GameOverState } from '../chess/types';

export interface OnlineStatePayload {
  pgn: string;
  fen: string;
  clocks: Record<Color, number>;
  timerEnabled: boolean;
  incrementMs: number;
  gameOver: GameOverState | null;
}

export type OnlineMessage =
  | { type: 'hello'; name: string; role: 'host' | 'guest' }
  | { type: 'start'; state: OnlineStatePayload; hostName: string; guestName: string; roomCode: string }
  | { type: 'state'; state: OnlineStatePayload }
  | { type: 'leave' };

export type OnlineStatusKind = '' | 'ok' | 'warn' | 'err';

export interface OnlineCallbacks {
  onStatus: (message: string, kind: OnlineStatusKind) => void;
  onMessage: (message: OnlineMessage) => void;
  onDisconnected: () => void;
}

/**
 * Real WebRTC P2P multiplayer room wrapper powered by dynamically imported PeerJS.
 * Never simulates opponents; only transmits real moves between two connected peers.
 */
export class OnlinePeerService {
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  public role: 'host' | 'guest' | null = null;
  public roomCode = '';
  public localName = '';
  public remoteName = '';

  constructor(private readonly callbacks: OnlineCallbacks) {}

  public isConnected(): boolean {
    return Boolean(this.conn && this.conn.open && this.remoteName);
  }

  public myColor(): Color {
    return this.role === 'guest' ? 'b' : 'w';
  }

  private roomToPeerId(code: string): string {
    return `xadrex-room-${code.trim().toLowerCase()}`;
  }

  public generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)] ?? 'A';
    }
    return out;
  }

  public makeShareLink(): string {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'online');
    if (this.roomCode) {
      url.searchParams.set('room', this.roomCode);
    }
    return url.toString();
  }

  private async loadPeerCtor(): Promise<typeof Peer | null> {
    try {
      const mod = await import('peerjs');
      return mod.default ?? mod.Peer;
    } catch {
      this.callbacks.onStatus('Multiplayer P2P indisponível neste navegador ou sem conexão.', 'err');
      return null;
    }
  }

  private wireConnection(conn: DataConnection): void {
    this.conn = conn;
    conn.on('data', (raw) => {
      if (raw && typeof raw === 'object' && 'type' in raw) {
        this.callbacks.onMessage(raw as OnlineMessage);
      }
    });
    conn.on('close', () => {
      if (this.conn === conn) {
        this.conn = null;
        this.remoteName = '';
        this.callbacks.onStatus('A conexão P2P foi encerrada.', 'warn');
        this.callbacks.onDisconnected();
      }
    });
    conn.on('error', () => {
      this.callbacks.onStatus('Erro na conexão P2P com o oponente.', 'err');
    });
  }

  private destroyPeer(): void {
    try {
      this.conn?.close();
    } catch {
      // ignore close errors
    }
    try {
      this.peer?.destroy();
    } catch {
      // ignore destroy errors
    }
    this.conn = null;
    this.peer = null;
  }

  public async createRoom(name: string, requestedCode: string): Promise<void> {
    const PeerCtor = await this.loadPeerCtor();
    if (!PeerCtor) return;

    this.destroyPeer();
    const code = requestedCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || this.generateRoomCode();
    this.localName = name.trim().slice(0, 20) || 'Jogador';
    this.roomCode = code;
    this.role = 'host';
    this.remoteName = '';
    this.callbacks.onStatus(`Criando sala ${code}...`, 'warn');

    const peer = new PeerCtor(this.roomToPeerId(code), { debug: 0 });
    this.peer = peer;

    peer.on('open', () => {
      this.callbacks.onStatus(`Sala ${code} criada. Aguardando oponente entrar...`, 'warn');
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('mode', 'online');
        url.searchParams.set('room', code);
        window.history.replaceState({}, '', url.toString());
      } catch {
        // ignore URL update issues
      }
    });

    peer.on('connection', (conn) => {
      if (this.conn?.open) {
        try {
          conn.close();
        } catch {
          // ignore
        }
        return;
      }
      this.wireConnection(conn);
      conn.on('open', () => {
        this.send({ type: 'hello', name: this.localName, role: 'host' });
      });
    });

    peer.on('error', (err) => {
      const type = (err as { type?: string }).type;
      const msg =
        type === 'unavailable-id'
          ? 'Esse código de sala já está em uso. Escolha outro código.'
          : 'Não foi possível conectar ao servidor de sinalização P2P.';
      this.callbacks.onStatus(msg, 'err');
    });
  }

  public async joinRoom(name: string, requestedCode: string): Promise<void> {
    const code = requestedCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    if (!code) {
      this.callbacks.onStatus('Digite o código da sala para entrar.', 'warn');
      return;
    }

    const PeerCtor = await this.loadPeerCtor();
    if (!PeerCtor) return;

    this.destroyPeer();
    this.localName = name.trim().slice(0, 20) || 'Jogador';
    this.roomCode = code;
    this.role = 'guest';
    this.remoteName = '';
    this.callbacks.onStatus(`Conectando à sala ${code}...`, 'warn');

    const peer = new PeerCtor({ debug: 0 });
    this.peer = peer;

    peer.on('open', () => {
      const conn = peer.connect(this.roomToPeerId(code), { reliable: true });
      this.wireConnection(conn);
      conn.on('open', () => {
        this.send({ type: 'hello', name: this.localName, role: 'guest' });
        this.callbacks.onStatus(`Conectado à sala ${code}. Aguardando início da partida...`, 'warn');
      });
    });

    peer.on('error', () => {
      this.callbacks.onStatus('Não foi possível entrar na sala. Confira o código e sua internet.', 'err');
    });
  }

  public send(message: OnlineMessage): void {
    if (this.conn?.open) {
      this.conn.send(message);
    }
  }

  public leaveRoom(): void {
    this.send({ type: 'leave' });
    this.destroyPeer();
    this.role = null;
    this.roomCode = '';
    this.remoteName = '';
    this.callbacks.onStatus('Você saiu da sala P2P.', 'warn');
    this.callbacks.onDisconnected();
  }
}
