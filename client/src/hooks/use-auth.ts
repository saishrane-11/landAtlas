import { useMutation } from "@tanstack/react-query";
import { api, type LoginRequest } from "@shared/routes";
import { useLocation } from "wouter";

export function useAdminLogin() {
  const [, setLocation] = useLocation();
  
  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const validated = api.admin.login.input.parse(credentials);
      const res = await fetch(api.admin.login.path, {
        method: api.admin.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid username or password");
        throw new Error("Login failed");
      }
      return api.admin.login.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      setLocation("/admin/dashboard");
    },
  });
}
