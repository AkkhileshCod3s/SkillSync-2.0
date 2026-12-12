
import { useScrollReveal } from './useScrollReveal';

export default function Reveal({
  children,
  delay = 0,
  className = '',
}) {
  const [ref, isVisible] = useScrollReveal();

  const classes = [
    'reveal',
    isVisible ? 'reveal-visible' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const safeDelay = Math.max(0, Number(delay) || 0);

  return (
    <div
      ref={ref}
      className={classes}
      style={{
        transitionDelay: `${safeDelay}ms`,
      }}
    >
      {children}
    </div>
  );
}
