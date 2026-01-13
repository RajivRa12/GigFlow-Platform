import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

export function useDeleteAccount() {
  const { logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async () => {
      // Call the database function to delete all user data
      const { error: rpcError } = await supabase.rpc('delete_user_account');
      
      if (rpcError) throw rpcError;

      // Sign out the user
      await logout();
    },
    onSuccess: () => {
      toast({
        title: 'Account deleted',
        description: 'Your account and all associated data have been permanently deleted.',
      });
      navigate('/');
    },
    onError: (error) => {
      toast({
        title: 'Failed to delete account',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
