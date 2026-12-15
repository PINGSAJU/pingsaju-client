type EntryButtonProps = {
  onClick: () => void;
};

export function EntryButton({ onClick }: EntryButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-song relative flex h-[94px] w-[88cqw] max-w-[400px] items-center justify-center rounded-md text-[clamp(18px,5.4cqw,24px)] text-white [text-shadow:0_2px_6px_#0a0014d9] transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff4fb4]"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-[95px] bg-[url(/intro/btn-left.webp)] bg-cover"
      />
      <span
        aria-hidden
        className="absolute inset-y-0 right-0 w-[95px] bg-[url(/intro/btn-right.webp)] bg-cover"
      />
      <span
        aria-hidden
        className="absolute inset-y-0 right-[94px] left-[94px] bg-[url(/intro/btn-top.webp),url(/intro/btn-bottom.webp),url(/intro/btn-mid.webp)] bg-[length:17px_8.5px,17px_8.5px,100%_100%] bg-[position:top,bottom,center] bg-no-repeat [background-repeat:repeat-x,repeat-x,no-repeat]"
      />
      <span className="relative">연애운 보러 가기</span>
    </button>
  );
}
