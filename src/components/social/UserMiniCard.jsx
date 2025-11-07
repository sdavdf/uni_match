import React from 'react';
import FollowButton from './FollowButton';

const UserMiniCard = ({ user }) => {
  const initials = user?.nombre?.[0]?.toUpperCase() || 'U';
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 grid place-items-center text-white text-sm font-bold">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-gray-900 truncate">
            {user?.nombre || 'Usuario'}
          </div>
          <div className="text-xs text-gray-600 truncate">{user?.carrera || 'Estudiante'}</div>
        </div>
      </div>
      {user?.id && <FollowButton usuarioId={user.id} compact />}
    </div>
  );
};

export default UserMiniCard;
