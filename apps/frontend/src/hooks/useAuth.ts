import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../services/authApi";

export const useAuth = () => {
  const queryClient = useQueryClient();

  //  Get current user
  const { data, isLoading } = useQuery({
    queryKey: ["authUser"],
    queryFn: authApi.me,
    retry: false,
  });

  //  Extract actual user object
  const user = data?.data?.user ?? null;

  //  Login mutation
  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      queryClient.setQueryData(["authUser"], data);
    },
  });

  //  Signup mutation
  const signupMutation = useMutation({
    mutationFn: authApi.signup,
    onSuccess: (data) => {
      queryClient.setQueryData(["authUser"], data);
    },
  });

  //  Logout mutation
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.setQueryData(["authUser"], null);
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,

    login: loginMutation.mutate,
    signup: signupMutation.mutate,
    logout: logoutMutation.mutate,

    loginLoading: loginMutation.isPending,
    signupLoading: signupMutation.isPending,
    logoutLoading: logoutMutation.isPending,
  };
};