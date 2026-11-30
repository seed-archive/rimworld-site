import { pageRoute } from "@/components/guides/sectionRoutes";

// A quest or a place (`lib/menu.ts`), its text in
// `content/<lang>/quests/<group>/<slug>.md`.
const route = pageRoute("/quests");

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
