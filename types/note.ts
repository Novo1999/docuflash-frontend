export type NoteRecord = {
  id: string
  title: string | null
  content: string
  richContent?: string | null
  ownerId: string
  createdAt: string
  updatedAt: string
}
