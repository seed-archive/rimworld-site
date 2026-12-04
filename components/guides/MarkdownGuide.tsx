import { Fragment } from "react";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { PageTrail } from "@seed-archive/ui/page-trail";
import { SlotTile } from "@seed-archive/ui/slot-tile";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { GuideChart } from "@/components/guides/GuideChart";
import { GuideDiagram } from "@/components/guides/GuideDiagram";
import { GuideThings } from "@/components/guides/GuideThings";
import type { Guide } from "@/lib/content";
import { serverFormat } from "@/lib/i18n/server";
import { splitAtWidgets } from "@/lib/rimworld/guide-charts";
import { HEAD_ICONS, ICON_SHEETS, spriteOf } from "@/lib/rimworld/guide-things";
import { BASE_PATH } from "@/lib/site";

// A guide written in Markdown (`lib/content.ts`): the header, Home › its
// section › its group › the page, its h1 and its body, styled as the other
// sites' guides: h2 as section headings, links in the theme's colour, tables
// framed. Each `<!-- widget:KEY -->` in the text is replaced by its chart, its
// row of things or its diagram; `href`, the page's address, picks its head
// icon, if any.
export function MarkdownGuide(props: {
  guide: Guide;
  crumb: string;
  lang: string;
  href: string;
  section: { id: string; href: string };
  group: { id: string; href: string };
}) {
  const { lang, section, group } = props;
  const icon = HEAD_ICONS[props.href];
  const { texts, keys } = splitAtWidgets(props.guide.html);
  return (
    <>
      <ArchiveBar />
      <Container
        component="main"
        maxWidth="md"
        sx={{ py: 6, minHeight: "70vh" }}
      >
        <PageTrail
          lang={lang}
          steps={[
            { name: serverFormat(lang, "archive.home"), href: "/" },
            { name: serverFormat(lang, section.id), href: section.href },
            { name: serverFormat(lang, group.id), href: group.href },
            { name: serverFormat(lang, props.crumb) },
          ]}
        />
        <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 1 }}>
          {icon ? (
            <SlotTile
              tile={ICON_SHEETS[icon.sheet].tiles[icon.def]}
              sprite={spriteOf(icon.sheet)}
              basePath={BASE_PATH}
            />
          ) : null}
          <Typography variant="h3" component="h1">
            {props.guide.title}
          </Typography>
        </Stack>
        <Box
          sx={{
            typography: "body1",
            "& h2": { typography: "h5", mt: 5, mb: 1 },
            "& h3": { typography: "h6", mt: 3, mb: 1 },
            "& p, & ul, & ol": { mb: 2, mt: 0 },
            "& li": { mb: 0.5 },
            "& a": { color: "primary.main" },
            "& table": { borderCollapse: "collapse", width: "100%", mb: 2 },
            "& th, & td": {
              borderBottom: 1,
              borderColor: "divider",
              textAlign: "left",
              py: 0.75,
              pr: 2,
              verticalAlign: "top",
            },
          }}
        >
          {texts.map((html, at) => (
            <Fragment key={at}>
              <div dangerouslySetInnerHTML={{ __html: html }} />
              {at < keys.length ? (
                <Box sx={{ mb: 3 }}>
                  <GuideChart name={keys[at]} lang={lang} />
                  <GuideThings name={keys[at]} lang={lang} />
                  <GuideDiagram name={keys[at]} />
                </Box>
              ) : null}
            </Fragment>
          ))}
        </Box>
      </Container>
      <ArchiveFooter />
    </>
  );
}
