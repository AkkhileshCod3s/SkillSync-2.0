import { X } from '../assets/icons'

export default function SkillTag({
  name,
  variant = 'teach',
  highlight = false,
  onRemove,
}) {
  const text = name || 'Unnamed skill';

  return (
    <span
      className={[
        'skill-tag',
        variant === 'learn' ? 'skill-tag--learn' : 'skill-tag--teach',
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
          <X size={12} aria-hidden="true" />
        </button>
      )}
    </span>
  );
}