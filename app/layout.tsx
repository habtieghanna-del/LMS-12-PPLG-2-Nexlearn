import "./globals.css";

export const metadata = {
  title: "NexLearn",
  description: "Learning management system untuk sekolah.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
