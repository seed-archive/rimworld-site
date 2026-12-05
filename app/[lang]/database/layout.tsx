import { sectionLayout } from "@/components/providers/sectionLayout";
import { ClientScope } from "@/lib/i18n/server";

// The Database's pages: their client components read `pages.database.*`.
export default sectionLayout(ClientScope.DATABASE);
