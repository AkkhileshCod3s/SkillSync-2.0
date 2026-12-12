
export default function SkillTag({
  label,
  name,
  type,
  variant,
  highlight = false,
  onRemove,
}) {
  const text = label || name || 'Unnamed skill';
  const kind = type || variant || 'teach';
  const isLearn = kind === 'learn';

  return (
    <span
      className={[
        'skill-tag',
        isLearn ? 'skill-tag--learn' : 'skill-tag--teach',
        highlight ? 'skill-tag--highlight' : '',
        onRemove ? 'skill-tag--removable' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="skill-tag__text">{text}</span>

      {onRemove && (
        <button
          type="button"
          className="skill-tag__remove"
          aria-label={`Remove ${text}`}
          title={`Remove ${text}`}
          onClick={onRemove}
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </span>
  );
}
