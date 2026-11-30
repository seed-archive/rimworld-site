import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { PageTrail } from "@seed-archive/ui/page-trail";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import type { Guide } from "@/lib/content";
import { serverFormat } from "@/lib/i18n/server";

// A guide written in Markdown (`lib/content.ts`): the header, Home › its
// section › its group › the page, its h1 and its body, styled as the other
// sites' guides: h2 as section headings, links in the theme's colour, tables
// framed.
export function MarkdownGuide(props: {
  guide: Guide;
  crumb: string;
  lang: string;
  section: { id: string; href: string };
  group: { id: string; href: string };
}) {
  const { lang, section, group } = props;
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
        <Typography variant="h3" component="h1" gutterBottom>
          {props.guide.title}
        </Typography>
        <Box
          dangerouslySetInnerHTML={{ __html: props.guide.html }}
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
        />
      </Container>
      <ArchiveFooter />
    </>
  );
}
