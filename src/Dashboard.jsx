import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import RepoFileBrowser from './RepoFileBrowser';

function formatDate(dateString) {
  if (!dateString) return 'Nomaʼlum';
  return new Date(dateString).toLocaleDateString('uz-UZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getTimeAgo(dateString) {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'hozirgina';
  if (diffMins < 60) return `${diffMins} min oldin`;
  if (diffHours < 24) return `${diffHours} soat oldin`;
  if (diffDays < 30) return `${diffDays} kun oldin`;
  return formatDate(dateString);
}

function getEventIcon(type) {
  const icons = {
    PushEvent: '📤',
    CreateEvent: '✨',
    DeleteEvent: '🗑️',
    IssuesEvent: '🔧',
    IssueCommentEvent: '💬',
    PullRequestEvent: '🔄',
    PullRequestReviewEvent: '👁️',
    WatchEvent: '⭐',
    ForkEvent: '🍴',
    ReleaseEvent: '🏷️',
  };
  return icons[type] || '📌';
}

function getEventDescription(type) {
  const descriptions = {
    PushEvent: 'Push qilindi',
    CreateEvent: 'Yaratildi',
    DeleteEvent: 'O\'chirildi',
    IssuesEvent: 'Issue',
    IssueCommentEvent: 'Izoh qoldirildi',
    PullRequestEvent: 'Pull Request',
    PullRequestReviewEvent: 'Ko\'rib chiqildi',
    WatchEvent: 'Yulduzcha qo\'yildi',
    ForkEvent: 'Fork qilindi',
    ReleaseEvent: 'Reliz',
  };
  return descriptions[type] || type;
}

export default function Dashboard() {
  const { user, logout, githubAccessToken } = useAuth();
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [welcomeTitle, setWelcomeTitle] = useState('Xush kelibsiz');
  const [welcomeText, setWelcomeText] = useState('Google akkauntingiz muvaffaqiyatli ulandi.');
  const [repos, setRepos] = useState([]);
  const [activities, setActivities] = useState([]);
  const [githubLoading, setGithubLoading] = useState(false);
  const [expandedRepo, setExpandedRepo] = useState(null);
  const [activeTab, setActiveTab] = useState('repos');

  useEffect(() => {
    if (!user) return;

    const displayName = user.displayName || user.email?.split('@')[0] || 'foydalanuvchi';
    const visitedKey = `visited_${user.uid}`;
    const hasVisited = localStorage.getItem(visitedKey);

    if (!hasVisited) {
      localStorage.setItem(visitedKey, 'true');
      setAlertMessage(`Xush kelibsiz, ${displayName}!`);
      setWelcomeTitle(`Xush kelibsiz, ${displayName}!`);
      setWelcomeText('Google akkauntingiz muvaffaqiyatli ulandi.');
    } else {
      setAlertMessage(`Qaytganingiz bilan tabriklayman, ${displayName}!`);
      setWelcomeTitle(`Qaytganingiz bilan tabriklayman, ${displayName}!`);
      setWelcomeText('Bu sizning qayta kirishingiz. Davom eting.');
    }

    setShowAlert(true);
    const timer = setTimeout(() => setShowAlert(false), 4000);
    return () => clearTimeout(timer);
  }, [user]);

  useEffect(() => {
    if (!user || !githubAccessToken) {
      setRepos([]);
      setActivities([]);
      return;
    }

    const loadGithubData = async () => {
      setGithubLoading(true);
      try {
        const headers = {
          Authorization: `Bearer ${githubAccessToken}`,
          Accept: 'application/vnd.github+json',
        };

        const profileRes = await fetch('https://api.github.com/user', { headers });
        const profile = await profileRes.json();

        const reposRes = await fetch('https://api.github.com/user/repos?per_page=20&sort=updated', { headers });
        const reposData = await reposRes.json();

        const eventsRes = await fetch(`https://api.github.com/users/${profile.login}/events/public?per_page=10`, { headers });
        const eventsData = await eventsRes.json();

        setRepos(Array.isArray(reposData) ? reposData : []);
        setActivities(Array.isArray(eventsData) ? eventsData : []);
      } catch (error) {
        console.error('GitHub maʼlumotlarini olishda xato:', error);
      } finally {
        setGithubLoading(false);
      }
    };

    loadGithubData();
  }, [user, githubAccessToken]);

  const toggleRepoFiles = (repo) => {
    if (expandedRepo?.id === repo.id) {
      setExpandedRepo(null);
    } else {
      setExpandedRepo(repo);
    }
  };

  return (
    <div style={styles.container}>
      {showAlert && (
        <div style={styles.alert}>
          <span style={styles.alertIcon}>🎉</span>
          <span>{alertMessage}</span>
          <button onClick={() => setShowAlert(false)} style={styles.alertClose}>✕</button>
        </div>
      )}

      <nav style={styles.navbar}>
        <div style={styles.navLeft}>
          <span style={styles.logo}>DevHub</span>
          <span style={styles.logoBadge}>Beta</span>
        </div>
        <div style={styles.navRight}>
          {user && (
            <div style={styles.userInfo}>
              {user.photoURL && (
                <img src={user.photoURL} alt="avatar" style={styles.avatar} />
              )}
              <span style={styles.userName}>{user.displayName || user.email}</span>
            </div>
          )}
          <button onClick={logout} style={styles.logoutBtn}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
            </svg>
            Chiqish
          </button>
        </div>
      </nav>

      <main style={styles.main}>
        <div style={styles.contentWrapper}>
          {/* Profile Card */}
          <div style={styles.profileCard}>
            <div style={styles.profileLeft}>
              <div style={styles.avatarLarge}>
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="avatar" style={styles.avatarLargeImg} />
                ) : (
                  <div style={styles.avatarPlaceholder}>
                    {user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                )}
              </div>
              <div style={styles.profileInfo}>
                <h1 style={styles.welcomeTitle}>{welcomeTitle}</h1>
                <p style={styles.welcomeText}>{welcomeText}</p>
                <div style={styles.profileMeta}>
                  <span style={styles.profileEmail}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                    </svg>
                    {user?.email}
                  </span>
                </div>
              </div>
            </div>
            <div style={styles.profileRight}>
              <div style={styles.statItem}>
                <span style={styles.statValue}>{repos.length}</span>
                <span style={styles.statLabel}>Repos</span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statValue}>{activities.length}</span>
                <span style={styles.statLabel}>Faoliyat</span>
              </div>
            </div>
          </div>

          {githubAccessToken && (
            <div style={styles.githubPanel}>
              <div style={styles.githubTabs}>
                <button
                  style={{
                    ...styles.tabBtn,
                    ...(activeTab === 'repos' ? styles.tabBtnActive : {}),
                  }}
                  onClick={() => setActiveTab('repos')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                  </svg>
                  Repositoriyalar
                </button>
                <button
                  style={{
                    ...styles.tabBtn,
                    ...(activeTab === 'activity' ? styles.tabBtnActive : {}),
                  }}
                  onClick={() => setActiveTab('activity')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/>
                  </svg>
                  Faoliyat
                </button>
              </div>

              {githubLoading && (
                <div style={styles.loadingContainer}>
                  <div style={styles.spinner} />
                  <p style={styles.loadingText}>GitHub ma'lumotlari yuklanmoqda...</p>
                </div>
              )}

              {!githubLoading && activeTab === 'repos' && (
                <div style={styles.tabContent}>
                  <div style={styles.sectionHeader}>
                    <h3 style={styles.sectionTitle}>Repositoriyalar</h3>
                    <span style={styles.sectionCount}>{repos.length} ta</span>
                  </div>
                  {repos.length ? (
                    <div style={styles.repoList}>
                      {repos.map((repo) => (
                        <div key={repo.id} style={styles.repoCard}>
                          <div style={styles.repoCardHeader}>
                            <div style={styles.repoInfo}>
                              <a href={repo.html_url} target="_blank" rel="noreferrer" style={styles.repoName}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: 6, flexShrink: 0 }}>
                                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                                </svg>
                                {repo.name}
                              </a>
                              <span style={styles.repoVisibility}>
                                {repo.private ? '🔒 Private' : '🌍 Public'}
                              </span>
                            </div>
                            <div style={styles.repoActions}>
                              <span style={styles.repoStars}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b">
                                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                                </svg>
                                {repo.stargazers_count}
                              </span>
                              <span style={styles.repoForks}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="#6b7280">
                                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                                </svg>
                                {repo.forks_count}
                              </span>
                            </div>
                          </div>
                          <p style={styles.repoDescription}>
                            {repo.description || <span style={styles.noDesc}>Tavsif mavjud emas</span>}
                          </p>
                          <div style={styles.repoFooter}>
                            <div style={styles.repoMeta}>
                              {repo.language && (
                                <span style={styles.languageBadge}>
                                  <span style={{
                                    ...styles.languageDot,
                                    backgroundColor: getLangColor(repo.language),
                                  }} />
                                  {repo.language}
                                </span>
                              )}
                              <span style={styles.repoUpdated}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                                </svg>
                                {getTimeAgo(repo.updated_at)}
                              </span>
                            </div>
                            <button
                              onClick={() => toggleRepoFiles(repo)}
                              style={{
                                ...styles.viewCodeBtn,
                                ...(expandedRepo?.id === repo.id ? styles.viewCodeBtnActive : {}),
                              }}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
                              </svg>
                              {expandedRepo?.id === repo.id ? 'Yopish' : 'Kodlarni ko\'rish'}
                            </button>
                          </div>
                          {expandedRepo?.id === repo.id && (
                            <RepoFileBrowser
                              owner={repo.owner.login}
                              repo={repo.name}
                              githubAccessToken={githubAccessToken}
                              onClose={() => setExpandedRepo(null)}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={styles.emptyState}>
                      <div style={styles.emptyIcon}>📦</div>
                      <p style={styles.emptyText}>Repo topilmadi</p>
                    </div>
                  )}
                </div>
              )}

              {!githubLoading && activeTab === 'activity' && (
                <div style={styles.tabContent}>
                  <div style={styles.sectionHeader}>
                    <h3 style={styles.sectionTitle}>Oxirgi faoliyat</h3>
                    <span style={styles.sectionCount}>{activities.length} ta</span>
                  </div>
                  {activities.length ? (
                    <div style={styles.activityList}>
                      {activities.map((activity, index) => (
                        <div key={`${activity.id || index}`} style={styles.activityItem}>
                          <div style={styles.activityIcon}>
                            {getEventIcon(activity.type)}
                          </div>
                          <div style={styles.activityContent}>
                            <div style={styles.activityHeader}>
                              <span style={styles.activityType}>
                                {getEventDescription(activity.type)}
                              </span>
                              <span style={styles.activityTime}>
                                {getTimeAgo(activity.created_at)}
                              </span>
                            </div>
                            <a
                              href={`https://github.com/${activity.repo?.name}`}
                              target="_blank"
                              rel="noreferrer"
                              style={styles.activityRepo}
                            >
                              {activity.repo?.name || 'Nomaʼlum'}
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={styles.emptyState}>
                      <div style={styles.emptyIcon}>📋</div>
                      <p style={styles.emptyText}>Faoliyat topilmadi</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {!githubAccessToken && (
            <div style={styles.connectCard}>
              <div style={styles.connectIcon}>🔗</div>
              <h3 style={styles.connectTitle}>GitHub ulanishi mavjud emas</h3>
              <p style={styles.connectText}>Repositoriyalaringizni ko'rish uchun GitHub bilan ulaning</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function getLangColor(lang) {
  const colors = {
    JavaScript: '#f1e05a',
    TypeScript: '#3178c6',
    Python: '#3572A5',
    Java: '#b07219',
    Go: '#00ADD8',
    Rust: '#dea584',
    'C++': '#f34b7d',
    C: '#555555',
    HTML: '#e34c26',
    CSS: '#563d7c',
    PHP: '#4F5D95',
    Ruby: '#701516',
    Swift: '#ffac45',
    Kotlin: '#A97BFF',
    Dart: '#00B4AB',
    Vue: '#41b883',
    Shell: '#89e051',
    Dockerfile: '#384d54',
  };
  return colors[lang] || '#6b7280';
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f0f2f5',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  alert: {
    position: 'fixed',
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#10b981',
    color: '#ffffff',
    padding: '14px 24px',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(16, 185, 129, 0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '15px',
    fontWeight: '600',
    zIndex: 1000,
    animation: 'slideDown 0.4s ease',
    maxWidth: '90%',
  },
  alertIcon: {
    fontSize: '20px',
  },
  alertClose: {
    background: 'none',
    border: 'none',
    color: '#ffffff',
    fontSize: '18px',
    cursor: 'pointer',
    marginLeft: '12px',
    opacity: 0.7,
  },
  navbar: {
    backgroundColor: '#ffffff',
    padding: '0 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    height: '64px',
  },
  navLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logo: {
    fontSize: '24px',
    fontWeight: '800',
    color: '#111827',
    letterSpacing: '-0.5px',
  },
  logoBadge: {
    fontSize: '10px',
    fontWeight: '700',
    color: '#ffffff',
    backgroundColor: '#4f46e5',
    padding: '2px 6px',
    borderRadius: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  navRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid #e5e7eb',
  },
  userName: {
    fontSize: '14px',
    color: '#374151',
    fontWeight: '600',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#fef2f2',
    color: '#ef4444',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    padding: '8px 14px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  main: {
    display: 'flex',
    justifyContent: 'center',
    padding: '32px 20px',
  },
  contentWrapper: {
    width: '100%',
    maxWidth: '960px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '28px 32px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '20px',
    flexWrap: 'wrap',
  },
  profileLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  avatarLarge: {
    flexShrink: 0,
  },
  avatarLargeImg: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '3px solid #e0e7ff',
  },
  avatarPlaceholder: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '28px',
    fontWeight: '700',
    border: '3px solid #e0e7ff',
  },
  profileInfo: {},
  welcomeTitle: {
    color: '#111827',
    fontSize: '22px',
    fontWeight: '700',
    margin: '0 0 4px',
  },
  welcomeText: {
    color: '#6b7280',
    fontSize: '14px',
    margin: '0 0 12px',
  },
  profileMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  profileEmail: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: '#6b7280',
    fontSize: '13px',
  },
  profileRight: {
    display: 'flex',
    gap: '24px',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
  },
  statValue: {
    fontSize: '24px',
    fontWeight: '800',
    color: '#111827',
  },
  statLabel: {
    fontSize: '12px',
    color: '#6b7280',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  githubPanel: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
    overflow: 'hidden',
  },
  githubTabs: {
    display: 'flex',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb',
    padding: '0 4px',
  },
  tabBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '14px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#6b7280',
    background: 'none',
    border: 'none',
    borderBottom: '2px solid transparent',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginBottom: '-1px',
  },
  tabBtnActive: {
    color: '#4f46e5',
    borderBottomColor: '#4f46e5',
    backgroundColor: '#ffffff',
  },
  tabContent: {
    padding: '20px 24px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  sectionTitle: {
    color: '#111827',
    fontSize: '16px',
    fontWeight: '700',
    margin: 0,
  },
  sectionCount: {
    color: '#6b7280',
    fontSize: '13px',
    fontWeight: '500',
    backgroundColor: '#f3f4f6',
    padding: '2px 10px',
    borderRadius: '999px',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '60px 20px',
    gap: '16px',
  },
  spinner: {
    width: '36px',
    height: '36px',
    border: '3px solid #e5e7eb',
    borderTop: '3px solid #4f46e5',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    color: '#6b7280',
    fontSize: '14px',
    margin: 0,
  },
  repoList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  repoCard: {
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    padding: '16px 20px',
    backgroundColor: '#ffffff',
    transition: 'box-shadow 0.2s',
  },
  repoCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '8px',
  },
  repoInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1,
    minWidth: 0,
  },
  repoName: {
    color: '#0969da',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '15px',
    display: 'flex',
    alignItems: 'center',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  repoVisibility: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#6b7280',
    border: '1px solid #d1d5db',
    borderRadius: '999px',
    padding: '1px 8px',
    flexShrink: 0,
  },
  repoActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexShrink: 0,
  },
  repoStars: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    color: '#6b7280',
    fontSize: '13px',
    fontWeight: '500',
  },
  repoForks: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    color: '#6b7280',
    fontSize: '13px',
    fontWeight: '500',
  },
  repoDescription: {
    color: '#4b5563',
    fontSize: '14px',
    margin: '0 0 12px',
    lineHeight: '1.5',
  },
  noDesc: {
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  repoFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  repoMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  languageBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    color: '#6b7280',
    fontSize: '12px',
    fontWeight: '500',
  },
  languageDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    display: 'inline-block',
  },
  repoUpdated: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    color: '#6b7280',
    fontSize: '12px',
  },
  viewCodeBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    padding: '6px 14px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    flexShrink: 0,
  },
  viewCodeBtnActive: {
    backgroundColor: '#eef2ff',
    color: '#4f46e5',
    borderColor: '#c7d2fe',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '40px 20px',
    gap: '8px',
  },
  emptyIcon: {
    fontSize: '40px',
    opacity: 0.4,
  },
  emptyText: {
    color: '#6b7280',
    fontSize: '14px',
    margin: 0,
  },
  activityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  activityItem: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start',
    padding: '12px',
    borderRadius: '10px',
    transition: 'background 0.15s',
  },
  activityIcon: {
    fontSize: '20px',
    flexShrink: 0,
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: '10px',
  },
  activityContent: {
    flex: 1,
    minWidth: 0,
  },
  activityHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '2px',
  },
  activityType: {
    color: '#111827',
    fontWeight: '600',
    fontSize: '14px',
  },
  activityTime: {
    color: '#6b7280',
    fontSize: '12px',
    flexShrink: 0,
  },
  activityRepo: {
    color: '#0969da',
    fontSize: '13px',
    textDecoration: 'none',
  },
  connectCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '60px 40px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
    textAlign: 'center',
  },
  connectIcon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  connectTitle: {
    color: '#111827',
    fontSize: '20px',
    fontWeight: '700',
    margin: '0 0 8px',
  },
  connectText: {
    color: '#6b7280',
    fontSize: '14px',
    margin: 0,
  },
};