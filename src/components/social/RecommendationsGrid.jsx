// src/components/social/RecommendationsGrid.jsx
import React from 'react'
import UserProfileCard from './UserProfileCard'
import RecommendationsSkeleton from './RecommendationsSkeleton'

const RecommendationsGrid = ({ loading, error, data = [], onUserClick }) => {
  if (loading) return <RecommendationsSkeleton count={6} />

  if (error) {
    return (
      <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-700">
        No se pudieron cargar los recomendados. Intenta nuevamente.
      </div>
    )
  }

  if (!data.length) {
    return <p className="text-gray-600">No hay usuarios recomendados por ahora.</p>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.map((u) => (
        <UserProfileCard key={u.id} user={u} onUserClick={onUserClick} />
      ))}
    </div>
  )
}

export default RecommendationsGrid
