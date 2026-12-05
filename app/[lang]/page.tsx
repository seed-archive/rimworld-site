import type { ReactNode } from "react";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import Link from "@/components/LocaleLink";
import { serverIntl } from "@/lib/i18n/server";

// The section's home page, rendered on the server: its text is formatted
// here, and only the header, footer and link are client components.
export default async function Home(props: PageProps<"/[lang]">) {
  const { lang } = await props.params;
  const intl = serverIntl(lang);
  return (
    <>
      <ArchiveBar />
      <Container component="main" sx={{ py: 6, minHeight: "70vh" }}>
        <Typography variant="h3" component="h1" gutterBottom>
          {intl.formatMessage({ id: "pages.home.title" })}
        </Typography>
        <Typography color="text.secondary" gutterBottom>
          {intl.formatMessage({ id: "pages.home.lead" })}
        </Typography>
        <Typography>
          {intl.formatMessage(
            { id: "pages.home.toGlobe" },
            {
              link: (text: ReactNode[]) => (
                <Link href="/tools/globe">{text}</Link>
              ),
            },
          )}
        </Typography>
      </Container>
      <ArchiveFooter />
    </>
  );
}
