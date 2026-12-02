import { afterEach, describe, expect, it, vi } from "vitest";
import { getCampMatchAudioController } from "./camp-match-audio";

class FakeAudio extends EventTarget {
  static created: FakeAudio[] = [];
  playCalls = 0;
  preload = "";
  src = "";
  readyState = 4;
  paused = true;
  ended = false;
  error: MediaError | null = null;
  currentTime = 0;

  constructor() {
    super();
    FakeAudio.created.push(this);
  }

  load() {}

  play() {
    this.playCalls += 1;
    this.paused = false;
    this.dispatchEvent(new Event("playing"));
    return Promise.resolve();
  }

  finish() {
    this.ended = true;
    this.paused = true;
    this.dispatchEvent(new Event("ended"));
  }
}

afterEach(() => {
  FakeAudio.created = [];
  vi.unstubAllGlobals();
});

describe("Camp Match brand audio", () => {
  it("keeps one playback across Strict Mode effect cleanup and setup", () => {
    vi.stubGlobal("Audio", FakeAudio);
    vi.stubGlobal("HTMLMediaElement", { HAVE_FUTURE_DATA: 3 });
    vi.stubGlobal("window", {
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
    });

    const controller = getCampMatchAudioController();
    const firstStatuses: string[] = [];
    const firstUnsubscribe = controller.subscribe((status) => firstStatuses.push(status));

    controller.initialize();
    controller.tryAutoplay();
    firstUnsubscribe();

    const secondStatuses: string[] = [];
    const secondUnsubscribe = controller.subscribe((status) => secondStatuses.push(status));
    controller.tryAutoplay();

    expect(FakeAudio.created).toHaveLength(1);
    expect(FakeAudio.created[0]?.src).toBe("/audio/camp-match-voice.wav");
    expect(FakeAudio.created[0]?.preload).toBe("auto");
    expect(FakeAudio.created[0]?.playCalls).toBe(1);
    expect(firstStatuses).toEqual(["loading", "playing"]);
    expect(secondStatuses).toEqual(["playing"]);

    FakeAudio.created[0]?.finish();
    expect(secondStatuses).toEqual(["playing", "finished"]);
    secondUnsubscribe();
  });
});
