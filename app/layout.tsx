import { Montserrat } from "next/font/google";
import { cookies } from "next/headers";
import "primeflex/primeflex.css";
import "primeicons/primeicons.css";
import "primereact/resources/primereact.css";
import "../styles/layout/layout.scss";
import { COOKIE_TEMA, ID_LINK_TEMA, TEMAS, lerTema, urlTema } from "@/utils/temaUtil";
import Providers from "./providers";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  // Lido no servidor para o HTML já sair com o tema certo, sem flash do outro.
  const tema = lerTema((await cookies()).get(COOKIE_TEMA)?.value);

  return (
    <html lang="pt-BR" className={montserrat.variable} suppressHydrationWarning>
      <head>
        <link id={ID_LINK_TEMA} rel="stylesheet" href={urlTema(tema)} />
        {/* O changeTheme remove o link atual antes do novo carregar; com os outros
            temas já em cache, a troca não mostra a página sem estilo. */}
        {TEMAS.filter((outro) => outro !== tema).map((outro) => (
          <link key={outro} rel="prefetch" as="style" href={urlTema(outro)} />
        ))}
      </head>
      <body>
        <Providers tema={tema}>{children}</Providers>
      </body>
    </html>
  );
}
