import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
import Provider from "./state";
export const metadata = {
  title: "Bechedaw.com | Community marketplace",
  description: "Buy and sell pre-owned goods across Bangladesh.",
};
export default function Layout({ children }) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
