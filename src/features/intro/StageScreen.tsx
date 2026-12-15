import Image from "next/image";

type StageScreenProps = {
  active: boolean;
};

export function StageScreen({ active }: StageScreenProps) {
  return (
    <>
      <Image
        src="/intro/room.jpg"
        alt=""
        fill
        sizes="calc(min(100vw, 56.25vh) * 1.35)"
        className={`origin-[50%_42%] object-cover transition-transform duration-[2000ms] ease-in ${
          active ? "scale-[1.35]" : "scale-100"
        }`}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#0d051499,#0d051400_16%_46%,#0d0514b8_74%,#0d0514f5)]" />
    </>
  );
}
