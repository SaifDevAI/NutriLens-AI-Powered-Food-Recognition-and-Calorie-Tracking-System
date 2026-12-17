import "./styles.css";
import Brand from "../components/Brand";
import NavLink from "../components/NavLink";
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
              <NavLink href="/#how">How it works</NavLink>
              <NavLink href="/foods">Food library</NavLink>
              <NavLink href="/model">Our model</NavLink>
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
