export const WORK_CATEGORIES = [
  'Carpentry',
  'Electrical',
  'Gardening',
  'Painting',
  'Plumbing',
  'Other'
] as const;

export type WorkCategory = (typeof WORK_CATEGORIES)[number];

export interface Work {
  id: string;
  ownerId: string;
  description: string;
  category: WorkCategory;
  createdAt: Date;
  published: boolean;
}

export interface WorkResponse {
  id: string;
  workId: string;
  artisanId: string;
  message: string;
  contactInfo: string;
  createdAt: Date;
}

export interface WorkWithResponses extends Work {
  responses: WorkResponse[];
}