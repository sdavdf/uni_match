import React from 'react'
import { 
  useGetPerfilUsuarioQuery,
  useGetSeguidoresQuery,
  useGetSiguiendoQuery 
} from '../../store/usuario/usuariosApi'

const UserProfileModal = ({ user, onClose }) => {
  const { data: perfilCompleto } = useGetPerfilUsuarioQuery(user.id)
  const { data: seguidores } = useGetSeguidoresQuery(user.id)
  const { data: siguiendo } = useGetSiguiendoQuery(user.id)

  const usuario = perfilCompleto || user

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-gray-800">Perfil de {usuario.nombre}</h2>
          <button 
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">{usuario.fotoPerfil || "👤"}</div>
            <h1 className="text-2xl font-bold text-gray-800">{usuario.nombre}</h1>
            <p className="text-gray-600">
              {usuario.edad} años • {usuario.universidad}
            </p>
            {usuario.carrera && (
              <p className="text-purple-600 font-semibold mt-1">
                {usuario.carrera} {usuario.semestre && `• Semestre ${usuario.semestre}`}
              </p>
            )}
          </div>

          {/* Bio */}
          {usuario.bio && (
            <div className="bg-gray-50 p-4 rounded-xl mb-6">
              <p className="text-gray-700 italic text-center">"{usuario.bio}"</p>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <div className="text-xl font-bold text-purple-600">{seguidores?.length || usuario.seguidores || 0}</div>
              <div className="text-sm text-purple-800">Seguidores</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="text-xl font-bold text-blue-600">{siguiendo?.length || usuario.siguiendo || 0}</div>
              <div className="text-sm text-blue-800">Siguiendo</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <div className="text-xl font-bold text-green-600">{usuario.compatibilidad || "85"}%</div>
              <div className="text-sm text-green-800">Compatibilidad</div>
            </div>
          </div>

          {/* Información adicional */}
          <div className="space-y-4">
            {usuario.genero && (
              <div className="flex justify-between">
                <span className="text-gray-600">Género:</span>
                <span className="font-semibold">{usuario.genero}</span>
              </div>
            )}
            {usuario.intereses && usuario.intereses.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Intereses</h3>
                <div className="flex flex-wrap gap-2">
                  {usuario.intereses.map((interes, index) => (
                    <span 
                      key={index}
                      className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm"
                    >
                      {interes}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserProfileModal