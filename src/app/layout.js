import "./globals.css";

export const metadata = { title: "TaskVault" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
