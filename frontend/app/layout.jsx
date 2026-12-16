import "./styles.css";
import Brand from "../components/Brand";
import Link from "next/link";
import Welcome from "../components/Welcome";
import { SessionProvider, AccountLinks } from "../components/Session";

export const metadata = { title: "NutriLens | Food & calorie tracker" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Welcome />
        <SessionProvider>
        <header>
          <nav className="wrap">
            <Link href="/"><Brand /></Link>
            <div className="links">
              <Link href="/#how">How it works</Link>
              <Link href="/foods">Food library</Link>
              <Link href="/model">Our model</Link>
            </div>
            <AccountLinks />
          </nav>
        </header>
        {children}
        </SessionProvider>
      </body>
    </html>
  );
}
