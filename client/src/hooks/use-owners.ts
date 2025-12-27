import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertOwner } from "@shared/routes";

// GET /api/admin/owners
export function useOwners() {
  return useQuery({
    queryKey: [api.admin.listOwners.path],
    queryFn: async () => {
      const res = await fetch(api.admin.listOwners.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch owners");
      return api.admin.listOwners.responses[200].parse(await res.json());
    },
  });
}

// POST /api/admin/owners
export function useCreateOwner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertOwner) => {
      const validated = api.admin.createOwner.input.parse(data);
      const res = await fetch(api.admin.createOwner.path, {
        method: api.admin.createOwner.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create owner");
      return api.admin.createOwner.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.listOwners.path] });
    },
  });
}

// PUT /api/admin/owners/:id
export function useUpdateOwner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertOwner>) => {
      const validated = api.admin.updateOwner.input.parse(updates);
      const url = buildUrl(api.admin.updateOwner.path, { id });
      const res = await fetch(url, {
        method: api.admin.updateOwner.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update owner");
      return api.admin.updateOwner.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.listOwners.path] });
    },
  });
}

// DELETE /api/admin/owners/:id
export function useDeleteOwner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.admin.deleteOwner.path, { id });
      const res = await fetch(url, { 
        method: api.admin.deleteOwner.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to delete owner");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.listOwners.path] });
    },
  });
}
