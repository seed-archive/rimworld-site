import { sectionLayout } from "@/components/providers/sectionLayout";
import { ClientScope } from "@/lib/i18n/server";

// The tools: the globe, the map, the calculators and the recipes, whose
// screens are client components reading their own namespaces.
export default sectionLayout(ClientScope.TOOLS);
