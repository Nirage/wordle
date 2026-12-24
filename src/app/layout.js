import "./globals.css";

export const metadata = {
  title: "Little Word Club",
  description: "A little five-letter word game for your big brain.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="motion-safe:scroll-smooth data-[theme=dark]:[color-scheme:dark]">
      <body className="bg-[#f7f6ef] font-[Arial,Helvetica,sans-serif] text-[#263d32] antialiased [[data-theme=dark]_&]:bg-[#202124] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:bg-transparent [[data-theme=rainbow]_&]:bg-[linear-gradient(135deg,#f9c5d5,#ffe9ab_35%,#b5e8d0_70%,#cbbdf5)] [[data-theme=rainbow]_&]:bg-fixed">
        {children}
      </body>
    </html>
  );
}
