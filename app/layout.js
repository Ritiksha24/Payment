import "./globals.css";
import { FinanceProvider } from "../context/FinanceContext";

export const metadata = {
  title: "PennyWise — Know your money",
  description: "A simple, thoughtful way to manage your money.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <FinanceProvider>{children}</FinanceProvider>
      </body>
    </html>
  );
}
