type SkipButtonProps = {
  onClick: () => void;
};

export function SkipButton({ onClick }: SkipButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-text-sub px-3.5 py-2 text-sm [text-shadow:0_1px_4px_#000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4fb4]"
    >
      건너뛰기 ›
    </button>
  );
}
