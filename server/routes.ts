import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // === Public User Routes ===
  app.get(api.lands.listByOwner.path, async (req, res) => {
    const ownerId = parseInt(req.params.ownerId);
    if (isNaN(ownerId)) {
      return res.status(400).json({ message: "Invalid Owner ID" });
    }
    const lands = await storage.getLandsByOwner(ownerId);
    res.json(lands);
  });

  // === Admin Routes ===
  
  // Login (Simple)
  app.post(api.admin.login.path, async (req, res) => {
    const { username, password } = req.body;
    const admin = await storage.getAdminByUsername(username);
    
    if (!admin || admin.password !== password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    // In a real app, use JWT or session. For now, just return success.
    // The frontend can store a flag in localStorage.
    res.json({ message: "Login successful", token: "mock-admin-token" });
  });

  // Lands
  app.get(api.admin.listLands.path, async (req, res) => {
    // Simple auth check could be added here
    const lands = await storage.getLands();
    res.json(lands);
  });

  app.post(api.admin.createLand.path, async (req, res) => {
    try {
      const input = api.admin.createLand.input.parse(req.body);
      
      // Overlap check
      const hasOverlap = await storage.checkLandOverlap(input.boundary);
      if (hasOverlap) {
        return res.status(409).json({ message: "Land boundary overlaps with existing land" });
      }

      const land = await storage.createLand(input);
      res.status(201).json(land);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.admin.updateLand.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.admin.updateLand.input.parse(req.body);
      
      if (input.boundary) {
         const hasOverlap = await storage.checkLandOverlap(input.boundary, id);
         if (hasOverlap) {
           return res.status(409).json({ message: "Land boundary overlaps with existing land" });
         }
      }

      const land = await storage.updateLand(id, input);
      res.json(land);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error" });
      }
      res.status(404).json({ message: "Land not found" });
    }
  });

  app.delete(api.admin.deleteLand.path, async (req, res) => {
    await storage.deleteLand(parseInt(req.params.id));
    res.status(204).send();
  });

  // Owners
  app.get(api.admin.listOwners.path, async (req, res) => {
    const owners = await storage.getOwners();
    res.json(owners);
  });

  app.post(api.admin.createOwner.path, async (req, res) => {
    try {
      const input = api.admin.createOwner.input.parse(req.body);
      const owner = await storage.createOwner(input);
      res.status(201).json(owner);
    } catch (err) {
       return res.status(400).json({ message: "Invalid input" });
    }
  });

  app.put(api.admin.updateOwner.path, async (req, res) => {
     try {
      const id = parseInt(req.params.id);
      const input = api.admin.updateOwner.input.parse(req.body);
      const owner = await storage.updateOwner(id, input);
      res.json(owner);
    } catch (err) {
      res.status(404).json({ message: "Owner not found" });
    }
  });

  app.delete(api.admin.deleteOwner.path, async (req, res) => {
    await storage.deleteOwner(parseInt(req.params.id));
    res.status(204).send();
  });

  // Seeding
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingAdmin = await storage.getAdminByUsername("admin");
  if (!existingAdmin) {
    await storage.createAdmin({ username: "admin", password: "admin" });
    console.log("Seeded admin user");
  }

  const owners = await storage.getOwners();
  if (owners.length === 0) {
    const owner1 = await storage.createOwner({ name: "John Doe", contact: "1234567890" });
    const owner2 = await storage.createOwner({ name: "Jane Smith", contact: "0987654321" });
    
    // Create a sample land
    await storage.createLand({
      surveyNumber: "101/A",
      village: "Green Valley",
      district: "Highland",
      area: "2.5 Acres",
      centerLat: 51.505,
      centerLng: -0.09,
      boundary: [
        { lat: 51.505, lng: -0.09 },
        { lat: 51.51, lng: -0.1 },
        { lat: 51.51, lng: -0.12 },
      ],
      landOwners: [{ ownerId: owner1.id, share: 60 }, { ownerId: owner2.id, share: 40 }]
    });
    console.log("Seeded sample data");
  }
}
