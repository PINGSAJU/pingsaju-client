"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { EntryButton } from "./EntryButton";

type LandingScreenProps = {
  active: boolean;
  onStart: () => void;
};

export function LandingScreen({ active, onStart }: LandingScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active) video.play().catch(() => {});
    else video.pause();
  }, [active]);

  return (
    <>
      <video
        ref={videoRef}
        src="/intro/loop.mp4"
        poster="/intro/poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 size-full origin-[50%_22%] scale-[1.28] object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#0d051499,#0d051400_14%_44%,#0d0514c0_66%,#0d0514f2_84%,#0d0514)]" />
      <p className="font-brand absolute inset-x-0 top-6 text-center text-[22px] tracking-[0.06em] text-white">
        PINGSAJU
      </p>
      <div className="absolute inset-x-5 bottom-[max(36px,4dvh)] flex flex-col items-center gap-5">
        <Image
          src="/intro/logo.webp"
          alt="도파민 무당사주 월희"
          width={780}
          height={640}
          priority
          className="w-[40cqw] max-w-[175px]"
        />
        <EntryButton onClick={onStart} />
      </div>
    </>
  );
}
