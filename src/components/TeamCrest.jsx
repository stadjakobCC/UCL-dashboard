import { useState } from 'react';
import styles from './TeamCrest.module.css';

export default function TeamCrest({ team, size = 32 }) {
  const [imgError, setImgError] = useState(false);

  if (!team) return null;

  const initial = team.shortName?.[0] || team.name?.[0] || '?';

  if (!team.crest || imgError) {
    return (
      <div
        className={styles.fallback}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
        title={team.name}
      >
        {initial}
      </div>
    );
  }

  return (
    <img
      src={team.crest}
      alt={team.name}
      width={size}
      height={size}
      className={styles.crest}
      onError={() => setImgError(true)}
      title={team.name}
    />
  );
}
