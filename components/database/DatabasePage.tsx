"use client";

import type { ReactNode } from "react";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { useParams } from "next/navigation";
import { FormattedMessage } from "react-intl";
import { PageTrail } from "@seed-archive/ui/page-trail";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { GroupTable } from "@/components/database/Craft";
import type { RecipeData } from "@/lib/rimworld/craft";

// A database page's frame: the bar, the trail Home › Database › the page, its
// title and lead (`pages.database.<page>.title`, `.lead`), and the footer.
export function DatabasePage(props: {
  page: string;
  crumb: string;
  children: ReactNode;
}) {
  const { lang } = useParams<{ lang: string }>();
  return (
    <>
      <ArchiveBar />
      <Container component="main" sx={{ py: 6, minHeight: "70vh" }}>
        <PageTrail
          lang={lang}
          steps={[
            { name: <FormattedMessage id="archive.home" />, href: "/" },
            {
              name: <FormattedMessage id="archive.database" />,
              href: "/database",
            },
            { name: <FormattedMessage id={props.crumb} /> },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          <FormattedMessage id={`pages.database.${props.page}.title`} />
        </Typography>
        <Typography gutterBottom>
          <FormattedMessage id={`pages.database.${props.page}.lead`} />
        </Typography>
        {props.children}
      </Container>
      <ArchiveFooter />
    </>
  );
}

// A crafting group's page: its recipes by DLC.
export function GroupPage({
  group,
  book,
}: {
  group: string;
  book: RecipeData;
}) {
  return (
    <DatabasePage page={group} crumb={`archive.db.${group}`}>
      <GroupTable book={book} />
    </DatabasePage>
  );
}
