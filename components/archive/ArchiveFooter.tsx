"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import { useParams } from "next/navigation";
import { FormattedMessage } from "react-intl";

import LocaleLink from "@/components/LocaleLink";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";

// The game's footer (D12): its own sections, and the archive's legal pages,
// which live in the portal at the domain's root (plain links), in the page's
// language (D20).
export function ArchiveFooter() {
  const params = useParams<{ lang?: string }>();
  const lang = isLocale(params.lang) ? params.lang : DEFAULT_LOCALE;
  return (
    <Box
      component="footer"
      sx={{ borderTop: 1, borderColor: "divider", py: 3 }}
    >
      <Container>
        <Stack direction="row" spacing={3}>
          <Link component={LocaleLink} href="/database" color="inherit">
            <FormattedMessage id="archive.database" />
          </Link>
          <Link component={LocaleLink} href="/tools/globe" color="inherit">
            <FormattedMessage id="archive.globe" />
          </Link>
          <Link href={`/${lang}/privacy`} color="inherit">
            <FormattedMessage id="archive.privacy" />
          </Link>
          <Link href={`/${lang}/terms`} color="inherit">
            <FormattedMessage id="archive.terms" />
          </Link>
          <Link href={`/${lang}/release-notes`} color="inherit">
            <FormattedMessage id="archive.releaseNotes" />
          </Link>
          <Link href={`/${lang}/support`} color="inherit">
            <FormattedMessage id="archive.support" />
          </Link>
        </Stack>
      </Container>
    </Box>
  );
}
