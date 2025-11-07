// src/components/social/FollowButton.jsx
import React, { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import {
  useSeguirUsuarioMutation,
  useDejarSeguirUsuarioMutation,
  useVerificarSigoUsuarioQuery,
  usuariosApi, // ✅ ahora sí se usa
} from '../../store/usuario/usuariosApi';

const FollowButton = ({ usuarioId, compact = false, className = '' }) => {
  const dispatch = useDispatch();
  const { data: sigoData, isFetching } = useVerificarSigoUsuarioQuery(usuarioId, { skip: !usuarioId });
  const [seguir, { isLoading: isSegLoading }] = useSeguirUsuarioMutation();
  const [dejarSeguir, { isLoading: isUnfLoading }] = useDejarSeguirUsuarioMutation();

  const isFollowing = useMemo(() => !!sigoData?.sigo, [sigoData]);

  const handleClick = async () => {
    try {
      if (isFollowing) {
        await dejarSeguir(usuarioId).unwrap();
      } else {
        await seguir(usuarioId).unwrap();
      }
      // ✅ forzamos refetch en vistas interesadas
      dispatch(usuariosApi.util.invalidateTags(['Usuario', 'Seguidores']));
    } catch (e) {
      console.error('Error follow/unfollow:', e);
      alert(e?.data?.message || 'No se pudo completar la acción.');
    }
  };

  const loading = isFetching || isSegLoading || isUnfLoading;

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={[
        'inline-flex items-center justify-center rounded-lg px-4 py-2 font-semibold transition',
        isFollowing
          ? 'bg-white text-gray-700 border border-gray-300 hover:border-red-400 hover:text-red-600'
          : 'bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:brightness-110',
        compact ? 'text-xs px-3 py-1.5' : 'text-sm',
        loading ? 'opacity-70' : '',
        className,
      ].join(' ')}
    >
      {loading ? '...' : isFollowing ? 'Dejar de seguir' : 'Seguir'}
    </button>
  );
};

export default FollowButton;
