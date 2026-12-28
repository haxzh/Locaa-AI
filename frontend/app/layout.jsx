import "../src/index.css";

export const metadata = {
  title: "Locaa AI — AI Video Clipper",
  description: "Create engaging short-form videos with Locaa AI."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
