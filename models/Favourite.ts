/**
 * models/Favourite.ts
 * Stores companies a user has starred / favourited.
 */

import mongoose, { Schema, Document, Model } from "mongoose";

export interface IFavourite extends Document {
  userId: string;
  companyName: string;
  tickerSymbol: string | null;
  lastPrice: number | null;
  lastChecked: Date | null;
  addedAt: Date;
}

const FavouriteSchema = new Schema<IFavourite>(
  {
    userId:       { type: String, required: true, index: true },
    companyName:  { type: String, required: true },
    tickerSymbol: { type: String, default: null },
    lastPrice:    { type: Number, default: null },
    lastChecked:  { type: Date, default: null },
    addedAt:      { type: Date, default: Date.now },
  },
  { timestamps: false }
);

// Unique per user+company
FavouriteSchema.index({ userId: 1, companyName: 1 }, { unique: true });

const Favourite: Model<IFavourite> =
  mongoose.models.Favourite ??
  mongoose.model<IFavourite>("Favourite", FavouriteSchema);

export default Favourite;
