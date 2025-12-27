import { pgTable, text, serial, doublePrecision, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

// Owners table (The "Users" who own land)
export const owners = pgTable("owners", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  contact: text("contact"), // Phone or email
});

// Lands table
export const lands = pgTable("lands", {
  id: serial("id").primaryKey(),
  surveyNumber: text("survey_number").notNull(),
  village: text("village").notNull(),
  district: text("district").notNull(),
  area: text("area").notNull(), // e.g., "5 acres" or number
  centerLat: doublePrecision("center_lat").notNull(),
  centerLng: doublePrecision("center_lng").notNull(),
  // Store boundary as array of {lat: number, lng: number}
  boundary: jsonb("boundary").$type<{lat: number, lng: number}[]>().notNull(),
  // Store owners as array of {ownerId: number, share: number}
  landOwners: jsonb("land_owners").$type<{ownerId: number, share: number}[]>().notNull(),
});

// Admin table for simple auth
export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  username: text("username").unique().notNull(),
  password: text("password").notNull(),
});

// === SCHEMAS ===

export const insertOwnerSchema = createInsertSchema(owners).omit({ id: true });
export const insertLandSchema = createInsertSchema(lands).omit({ id: true });
export const insertAdminSchema = createInsertSchema(admins).omit({ id: true });

// === EXPLICIT TYPES ===

export type Owner = typeof owners.$inferSelect;
export type InsertOwner = z.infer<typeof insertOwnerSchema>;

export type Land = typeof lands.$inferSelect;
export type InsertLand = z.infer<typeof insertLandSchema>;

export type Admin = typeof admins.$inferSelect;
export type LoginRequest = z.infer<typeof insertAdminSchema>;

// API Request/Response Types
export type CreateLandRequest = InsertLand;
export type UpdateLandRequest = Partial<InsertLand>;
export type CreateOwnerRequest = InsertOwner;
export type UpdateOwnerRequest = Partial<InsertOwner>;

export type LandWithDetails = Land; // In future could join with owner names if needed

export interface OverlapCheckRequest {
  boundary: {lat: number, lng: number}[];
  excludeLandId?: number;
}
