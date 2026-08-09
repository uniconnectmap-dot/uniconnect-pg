import "../styles/globals.css";
import "../styles/app.css";
import "../styles/map.css";
import "../styles/modal.css";

export const metadata = {
  title: "Uniconnect · US Atlas",
  description:
    "Uniconnect US Atlas — interactive map of universities, cities, and employers across the United States.",
  icons: { icon: "/uniconnect.png", apple: "/uniconnect.png" },
};

export const viewport = {
  themeColor: "#191722",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
