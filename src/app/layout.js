import "./globals.css";
import AuthProvider from "../components/auth-provider";
import ShureLight from "../components/shure-light";

export const metadata = {
  title: "Little Word Club",
  description: "A little five-letter word game for your big brain.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="motion-safe:scroll-smooth data-[theme=dark]:[color-scheme:dark]">
      <body style={{ "--block-world-background": `url("${process.env.NEXT_PUBLIC_BASE_PATH}/block-world.svg")`, "--strategy-world-background": `url("${process.env.NEXT_PUBLIC_BASE_PATH}/strategy-world.svg")` }} className="bg-[#f7f6ef] font-[Arial,Helvetica,sans-serif] text-[#263d32] antialiased [[data-theme=dark]_&]:bg-[#202124] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:bg-transparent [[data-theme=rainbow]_&]:bg-[linear-gradient(135deg,#f9c5d5,#ffe9ab_35%,#b5e8d0_70%,#cbbdf5)] [[data-theme=rainbow]_&]:bg-fixed [[data-theme=block]_&]:bg-[#9ed2e5] [[data-theme=block]_&]:bg-[image:var(--block-world-background)] [[data-theme=block]_&]:bg-cover [[data-theme=block]_&]:bg-center [[data-theme=block]_&]:bg-fixed [[data-theme=strategy]_&]:bg-[#d7c4a2] [[data-theme=strategy]_&]:bg-[image:var(--strategy-world-background)] [[data-theme=strategy]_&]:bg-cover [[data-theme=strategy]_&]:bg-center [[data-theme=strategy]_&]:bg-fixed [[data-theme=shure]_&]:bg-[#101411] [[data-theme=shure]_&]:bg-[radial-gradient(ellipse_at_80%_10%,#30451e_0%,#151c16_45%,#101411_100%)] [[data-theme=shure]_&]:bg-fixed">
        <ShureLight />
        <div className="relative z-10"><AuthProvider>{children}</AuthProvider></div>
      </body>
    </html>
  );
}
