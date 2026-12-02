export type CampMatchAudioStatus =
  "loading" | "blocked" | "playing" | "paused" | "failed" | "finished";

type Listener = (status: CampMatchAudioStatus) => void;

const AUDIO_URL = "/audio/camp-match-voice.wav";
const LOAD_TIMEOUT_MS = 12000;
const PLAYING_EVENT_TIMEOUT_MS = 5000;

class CampMatchAudioController {
  private audio: HTMLAudioElement | null = null;
  private status: CampMatchAudioStatus = "loading";
  private readonly listeners = new Set<Listener>();
  private autoplayAttempted = false;
  private autoplayRequested = false;
  private playPending = false;
  private playAttempt = 0;
  private playingTimeout: number | null = null;
  private loadTimeout: number | null = null;

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => {
      this.listeners.delete(listener);
    };
  }

  initialize() {
    if (this.audio) return;
    if (typeof Audio === "undefined") {
      this.setStatus("failed");
      return;
    }

    const audio = new Audio();
    audio.preload = "auto";
    audio.src = AUDIO_URL;
    audio.addEventListener("canplay", this.handleCanPlay);
    audio.addEventListener("playing", this.handlePlaying);
    audio.addEventListener("pause", this.handlePause);
    audio.addEventListener("ended", this.handleEnded);
    audio.addEventListener("error", this.handleError);
    this.audio = audio;
    audio.load();
    this.scheduleLoadTimeout();
  }

  tryAutoplay() {
    this.initialize();
    if (this.autoplayAttempted || this.status === "failed") return;

    this.autoplayAttempted = true;
    this.autoplayRequested = true;
    this.startWhenReady();
  }

  startFromUserGesture() {
    this.initialize();
    const audio = this.audio;
    if (!audio || this.status === "playing" || this.status === "finished" || this.playPending)
      return;

    this.autoplayRequested = false;
    if (this.status === "failed" || audio.error || audio.ended) {
      this.clearLoadTimeout();
      this.clearPlayingTimeout();
      this.playPending = false;
      this.playAttempt += 1;
      try {
        audio.currentTime = 0;
      } catch {
        // The media may not be seekable until its metadata has loaded.
      }
      audio.load();
      this.setStatus("loading");
      this.scheduleLoadTimeout();
    }

    this.play();
  }

  private readonly handleCanPlay = () => {
    this.clearLoadTimeout();
    if (this.autoplayRequested) this.startWhenReady();
  };

  private readonly handlePlaying = () => {
    this.clearLoadTimeout();
    this.clearPlayingTimeout();
    this.playPending = false;
    this.setStatus("playing");
  };

  private readonly handlePause = () => {
    if (this.status === "playing" && this.audio && !this.audio.ended) {
      this.playPending = false;
      this.setStatus("paused");
    }
  };

  private readonly handleEnded = () => {
    this.clearPlayingTimeout();
    this.playPending = false;
    this.setStatus("finished");
  };

  private readonly handleError = () => {
    this.clearLoadTimeout();
    this.clearPlayingTimeout();
    this.playPending = false;
    this.setStatus("failed");
  };

  private startWhenReady() {
    if (!this.audio || !this.autoplayRequested) return;
    if (this.audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
      this.setStatus("loading");
      return;
    }

    this.autoplayRequested = false;
    this.play();
  }

  private play() {
    const audio = this.audio;
    if (!audio || this.playPending) return;

    this.playPending = true;
    const attempt = ++this.playAttempt;
    let playPromise: Promise<void>;
    try {
      playPromise = audio.play();
    } catch (error) {
      this.handlePlayFailure(error);
      return;
    }

    void playPromise
      .then(() => {
        if (attempt !== this.playAttempt || this.status === "playing") return;
        this.playingTimeout = window.setTimeout(() => {
          if (attempt !== this.playAttempt || this.status === "playing") return;
          this.playPending = false;
          this.setStatus("failed");
        }, PLAYING_EVENT_TIMEOUT_MS);
      })
      .catch((error: unknown) => {
        if (attempt === this.playAttempt) this.handlePlayFailure(error);
      });
  }

  private handlePlayFailure(error: unknown) {
    this.clearPlayingTimeout();
    this.playPending = false;
    const name = error && typeof error === "object" && "name" in error ? String(error.name) : "";
    this.setStatus(name === "NotAllowedError" ? "blocked" : "failed");
  }

  private clearPlayingTimeout() {
    if (this.playingTimeout === null) return;
    window.clearTimeout(this.playingTimeout);
    this.playingTimeout = null;
  }

  private scheduleLoadTimeout() {
    this.clearLoadTimeout();
    this.loadTimeout = window.setTimeout(() => {
      if (
        this.audio &&
        this.audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA &&
        this.status !== "playing" &&
        this.status !== "finished"
      ) {
        this.autoplayRequested = false;
        this.playPending = false;
        this.setStatus("failed");
      }
    }, LOAD_TIMEOUT_MS);
  }

  private clearLoadTimeout() {
    if (this.loadTimeout === null) return;
    window.clearTimeout(this.loadTimeout);
    this.loadTimeout = null;
  }

  private setStatus(status: CampMatchAudioStatus) {
    if (this.status === status) return;
    this.status = status;
    this.listeners.forEach((listener) => listener(status));
  }
}

let controller: CampMatchAudioController | null = null;

export function getCampMatchAudioController() {
  controller ??= new CampMatchAudioController();
  return controller;
}
