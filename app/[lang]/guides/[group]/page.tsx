import { groupRoute } from "@/components/guides/sectionRoutes";

// A group of the guides (`lib/menu.ts`): the index of its pages.
const route = groupRoute("/guides");

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
