"use client";

import Container from "@mui/material/Container";
import { useParams } from "next/navigation";
import { useIntl } from "react-intl";
import { SectionIndex } from "@seed-archive/ui/menu";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { useMenu } from "@/components/archive/useMenu";

// The index page of a menu item or a group (`href` without the language):
// the header, the shared index of the entries under it, the footer.
export function IndexPage({ href }: { href: string }) {
  const { lang } = useParams<{ lang: string }>();
  const intl = useIntl();
  return (
    <>
      <ArchiveBar />
      <Container component="main" sx={{ py: 6, minHeight: "70vh" }}>
        <SectionIndex
          menu={useMenu(lang)}
          href={`/${lang}${href}`}
          home={{
            name: intl.formatMessage({ id: "archive.home" }),
            href: `/${lang}`,
          }}
        />
      </Container>
      <ArchiveFooter />
    </>
  );
}
