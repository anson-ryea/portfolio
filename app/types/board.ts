export type BoardCardKind = "photo" | "code" | "quote" | "note";

export interface BoardItemBase {
  id: string;
  locale: "en" | "sv";
  persona?: "anson" | "audrye";
  order: number;
  x: number;
  y: number;
  w: number;
  z?: number;
}

export interface BoardPhotoItem extends BoardItemBase {
  kind: "photo";
  pathToImage?: string;
  caption?: string;
  alt?: string;
  aspect?: "portrait" | "landscape" | "square";
}

export interface BoardCodeItem extends BoardItemBase {
  kind: "code";
  eyebrow?: string;
  body?: string;
}

export interface BoardQuoteItem extends BoardItemBase {
  kind: "quote";
  body?: string;
}

export interface BoardNoteItem extends BoardItemBase {
  kind: "note";
  eyebrow?: string;
  title?: string;
  body?: string;
  tag?: string;
}

export type BoardItem = BoardPhotoItem | BoardCodeItem | BoardQuoteItem | BoardNoteItem;

export function formatBoardIndex(order: number): string {
  return String(order).padStart(2, "0");
}

export function getBoardItemLabel(item: BoardItem): string {
  switch (item.kind) {
    case "photo":
      return item.caption || item.alt || "Photo artifact";
    case "code":
      return item.eyebrow || "Code snippet";
    case "quote":
      return item.body || "Quote memo";
    case "note":
      return item.title || item.eyebrow || "Field note";
    default:
      return "Board artifact";
  }
}
