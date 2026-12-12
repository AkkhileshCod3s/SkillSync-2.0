
import { useEffect, useState } from 'react';

const MOBILE_QUERY = '(max-width: 480px)';

export default function Doodle({
  icon: Icon,
  desktop = {},
  mobile = null,
  opacity = 0.18,
}) {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;

    return window.matchMedia(MOBILE_QUERY).matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);

    const handleChange = (event) => {
      setIsMobile(event.matches);
    };

    setIsMobile(mediaQuery.matches);

    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  if (!Icon) return null;

  if (isMobile && !mobile) return null;

  const position = isMobile ? mobile : desktop;

  if (!position) return null;

  const size = isMobile
    ? Math.min(position.size ?? 24, 24)
    : position.size ?? 40;

  return (
    <div
      className="decorative-doodle"
      aria-hidden="true"
      style={{
        position: 'absolute',

        top: position.top,
        left: position.left,
        right: position.right,
        bottom: position.bottom,

        width: size,
        height: size,

        opacity,
        transform: `rotate(${position.rotate ?? 0}deg)`,

        display: 'block',
        pointerEvents: 'none',
        userSelect: 'none',

        zIndex: 0,
      }}
    >
      <Icon />
    </div>
  );
}
