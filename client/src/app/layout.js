import { Nunito } from 'next/font/google';
import AppProviders from '@/components/providers/AppProviders';
import PublicNavbar from '@/components/layout/PublicNavbar';
import Footer from '@/components/layout/Footer';
import './globals.scss';

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata = {
  title: 'NextNaukri | Find Your Dream Job',
  description: 'Explore verified jobs and internships from top companies across India.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${nunito.variable} ${nunito.className}`}>
        <AppProviders>
          <PublicNavbar />
          <main>{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
