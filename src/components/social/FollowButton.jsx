import React from 'react';
import { useDispatch } from 'react-redux';
import {
  useSeguirUsuarioMutation,
  useDejarSeguirUsuarioMutation,
  useVerificarSigoUsuarioQuery,
  usuariosApi,
} from '../../store/usuario/usuariosApi';
import { useAuth } from '../../hooks/useAuth';

const FollowButton = ({ usuarioId, compact = false, className = '' }) => {
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch();

  const { data: sigoData, isFetching } = useVerificarSigoUsuarioQuery(usuarioId, {
    skip: !isAuthenticated || !usuarioId,
  });

  const [seguir, { isLoading: followLoading }] = useSeguirUsuarioMutation();
  const [dejar,  { isLoading: unfollowLoading }] = useDejarSeguirUsuarioMutation();

  const loading = isFetching || followLoading || unfollowLoading;
  const sigo = !!sigoData?.sigo;

  const handleClick = async () => {
    if (!isAuthenticated) {
      alert('Inicia sesión para seguir usuarios.');
      return;
    }
    try {
      if (sigo) await dejar(usuarioId).unwrap();
      else await seguir(usuarioId).unwrap();
      dispatch(usuariosApi.util.invalidateTags(['Seguidores', 'Usuario']));
    } catch (e) {
      console.error('Error follow/unfollow:', e);
      alert(e?.data?.message || 'No se pudo completar la acción.');
    }
  };

  const base = compact
    ? 'px-2.5 py-1.5 text-xs'
    : 'px-3.5 py-2 text-sm';

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={[
        'rounded-lg font-semibold transition-all duration-200',
        sigo
          ? 'bg-gray-200 text-gray-900 hover:bg-gray-300'
          : 'bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:brightness-110',
        loading ? 'opacity-60 cursor-not-allowed' : '',
        base,
        className,
      ].join(' ')}
      title={sigo ? 'Dejar de seguir' : 'Seguir'}
      aria-pressed={sigo}
    >
      {loading ? '...' : sigo ? 'Siguiendo' : 'Seguir'}
    </button>
  );
};

export default FollowButton;
