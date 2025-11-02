import React, { useState } from 'react'
import { 
  useSeguirUsuarioMutation, 
  useDejarSeguirUsuarioMutation,
  useVerificarSigoUsuarioQuery 
} from '../../store/usuario/usuariosApi'

const UserProfileCard = ({ user, onUserClick }) => {
  const [seguirUsuario] = useSeguirUsuarioMutation()
  const [dejarSeguirUsuario] = useDejarSeguirUsuarioMutation()
  const { data: sigoUsuario } = useVerificarSigoUsuarioQuery(user.id)
  
  const [isFollowing, setIsFollowing] = useState(sigoUsuario)

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await dejarSeguirUsuario(user.id).unwrap()
        setIsFollowing(false)
      } else {
        await seguirUsuario(user.id).unwrap()
        setIsFollowing(true)
      }
    } catch (error) {
      console.error('Error al seguir/dejar de seguir:', error)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300">
      {/* Header */}
      <div className="text-center mb-4 cursor-pointer" onClick={() => onUserClick(user)}>
        <div className="text-4xl mb-2">{user.fotoPerfil || "👤"}</div>
        <h3 className="font-bold text-gray-800 text-lg">{user.nombre}</h3>
        <p className="text-gray-600 text-sm">
          {user.edad} años • {user.universidad}
        </p>
        {user.carrera && (
          <p className="text-purple-600 text-xs font-semibold mt-1">{user.carrera}</p>
        )}
      </div>

      {/* Stats */}
      <div className="flex justify-around mb-4 text-center border-b border-t border-gray-100 py-3">
        <div>
          <div className="font-bold text-gray-800">{user.seguidores || 0}</div>
          <div className="text-xs text-gray-600">Seguidores</div>
        </div>
        <div>
          <div className="font-bold text-gray-800">{user.siguiendo || 0}</div>
          <div className="text-xs text-gray-600">Siguiendo</div>
        </div>
      </div>

      {/* Compatibilidad (solo en recomendaciones) */}
      {user.compatibilidad && (
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Compatibilidad</span>
            <span className="font-bold text-green-600">{user.compatibilidad}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full" 
              style={{ width: `${user.compatibilidad}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Intereses */}
      {user.intereses && user.intereses.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-gray-800 text-sm mb-2">Intereses</h4>
          <div className="flex flex-wrap gap-1">
            {user.intereses.slice(0, 3).map((interes, index) => (
              <span 
                key={index}
                className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs"
              >
                {interes}
              </span>
            ))}
            {user.intereses.length > 3 && (
              <span className="text-gray-500 text-xs">+{user.intereses.length - 3}</span>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex space-x-2">
        <button 
          onClick={handleFollow}
          className={`flex-1 py-2 rounded-lg font-semibold transition-colors text-sm ${
            isFollowing 
              ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
              : 'bg-purple-600 text-white hover:bg-purple-700'
          }`}
        >
          {isFollowing ? 'Siguiendo' : 'Seguir'}
        </button>
        <button 
          onClick={() => onUserClick(user)}
          className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors text-sm"
        >
          Ver perfil
        </button>
      </div>
    </div>
  )
}

export default UserProfileCard