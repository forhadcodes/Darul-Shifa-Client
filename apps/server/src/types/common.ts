// Shared shape for every domain collection. MongoDB stores ObjectId in `_id`.
export interface Timestamps {
  createdAt: Date;
  updatedAt: Date;
}

export interface Identifiable {
  _id?: import('mongodb').ObjectId;
}
