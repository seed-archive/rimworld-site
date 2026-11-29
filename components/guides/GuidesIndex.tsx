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

// A menu item's index of Markdown pages (Guides, Quests): every page of the
// section, each in a sentence.
export function GuidesIndex({ href = "/guides" }: { href?: string }) {
  const { lang } = useParams<{ lang: string }>();
  const item = MENU.find((m) => m.href === href);
  return (
    <>
      <ArchiveBar />
      <Container component="main" sx={{ py: 6, minHeight: "70vh" }}>
        <PageTrail
          lang={lang}
          steps={[
            { name: <FormattedMessage id="archive.home" />, href: "/" },
            { name: <FormattedMessage id={item?.id ?? "archive.guides"} /> },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          <FormattedMessage id={`pages${href.replace("/", ".")}.title`} />
        </Typography>
        {item?.pages.map((page) => (
          <Typography key={page.href} gutterBottom>
            <FormattedMessage
              id={page.line}
              values={{
                b: (text) => <b>{text}</b>,
                link: (text) => <Link href={page.href}>{text}</Link>,
              }}
            />
          </Typography>
        ))}
      </Container>
      <ArchiveFooter />
    </>
  );
}
