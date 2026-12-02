import { useEffect, useRef, useState, type ReactNode } from "react";
import logoUrl from "@/assets/Teal Home Connection Icon.png";
import logoBaseUrl from "@/assets/camp-match-logo-animation-base.png";
import logoPersonUrl from "@/assets/camp-match-logo-animation-person.png";
import logoWindowOneUrl from "@/assets/camp-match-logo-animation-window-1.png";
import logoWindowTwoUrl from "@/assets/camp-match-logo-animation-window-2.png";
import logoWindowThreeUrl from "@/assets/camp-match-logo-animation-window-3.png";
import logoWindowFourUrl from "@/assets/camp-match-logo-animation-window-4.png";
import { getCampMatchAudioController, type CampMatchAudioStatus } from "./camp-match-audio";
import "./camp-match-splash.css";

type CampMatchSplashProps = { children: ReactNode; ready: boolean };

const SPLASH_TIMELINE_MS = 4500;
const windowLayers = [logoWindowOneUrl, logoWindowTwoUrl, logoWindowThreeUrl, logoWindowFourUrl];

export function CampMatchSplash({ children, ready }: CampMatchSplashProps) {
  const [visible, setVisible] = useState(true);
  const [audioStatus, setAudioStatus] = useState<CampMatchAudioStatus>("loading");
  const [minimumElapsed, setMinimumElapsed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [animationStarted, setAnimationStarted] = useState(false);
  const timelineRef = useRef<HTMLSpanElement>(null);
  const audioControllerRef = useRef<ReturnType<typeof getCampMatchAudioController> | null>(null);

  audioControllerRef.current ??= getCampMatchAudioController();

  useEffect(() => {
    const controller = audioControllerRef.current!;
    const unsubscribe = controller.subscribe(setAudioStatus);
    controller.initialize();
    controller.tryAutoplay();

    const timeline = timelineRef.current?.getAnimations()[0];
    if (
      timeline?.playState === "finished" ||
      (typeof timeline?.currentTime === "number" && timeline.currentTime >= SPLASH_TIMELINE_MS)
    ) {
      setMinimumElapsed(true);
    }

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (audioStatus === "playing") setAnimationStarted(true);
  }, [audioStatus]);

  useEffect(() => {
    if (ready && minimumElapsed && audioStatus === "finished") setExiting(true);
  }, [audioStatus, minimumElapsed, ready]);

  return (
    <>
      {children}
      {visible ? (
        <div
          className={`camp-match-splash${animationStarted ? " camp-match-splash--started" : ""}${exiting ? " camp-match-splash--exiting" : ""}`}
          role="status"
          aria-label="Loading Camp Match"
          onTransitionEnd={(event) => {
            if (event.target !== event.currentTarget || event.propertyName !== "opacity") return;
            if (ready && minimumElapsed && audioStatus === "finished") setVisible(false);
          }}
        >
          <span
            ref={timelineRef}
            className="camp-match-splash__timeline"
            aria-hidden="true"
            onAnimationEnd={(event) => {
              if (event.animationName === "camp-match-splash-minimum") setMinimumElapsed(true);
            }}
          />
          <div className="camp-match-splash__content">
            <div className="camp-match-splash__logo" aria-hidden="true">
              <img className="camp-match-splash__logo-full" src={logoUrl} alt="" />
              <img className="camp-match-splash__logo-base" src={logoBaseUrl} alt="" />
              <img className="camp-match-splash__logo-person" src={logoPersonUrl} alt="" />
              {windowLayers.map((src, index) => (
                <img
                  key={src}
                  className={`camp-match-splash__logo-window camp-match-splash__logo-window--${index + 1}`}
                  src={src}
                  alt=""
                />
              ))}
            </div>
            <p className="camp-match-splash__wordmark">CAMP MATCH</p>
            <p className="camp-match-splash__tagline">Find your space, connect with confidence.</p>
            <div className="camp-match-splash__audio-action" aria-live="polite">
              {audioStatus === "blocked" ? (
                <button
                  type="button"
                  className="camp-match-splash__audio-button"
                  onClick={() => audioControllerRef.current?.startFromUserGesture()}
                >
                  Tap to begin
                </button>
              ) : null}
              {audioStatus === "paused" ? (
                <button
                  type="button"
                  className="camp-match-splash__audio-button"
                  onClick={() => audioControllerRef.current?.startFromUserGesture()}
                >
                  Tap to resume
                </button>
              ) : null}
              {audioStatus === "failed" ? (
                <div className="camp-match-splash__audio-error" role="alert">
                  <span>Camp Match audio couldn’t be played.</span>
                  <button
                    type="button"
                    className="camp-match-splash__audio-button"
                    onClick={() => audioControllerRef.current?.startFromUserGesture()}
                  >
                    Retry audio
                  </button>
                </div>
              ) : null}
            </div>
            <div className="camp-match-splash__loading" aria-hidden="true">
              <span />
            </div>
          </div>
          <p className="camp-match-splash__credit">POWERED BY SOTRICK</p>
        </div>
      ) : null}
    </>
  );
}
