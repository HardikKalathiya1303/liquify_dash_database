import { useQuery, useMutation } from "@tanstack/react-query";
import { User } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useUsers() {
  const { toast } = useToast();
  
  // Fetch all users - Admin only
  const { data: users, isLoading, error } = useQuery<User[], Error>({
    queryKey: ["/api/users"],
    refetchOnWindowFocus: false,
    onError: (error) => {
      // Don't show a toast for 403 errors - expected for non-admin users
      if (error.message.includes("403")) return;
      
      toast({
        title: "Error fetching users",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Get user by ID
  const getUserById = (id?: number) => {
    if (!id || !users) return undefined;
    return users.find(user => user.id === id);
  };

  // Update user
  const updateUser = useMutation({
    mutationFn: async ({ id, userData }: { id: number; userData: Partial<User> }) => {
      const res = await apiRequest("PATCH", `/api/users/${id}`, userData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "User updated",
        description: "The user information has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update user",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    users,
    isLoading,
    error,
    getUserById,
    updateUser,
  };
}
