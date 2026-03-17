import { useState } from 'react';
import styles from './Header.module.css';

function LogoIcon({ emblem }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (emblem && !imgFailed) {
    return (
      <img
        src={emblem}
        alt="UEFA Champions League"
        className={styles.logoImg}
        onError={() => setImgFailed(true)}
      />
    );
  }

  // Fallback SVG
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" width="40" height="40">
      <circle cx="24" cy="24" r="22" stroke="#1a73e8" strokeWidth="2" fill="none"/>
      <circle cx="24" cy="24" r="22" fill="url(#bgGrad)" opacity="0.15"/>
      {[0,1,2,3,4,5,6,7].map((i) => {
        const angle = (i * 45 * Math.PI) / 180;
        const x = 24 + 14 * Math.cos(angle);
        const y = 24 + 14 * Math.sin(angle);
        return <circle key={i} cx={x} cy={y} r="1.5" fill="#f0c040"/>;
      })}
      <text x="24" y="28" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#e8f0fe" fontFamily="Arial">UCL</text>
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="48" y2="48">
          <stop offset="0%" stopColor="#1a73e8"/>
          <stop offset="100%" stopColor="#0a1628"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function formatUpdated(date) {
  if (!date) return null;
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Header({ season = '2025/26', emblem, lastUpdated }) {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <button className={styles.logoButton} onClick={scrollToTop} aria-label="Back to top">
          <div className={styles.logoIcon}>
            <LogoIcon emblem={emblem} />
          </div>
          <div>
            <h1 className={styles.title}>Champions League</h1>
            <p className={styles.subtitle}>{season} Season Dashboard</p>
          </div>
        </button>
        <div className={styles.badge}>
          <span className={styles.live}>● LIVE</span>
          {lastUpdated && (
            <span className={styles.updated}>Updated {formatUpdated(lastUpdated)}</span>
          )}
          <span className={styles.season}>{season}</span>
        </div>
      </div>
    </header>
  );
}
