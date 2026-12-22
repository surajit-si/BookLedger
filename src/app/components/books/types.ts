export type BookItem = {
  id: number;
  title: string;
  //? name strings are no longer sent/returned — only ids
  author?: string;
  authorId?: number;
  publisherId?: number;
  categoryId?: number;
  publisher?: string;
  category?: string;
  quantity: number;
  isbn?: string;
  language?: string;
  publicationYear?: string;
};
