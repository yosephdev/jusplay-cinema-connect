import { FC } from 'react';
import { useAuth } from '@/hooks/useAuth';

const Profile: FC = () => {
  const { user } = useAuth();

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <div className="space-y-4">
        <p>Email: {user?.email}</p>
        <p>Last Sign In: {user?.last_sign_in_at}</p>
      </div>
    </div>
  );
};

export default Profile; 