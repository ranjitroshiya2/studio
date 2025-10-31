import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { Inter, Bebas_Neue } from 'next/font/google';
import { Footer } from '@/components/footer';
import Script from 'next/script';
import { FirebaseClientProvider } from '@/firebase';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const bebasNeue = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-bebas-neue',
});


export const metadata: Metadata = {
  title: 'MKV Zone',
  description: 'Your favorite movies, one click away.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${bebasNeue.variable} dark`}>
      <body className="font-body antialiased flex flex-col min-h-screen">
        <FirebaseClientProvider>
          <div className="flex-grow">
            {children}
          </div>
          <Footer />
          <Toaster />
        </FirebaseClientProvider>
        <Script id="startio-sdk" strategy="afterInteractive">
          {`
            window.startio_app_id = '209209404';
            window.startio_ad_format = 'banner';
          `}
        </Script>
        <Script
          src="//s.start.io/startio.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
