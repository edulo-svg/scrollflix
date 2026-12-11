export {};

declare global {
  namespace YT {
    interface PlayerEvent {
      target: Player;
    }
    interface OnStateChangeEvent {
      target: Player;
      data: number;
    }
    interface PlayerOptions {
      videoId?: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: PlayerEvent) => void;
        onStateChange?: (event: OnStateChangeEvent) => void;
      };
    }
    class Player {
      constructor(el: HTMLElement | string, options: PlayerOptions);
      playVideo(): void;
      pauseVideo(): void;
      mute(): void;
      unMute(): void;
      setVolume(volume: number): void;
      seekTo(seconds: number, allowSeekAhead: boolean): void;
      destroy(): void;
    }
    const PlayerState: {
      UNSTARTED: number;
      ENDED: number;
      PLAYING: number;
      PAUSED: number;
      BUFFERING: number;
      CUED: number;
    };
  }

  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady?: () => void;
  }
}
