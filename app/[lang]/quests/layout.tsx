import { sectionLayout } from "@/components/providers/sectionLayout";
import { ClientScope } from "@/lib/i18n/server";

// The quests: their diagrams are the guides' (`archive.guideDiagram.*`).
export default sectionLayout(ClientScope.GUIDES);
