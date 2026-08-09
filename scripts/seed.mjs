import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

dotenv.config({ path: ".env.local" });

const dataDir = path.join(process.cwd(), "data");

// JSON file -> MongoDB collection (matches the Mongoose model collections)
const sources = {
  universities: "universities.json",
  cities: "cities.json",
  textlabels: "text.json",
  logos: "logos.json",
  icons: "icons.json",
};

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "Uniconnect";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Uniconnect";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Create .env.local (see .env.example).");
  process.exit(1);
}

await mongoose.connect(uri);
console.log("Connected to MongoDB");
const db = mongoose.connection.db;

for (const [collection, file] of Object.entries(sources)) {
  const raw = JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
  const docs = raw.filter((d) => d && typeof d.lat === "number" && typeof d.lon === "number");
  await db.collection(collection).deleteMany({});
  await db.collection(collection).insertMany(docs);
  console.log(`  ${collection}: seeded ${docs.length} documents (from ${file})`);
}

const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
await db
  .collection("users")
  .updateOne(
    { username: ADMIN_USERNAME },
    { $set: { username: ADMIN_USERNAME, passwordHash } },
    { upsert: true }
  );
console.log(`  users: admin "${ADMIN_USERNAME}" ready`);

await mongoose.disconnect();
console.log("Done.");
