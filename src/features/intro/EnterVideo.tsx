import type { RefObject } from "react";
import { SkipButton } from "./SkipButton";

type EnterVideoProps = {
  muted: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  onEnd: () => void;
};

export function EnterVideo({ videoRef, muted, onEnd }: EnterVideoProps) {
  return (
    <>
      <video
        ref={videoRef}
        src="/intro/enter.mp4"
        muted={muted}
        playsInline
        preload="auto"
        onEnded={onEnd}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-x-5 bottom-6 flex justify-center">
        <SkipButton onClick={onEnd} />
      </div>
    </>
  );
}
