"use client";

import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { useParams } from "next/navigation";
import { FormattedMessage } from "react-intl";
import { PageTrail } from "@seed-archive/ui/page-trail";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import Link from "@/components/LocaleLink";
import { MENU } from "@/lib/menu";

const ENTRIES = MENU.find((m) => m.href === "/database")?.pages ?? [];

// The Database menu item's index: the section's reference pages, each in a
// sentence; none yet.
export function DatabaseIndex() {
  const { lang } = useParams<{ lang: string }>();
  return (
    <>
      <ArchiveBar />
      <Container component="main" sx={{ py: 6, minHeight: "70vh" }}>
        <PageTrail
          lang={lang}
          steps={[
            { name: <FormattedMessage id="archive.home" />, href: "/" },
            { name: <FormattedMessage id="archive.database" /> },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          <FormattedMessage id="pages.database.title" />
        </Typography>
        {ENTRIES.flatMap((page, i) => [
          page.group && page.group !== ENTRIES[i - 1]?.group ? (
            <Typography
              key={`group-${page.group}`}
              variant="h5"
              component="h2"
              sx={{ mt: 4 }}
              gutterBottom
            >
              <FormattedMessage id={`archive.group.${page.group}`} />
            </Typography>
          ) : null,
          <Typography key={page.href} gutterBottom>
            <FormattedMessage
              id={page.line}
              values={{
                b: (text) => <b>{text}</b>,
                link: (text) => <Link href={page.href}>{text}</Link>,
              }}
            />
          </Typography>,
        ])}
      </Container>
      <ArchiveFooter />
    </>
  );
}
