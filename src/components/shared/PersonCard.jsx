/* One person of the college: photograph, role, name and a short line about them */
export default function PersonCard({ person: { role, name, photo, about } }) {
  return (
    <div className="principal-card">
      {photo && (
        <img className="principal-card__photo" src={photo} alt={name} width="320" height="320" loading="lazy" decoding="async" />
      )}
      <div className="principal-card__name">
        <span className="section-pill">{role}</span>
        <h3>{name}</h3>
      </div>
      {about && <p>{about}</p>}
    </div>
  );
}
