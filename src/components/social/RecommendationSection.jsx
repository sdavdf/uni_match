import UserProfileCard from "./UserProfileCard";

const RecommendationSection = ({
  icon,
  title,
  subtitle,
  users = [],
  onUserClick,
}) => {
  if (!users.length) return null;

  return (
    <section className="mb-10">

      <div className="mb-4">
        <h4 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="text-[#FD297B] text-2xl">{icon}</span>
          {title}
        </h4>

        {subtitle && (
          <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((u) => (
          <UserProfileCard
            key={u.id}
            user={u}
            onUserClick={onUserClick}
          />
        ))}
      </div>
    </section>
  );
};

export default RecommendationSection;
