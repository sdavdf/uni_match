import RecommendationSection from "./RecommendationSection";
import RecommendationsSkeleton from "./RecommendationsSkeleton";

const RecommendationsGrid = ({ loading, error, data = [], onUserClick }) => {
  if (loading) return <RecommendationsSkeleton count={6} />;

  if (error)
    return (
      <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-700">
        No se pudieron cargar los recomendados. Intenta nuevamente.
      </div>
    );

  if (!data.length)
    return <p className="text-gray-600">No hay usuarios recomendados por ahora.</p>;

  return (
    <>
      <RecommendationSection
        icon="❤️"
        title="Alta compatibilidad"
        subtitle="Personas con mayor afinidad contigo"
        users={data}
        onUserClick={onUserClick}
      />

      <RecommendationSection
        icon="🎯"
        title="Intereses similares"
        subtitle="Usuarios con gustos parecidos"
        users={data}
        onUserClick={onUserClick}
      />

      <RecommendationSection
        icon="💸"
        title="Presupuesto cercano"
        subtitle="Personas con nivel económico similar"
        users={data}
        onUserClick={onUserClick}
      />
    </>
  );
};

export default RecommendationsGrid;
