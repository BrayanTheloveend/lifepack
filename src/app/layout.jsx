import { Providers } from "@/components/providers/Providers";

export const metadata = {
  title: { default: "Lifepack · Premium Dispensary", template: "%s · Lifepack" },
  description: "Curated top-shelf cannabis dispensary. Premium strains, concentrates, pre-rolls & edibles. 21+ adult use.",
};

export const viewport = { themeColor: "#F4EFE6" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Imperial+Script&family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
