import { sectionLayout } from "@/components/providers/sectionLayout";
import { ClientScope } from "@/lib/i18n/server";

// The guides: their diagrams are client components reading
// `archive.guideDiagram.*`.
export default sectionLayout(ClientScope.GUIDES);
