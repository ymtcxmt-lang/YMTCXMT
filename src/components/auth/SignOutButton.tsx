'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';

export function SignOutButton() {
  const router = useRouter();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <button type="button" onClick={handleSignOut} className="btn btn-outline btn-sm">
      <LogOut size={15} />
      Sign Out
    </button>
  );
}
