import type { StructureResolver } from "sanity/structure";
import { CaseIcon } from "@sanity/icons/Case";
import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { ImagesIcon } from "@sanity/icons/Images";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { SortIcon } from "@sanity/icons/Sort";
import { SplitVerticalIcon } from "@sanity/icons/SplitVertical";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import { SINGLETONS } from "./schemaTypes";

/**
 * Studio sidebar (spec 0001 task 5, spec 0002): the two singletons first, then two photo lists.
 * "Gallery order" holds only photos shown on the Projects or Design gallery, so every drag there
 * changes a page. "All photos" holds every photo, including those used only on the Interiors page
 * or a project. The interiors order is dragged on the Interiors page itself.
 */
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Site settings")
        .icon(CogIcon)
        .child(S.document().singleton(SINGLETONS.siteSettings).title("Site settings")),
      S.listItem()
        .title("Interiors page")
        .icon(HomeIcon)
        .child(S.document().singleton(SINGLETONS.interiorsPage).title("Interiors page")),
      S.divider(),
      orderableDocumentListDeskItem({
        type: "photo",
        id: "gallery-order",
        title: "Gallery order (Projects and Design)",
        icon: SortIcon,
        filter: "count(showOn) > 0",
        S,
        context,
      }),
      S.listItem()
        .id("all-photos")
        .title("All photos")
        .icon(ImagesIcon)
        .child(S.documentTypeList("photo").title("All photos").defaultOrdering([{ field: "legacyId", direction: "asc" }])),
      S.divider(),
      orderableDocumentListDeskItem({
        type: "project",
        id: "flagship-projects",
        title: "Flagship projects",
        icon: CaseIcon,
        S,
        context,
      }),
      orderableDocumentListDeskItem({
        type: "showcaseCard",
        id: "showcase-cards",
        title: "Showcase cards (Home)",
        icon: ProjectsIcon,
        S,
        context,
      }),
      orderableDocumentListDeskItem({
        type: "designRealityPair",
        id: "design-reality-pairs",
        title: "Design vs Reality",
        icon: SplitVerticalIcon,
        S,
        context,
      }),
    ]);
