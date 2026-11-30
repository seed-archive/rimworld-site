import { pageRoute } from "@/components/guides/sectionRoutes";

// A guide (`lib/menu.ts`), its text in `content/<lang>/guides/<group>/<slug>.md`.
const route = pageRoute("/guides");

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
