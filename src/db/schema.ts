import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean, jsonb } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const cafeProfiles = pgTable('cafe_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  profileData: jsonb('profile_data').notNull(), // Store CafeProfile
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  cafeId: integer('cafe_id').references(() => cafeProfiles.id).notNull(),
  orderData: jsonb('order_data').notNull(), // Store Order
  createdAt: timestamp('created_at').defaultNow(),
});
