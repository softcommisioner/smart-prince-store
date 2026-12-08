import {
  DEFAULT_STORE_BANK_ACCOUNTS,
  DEFAULT_STORE_PAYMENT_DETAILS,
  INITIAL_PRODUCTS,
  STORE_BUSINESS_NAME,
  STORE_BUSINESS_TAGLINE,
  STORE_INFO,
  STORE_PAYMENT_EMAIL,
  STORE_PAYMENT_PHONE,
} from "../../src/data/catalog.js";
import { hashPassword } from "./auth.js";
import { COLLECTIONS, getCollection, getDb } from "./connection.js";

export const PRIMARY_STORE_ID = "BIZ-001";
export const SUPER_ADMIN_EMAIL = "iceprinceempire@gmail.com";
export const SUPER_ADMIN_PASSWORD = "0011";

export const SEED_CATEGORIES = [
  "Phones & Tablets",
  "Laptops & Computers",
  "Electronics",
  "Accessories",
  "Cameras",
  "Camera Parts",
  "Security Cameras",
  "Photography Accessories",
] as const;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Idempotent seed. Safe to call on every boot: documents are upserted by their
 * stable identifiers and sample products are only inserted when the products
 * collection is empty.
 */
export async function seedDatabase(): Promise<void> {
  const db = await getDb();
  const now = new Date();

  const stores = db.collection(COLLECTIONS.stores);
  await stores.updateOne(
    { id: PRIMARY_STORE_ID },
    {
      $set: {
        id: PRIMARY_STORE_ID,
        code: PRIMARY_STORE_ID,
        name: STORE_INFO.name,
        phone: STORE_INFO.phone,
        whatsappUrl: STORE_INFO.whatsappUrl,
        email: STORE_INFO.email,
        address: STORE_INFO.address,
        businessName: STORE_BUSINESS_NAME,
        businessTagline: STORE_BUSINESS_TAGLINE,
        paymentPhone: STORE_PAYMENT_PHONE,
        paymentEmail: STORE_PAYMENT_EMAIL,
        bankAccounts: DEFAULT_STORE_BANK_ACCOUNTS,
        paymentDetails: DEFAULT_STORE_PAYMENT_DETAILS,
        currency: "FRW",
        country: "Rwanda",
        updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );

  const users = db.collection(COLLECTIONS.users);
  const admin = await users.findOne({ email: SUPER_ADMIN_EMAIL });
  if (!admin) {
    await users.updateOne(
      { email: SUPER_ADMIN_EMAIL },
      {
        $setOnInsert: {
          id: `user-${Date.now()}`,
          name: "Super Admin",
          email: SUPER_ADMIN_EMAIL,
          role: "super_admin",
          storeId: PRIMARY_STORE_ID,
          passwordHash: hashPassword(SUPER_ADMIN_PASSWORD),
          createdAt: now,
        },
      },
      { upsert: true },
    );
  }

  const categories = db.collection(COLLECTIONS.categories);
  await Promise.all(
    SEED_CATEGORIES.map((name, index) =>
      categories.updateOne(
        { name },
        {
          $set: { name, slug: slugify(name), updatedAt: now },
          $setOnInsert: {
            id: `cat-${slugify(name)}`,
            order: index,
            createdAt: now,
          },
        },
        { upsert: true },
      ),
    ),
  );

  const products = db.collection(COLLECTIONS.products);
  const productCount = await products.countDocuments();
  if (productCount === 0) {
    const docs = INITIAL_PRODUCTS.map((product) => ({
      ...product,
      specs: { ...product.specs },
      createdAt: now,
      updatedAt: now,
    }));
    if (docs.length > 0) {
      await products.insertMany(docs);
    }
    console.log(`[Seed] Inserted ${docs.length} sample PRINCE ONLINE STORE products.`);
  }

  const rentals = db.collection(COLLECTIONS.rentals);
  const rentalCount = await rentals.countDocuments();
  if (rentalCount === 0) {
    await rentals.insertOne({
      id: "RNT-1001",
      createdAt: now.toISOString(),
      productId: "sp-cam-sony-a7iv",
      productName: "Sony Alpha A7 IV Mirrorless + 50mm f/1.4 Kit",
      customerName: "Sample Customer",
      phone: "+250788000000",
      email: "sample@example.com",
      startDate: new Date(now.getTime() + 86400000).toISOString().slice(0, 10),
      endDate: new Date(now.getTime() + 3 * 86400000).toISOString().slice(0, 10),
      durationDays: 3,
      dailyRateFrw: 85000,
      totalFrw: 255000,
      depositFrw: 200000,
      notes: "Sample rental request for testing.",
      status: "Pending",
      updatedAt: now,
    });
    console.log("[Seed] Inserted sample rental request.");
  }

  console.log(
    `[Seed] PRINCE ONLINE STORE ready (store ${PRIMARY_STORE_ID}, super admin ${SUPER_ADMIN_EMAIL}, ${SEED_CATEGORIES.length} categories).`,
  );
}

/** Restore the default product catalog (used by the admin "Restore" action). */
export async function resetProductCatalog(): Promise<void> {
  const products = await getCollection(COLLECTIONS.products);
  const now = new Date();
  await products.deleteMany({});
  const docs = INITIAL_PRODUCTS.map((product) => ({
    ...product,
    specs: { ...product.specs },
    createdAt: now,
    updatedAt: now,
  }));
  if (docs.length > 0) {
    await products.insertMany(docs);
  }
}
