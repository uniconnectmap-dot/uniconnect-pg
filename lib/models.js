import mongoose from "mongoose";

const { Schema } = mongoose;

// Reuse compiled models across hot reloads in dev
const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);

const pointFields = {
  lat: { type: Number, required: true },
  lon: { type: Number, required: true },
};

const universitySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    about: { type: String, default: "" },
    courses: { type: String, default: "" },
    colour: { type: String, default: "red" },
    fee: { type: String, default: "" },
    applicationfee: { type: String, default: "" },
    link: { type: String, default: "" },
    ...pointFields,
  },
  { timestamps: true }
);

const citySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    ...pointFields,
  },
  { timestamps: true }
);

// Free-floating captions on the map (e.g. state nicknames)
const textLabelSchema = new Schema(
  {
    name: { type: String, required: true },
    ...pointFields,
  },
  { timestamps: true }
);

const logoSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    logo: { type: String, required: true },
    ...pointFields,
  },
  { timestamps: true }
);

const iconSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    logo: { type: String, required: true },
    ...pointFields,
  },
  { timestamps: true }
);

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export const University = model("University", universitySchema);
export const City = model("City", citySchema);
export const TextLabel = model("TextLabel", textLabelSchema);
export const Logo = model("Logo", logoSchema);
export const Icon = model("Icon", iconSchema);
export const User = model("User", userSchema);

// Map of URL segment -> model, shared by API routes and the seeder
export const collections = {
  universities: University,
  cities: City,
  texts: TextLabel,
  logos: Logo,
  icons: Icon,
};
