import { groupRoute } from "@/components/guides/sectionRoutes";

// A group of the quests (`lib/menu.ts`): the index of its pages.
const route = groupRoute("/quests");

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
