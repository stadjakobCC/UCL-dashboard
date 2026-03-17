import styles from './NavTabs.module.css';

const TABS = [
  { id: 'bracket', label: 'Knockout', icon: '⚡' },
  { id: 'upcoming', label: 'Upcoming', icon: '📅' },
  { id: 'standings', label: 'Standings', icon: '🏆' },
];

export default function NavTabs({ active, onChange }) {
  return (
    <nav className={styles.nav}>
      <div className={styles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`${styles.tab} ${active === tab.id ? styles.active : ''}`}
            onClick={() => onChange(tab.id)}
          >
            <span className={styles.icon}>{tab.icon}</span>
            <span className={styles.label}>{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
