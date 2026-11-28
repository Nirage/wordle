import "./globals.css";

export const metadata = {
  title: "Little Word Club",
  description: "A little five-letter word game for your big brain.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="motion-safe:scroll-smooth">
      <body className="bg-[#f7f6ef] font-[Arial,Helvetica,sans-serif] text-[#263d32] antialiased">{children}</body>
    </html>
  );
}
