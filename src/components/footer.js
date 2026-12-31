import ThemePicker from "./theme-picker";

export default function Footer() {
  return (
    <footer className="mt-auto grid shrink-0 items-center justify-items-center gap-3 border-t border-[#e3e8de] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=block]_&]:border-t-4 [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#e5d7b3] [[data-theme=strategy]_&]:border-t-4 [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#e0d1b4] [[data-theme=shure]_&]:border-[#526344] [[data-theme=shure]_&]:bg-[#171d18] [[data-theme=shure]_&]:text-[#e7eedf] px-5 py-[23px] min-[641px]:py-[26px] min-[1001px]:grid-cols-[1fr_auto_1fr] min-[1001px]:py-[15px]">
      <span className="font-[Georgia,serif] text-[17px] font-bold tracking-[-.7px] min-[1001px]:justify-self-start">little word club<span className="text-[#d78c59] [[data-theme=dark]_&]:text-[#d3dad4]">.</span></span>
      <ThemePicker />
      <p className="hidden text-center text-[12px] font-extrabold tracking-[1px] text-[#a5b2a5] [[data-theme=dark]_&]:text-[#d3dad4] min-[641px]:block min-[1001px]:justify-self-end min-[1001px]:text-right">MADE FOR THE LITTLE MOMENTS IN BETWEEN.</p>
    </footer>
  );
}
