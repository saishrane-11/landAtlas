import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type Land, type InsertLand } from "@shared/routes";

// GET /api/owners/:ownerId/lands
export function useOwnerLands(ownerId: number | undefined) {
  return useQuery({
    queryKey: [api.lands.listByOwner.path, ownerId],
    queryFn: async () => {
      if (!ownerId) return [];
      const url = buildUrl(api.lands.listByOwner.path, { ownerId });
      const res = await fetch(url);
      if (res.status === 404) return []; // No lands found is fine
      if (!res.ok) throw new Error("Failed to fetch lands");
      return api.lands.listByOwner.responses[200].parse(await res.json());
    },
    enabled: !!ownerId,
  });
}

// ADMIN HOOKS

// GET /api/admin/lands
export function useAdminLands() {
  return useQuery({
    queryKey: [api.admin.listLands.path],
    queryFn: async () => {
      const res = await fetch(api.admin.listLands.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch all lands");
      return api.admin.listLands.responses[200].parse(await res.json());
    },
  });
}

// POST /api/admin/lands
export function useCreateLand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertLand) => {
      const validated = api.admin.createLand.input.parse(data);
      const res = await fetch(api.admin.createLand.path, {
        method: api.admin.createLand.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 409) {
          throw new Error("Land boundary overlaps with an existing record");
        }
        if (res.status === 400) {
          const error = api.admin.createLand.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create land");
      }
      return api.admin.createLand.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.listLands.path] });
    },
  });
}

// PUT /api/admin/lands/:id
export function useUpdateLand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertLand>) => {
      const validated = api.admin.updateLand.input.parse(updates);
      const url = buildUrl(api.admin.updateLand.path, { id });
      const res = await fetch(url, {
        method: api.admin.updateLand.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 409) {
          throw new Error("Updated boundary overlaps with an existing record");
        }
        if (res.status === 404) throw new Error("Land not found");
        throw new Error("Failed to update land");
      }
      return api.admin.updateLand.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.listLands.path] });
    },
  });
}

// DELETE /api/admin/lands/:id
export function useDeleteLand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.admin.deleteLand.path, { id });
      const res = await fetch(url, { 
        method: api.admin.deleteLand.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to delete land");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.listLands.path] });
    },
  });
}
