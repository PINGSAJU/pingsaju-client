"use client";

import { useRef, useState } from "react";
import { EnterVideo } from "./EnterVideo";
import { LandingScreen } from "./LandingScreen";
import { PhoneFrame } from "./PhoneFrame";
import { SoundToggle } from "./SoundToggle";
import { StageScreen } from "./StageScreen";

type Step = "landing" | "enter" | "stage";

const layerClass = (visible: boolean) =>
  `absolute inset-0 transition-opacity duration-[600ms] ${
    visible ? "opacity-100" : "pointer-events-none opacity-0"
  }`;

export function IntroFlow() {
  const [step, setStep] = useState<Step>("landing");
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const bedRef = useRef<HTMLAudioElement>(null);
  const arrivedRef = useRef(false);

  const start = () => {
    arrivedRef.current = false;
    setStep("enter");
    const bed = bedRef.current;
    if (bed) {
      bed.muted = true;
      bed.play().then(
        () => {
          if (!arrivedRef.current) bed.pause();
          bed.muted = muted;
        },
        () => {},
      );
    }
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => arrive());
  };

  const arrive = () => {
    arrivedRef.current = true;
    videoRef.current?.pause();
    setStep("stage");
    const bed = bedRef.current;
    if (bed) {
      bed.volume = 0.5;
      bed.currentTime = 0;
      bed.play().catch(() => {});
    }
  };

  return (
    <PhoneFrame>
      <section
        inert={step !== "stage"}
        className={layerClass(step === "stage")}
      >
        <StageScreen active={step === "stage"} />
      </section>
      <section
        inert={step !== "enter"}
        className={layerClass(step === "enter")}
      >
        <EnterVideo videoRef={videoRef} muted={muted} onEnd={arrive} />
      </section>
      <section
        inert={step !== "landing"}
        className={layerClass(step === "landing")}
      >
        <LandingScreen active={step === "landing"} onStart={start} />
      </section>
      <SoundToggle
        muted={muted}
        onToggle={() => {
          setMuted(!muted);
          if (bedRef.current) bedRef.current.muted = !muted;
        }}
      />
      <audio ref={bedRef} src="/intro/bed.mp3" loop preload="auto" />
    </PhoneFrame>
  );
}
