// src/components/favoritos/FavoritesSection.jsx
import React from "react";
import { useGetMisFavoritosQuery } from "../../store/favorito/favoritosApi";
import AlojamientoCard from "../alojamiento/AlojamientoCard";

const FavoritesSection = () => {
  const { data, isLoading, error, refetch } = useGetMisFavoritosQuery();

  if (isLoading) return <p className="text-gray-600">Cargando favoritos…</p>;
  if (error) return <p className="text-red-600">No se pudieron cargar tus favoritos.</p>;

  const favoritos = Array.isArray(data) ? data : data?.alojamientos || [];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Alojamientos favoritos</h3>
        <button onClick={() => refetch()} className="text-sm text-purple-600 hover:text-purple-700 font-medium">
          Refrescar
        </button>
      </div>

      {favoritos.length === 0 ? (
        <p className="text-gray-600">Aún no has agregado alojamientos a favoritos.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {favoritos.map((alojamiento) => (
            <AlojamientoCard
              key={alojamiento.id}
              alojamiento={alojamiento}
              isOwner={false}
              onFavoritoChange={() => refetch()} // refresca si quitas uno
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesSection;
