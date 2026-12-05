"use client";

import { useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import { type OldRecipeIndex, oldRecipeHref } from "@/lib/rimworld/recipe-book";

// An old address of the single recipe page, `/tools/recipes?station=<def>`
// or `?want=thing:<def>`, opens the page, station and item it named
// (`oldRecipeHref`); the group's index stays when it names neither. The
// query is read in the browser, so the group's page stays static; the page
// passes the stations and products it needs (`oldRecipeIndex`).
export function OldRecipeAddress(props: { index: OldRecipeIndex }) {
  const { lang } = useParams<{ lang: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const href = oldRecipeHref(
    props.index,
    params.get("station"),
    params.get("want"),
  );

  useEffect(() => {
    if (href) {
      router.replace(`/${lang}${href}`);
    }
  }, [href, lang, router]);

  return null;
}
