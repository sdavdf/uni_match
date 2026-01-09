const RecommendationBadges = ({ reasons = [] }) => {
  if (!reasons.length) return null;

  return (
    <div className="mb-3 flex flex-wrap gap-2">
      {reasons.map((r, idx) => (
        <span
          key={idx}
          className="inline-flex items-center gap-1 rounded-full 
                     bg-purple-50 px-3 py-1 text-xs font-medium 
                     text-purple-700 border border-purple-100"
        >
          <span>{r.icon}</span>
          {r.label}
        </span>
      ))}
    </div>
  );
};

export default RecommendationBadges;
