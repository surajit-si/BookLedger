export type BookItem = {
  id: number;
  title: string;
  author: string;
  authorId?: number;
  publisher?: string;
  category?: string;
  quantity: number;
  isbn?: string;
  language?: string;
  publicationYear?: string;
};
