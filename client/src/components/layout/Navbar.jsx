
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Icon as IconifyIcon } from '@iconify/react';
import { Icon } from '../common/Icon.jsx';
import { MemberAvatar } from '../common/MemberAvatar.jsx';
import { api } from '../../api/client.js';
import {
  ANNOUNCEMENTS_SEEN_EVENT,
  ANNOUNCEMENTS_UPDATED_EVENT,
  getSeenAnnouncementIds,
  markAnnouncementsSeen,
} from '../../utils/announcementsSeen.js';

export const Navbar = React.memo(function Navbar({
  view,
  navigate,
  account,
  isAdmin,
  memberCounts,
  theme,
  setTheme,
  storedDarkStyle,
  rememberDarkStyle,
  storedLightStyle,
  rememberLightStyle,
  setAuthMode,
  setAuthOpen,
}) {
  const isCurrentLight = theme === 'light' || theme === 'technovation';

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [seenIds, setSeenIds] = useState(() => getSeenAnnouncementIds(account?.id));
  const [justUnreadIds, setJustUnreadIds] = useState(() => new Set());

  const notificationRef = useRef(null);
  const accountId = account?.id || '';

  const loadAnnouncements = useCallback(
    async ({ showLoading = false } = {}) => {
      if (!accountId) {
        setAnnouncements([]);
        return;
      }
      if (showLoading) setNotificationsLoading(true);
      try {
        const result = await api('/announcements');
        setAnnouncements(Array.isArray(result.announcements) ? result.announcements : []);
      } catch (error) {
        console.error('Failed to load announcements:', error);
      } finally {
        if (showLoading) setNotificationsLoading(false);
      }
    },
    [accountId]
  );

  // Sync seen announcement IDs whenever account changes or AnnouncementsPage marks them read
  useEffect(() => {
    setSeenIds(getSeenAnnouncementIds(accountId));
  }, [accountId]);

  useEffect(() => {
    function handleSeenSync(event) {
      if (!accountId || (event.detail?.userId && event.detail.userId !== accountId)) return;
      setSeenIds(getSeenAnnouncementIds(accountId));
    }
    function handleUpdatedSync(event) {
      if (Array.isArray(event.detail?.announcements)) {
        setAnnouncements(event.detail.announcements);
      } else {
        loadAnnouncements();
      }
    }
    window.addEventListener(ANNOUNCEMENTS_SEEN_EVENT, handleSeenSync);
    window.addEventListener(ANNOUNCEMENTS_UPDATED_EVENT, handleUpdatedSync);
    return () => {
      window.removeEventListener(ANNOUNCEMENTS_SEEN_EVENT, handleSeenSync);
      window.removeEventListener(ANNOUNCEMENTS_UPDATED_EVENT, handleUpdatedSync);
    };
  }, [accountId, loadAnnouncements]);

  // Proactively fetch announcements on sign-in, tab focus, and periodically for unread highlighting
  useEffect(() => {
    if (!accountId) {
      setAnnouncements([]);
      return;
    }
    loadAnnouncements();
    const handleFocus = () => loadAnnouncements();
    window.addEventListener('focus', handleFocus);
    const interval = window.setInterval(() => loadAnnouncements(), 60000);
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.clearInterval(interval);
    };
  }, [accountId, loadAnnouncements]);

  // Refresh list whenever notification dropdown opens
  useEffect(() => {
    if (!notificationsOpen || !accountId) return;
    loadAnnouncements({ showLoading: announcements.length === 0 });
  }, [notificationsOpen, accountId, loadAnnouncements]);

  const unreadIds = new Set(
    announcements.filter((item) => item?.id && !seenIds.has(String(item.id))).map((item) => String(item.id))
  );
  const unreadCount = unreadIds.size;

  const toggleNotifications = () => {
    setNotificationsOpen((previous) => {
      const next = !previous;
      if (next && accountId) {
        setJustUnreadIds(new Set(unreadIds));
        const allIds = announcements.map((item) => item?.id).filter(Boolean);
        if (allIds.length > 0) {
          markAnnouncementsSeen(accountId, allIds);
        }
      }
      return next;
    });
  };

  // Close dropdown on outside click or Escape
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const openAnnouncements = () => {
    setNotificationsOpen(false);
    navigate('announcements');
  };

  return (
    <header className="topbar">
      <a
        className="brand"
        href="/"
        onClick={(event) => {
          event.preventDefault();
          navigate('general');
        }}
      >
        <picture>
          <source srcSet="/technovation-logo-tp.webp" type="image/webp" />
          <img
            className="brand-mark"
            src="/technovation-logo-tp.png"
            alt="Technovation Logo"
          />
        </picture>
        <span>DSAvation</span>
      </a>

      <nav className="main-nav" aria-label="Main navigation">
        <button
          className={view === 'general' ? 'active' : ''}
          onClick={() => navigate('general')}
        >
          <IconifyIcon icon="bi:journal-bookmark" width={16} height={16} />
          Home
        </button>

        {account && (
          <button
            className={view === 'members' ? 'active' : ''}
            onClick={() => navigate('members')}
          >
            <Icon name="users" size={15} />
            Members
          </button>
        )}

        <button
          className={view === 'club' ? 'active' : ''}
          onClick={() => navigate('club')}
        >
          <Icon name="users" size={15} />
          Club challenge
        </button>

        {account && (
          <button
            className={view === 'activity' ? 'active' : ''}
            onClick={() => navigate('activity')}
          >
            <Icon name="calendar" size={15} />
            Activity
          </button>
        )}

        {isAdmin && (
          <button
            className={view === 'dashboard' ? 'active' : ''}
            onClick={() => navigate('dashboard')}
          >
            <IconifyIcon
              icon="hugeicons:dashboard-square-02"
              width={16}
              height={16}
            />
            Dashboard

            {memberCounts.pending > 0 && (
              <span className="nav-count">{memberCounts.pending}</span>
            )}
          </button>
        )}

        {isAdmin && (
          <button
            className={view === 'credits' ? 'active' : ''}
            onClick={() => navigate('credits')}
          >
            <IconifyIcon icon="mdi:sparkles-outline" width={16} height={16} />
            Credits
          </button>
        )}
      </nav>

      <div className="account-actions">
        <button
          className="theme-toggle"
          type="button"
          onClick={() =>
            setTheme((current) => {
              const isLight =
                current === 'light' || current === 'technovation';

              if (isLight) {
                if (rememberLightStyle) rememberLightStyle(current);
                return storedDarkStyle ? storedDarkStyle() : 'forest';
              }

              if (rememberDarkStyle) rememberDarkStyle(current);
              return storedLightStyle ? storedLightStyle() : 'light';
            })
          }
          aria-label={`Switch to ${isCurrentLight ? 'dark' : 'light'} mode`}
          title={`Switch to ${isCurrentLight ? 'dark' : 'light'} mode`}
        >
          <Icon name={isCurrentLight ? 'moon' : 'sun'} size={15} />
          <span>{isCurrentLight ? 'Dark' : 'Light'}</span>
        </button>

        {account ? (
          <>
            {/* Announcements notification icon - Admin and Members */}
            <div className="notification-wrap" ref={notificationRef}>
              <button
                type="button"
                className={`notification-trigger ${notificationsOpen ? 'active' : ''} ${
                  unreadCount > 0 ? 'has-unread' : ''
                }`}
                onClick={toggleNotifications}
                aria-label={
                  unreadCount > 0
                    ? `Announcements (${unreadCount} new)`
                    : 'Announcements'
                }
                aria-expanded={notificationsOpen}
                title={
                  unreadCount > 0
                    ? `${unreadCount} new announcement${unreadCount === 1 ? '' : 's'}`
                    : 'Announcements'
                }
              >
                <IconifyIcon
                  icon={unreadCount > 0 ? 'mdi:bell-ring-outline' : 'mdi:bell-outline'}
                  width={19}
                  height={19}
                />
                {unreadCount > 0 && (
                  <span className="notification-badge" aria-hidden="true">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="notification-dropdown">
                  <div className="notification-dropdown-head">
                    <strong>Announcements</strong>
                    <span>{announcements.length}</span>
                  </div>

                  <div className="notification-list">
                    {notificationsLoading ? (
                      <div className="notification-empty">
                        Loading announcements...
                      </div>
                    ) : announcements.length > 0 ? (
                      announcements.slice(0, 5).map((item, index) => {
                        const itemId = String(item.id || item._id || '');
                        const isUnread = Boolean(itemId && justUnreadIds.has(itemId));
                        return (
                          <button
                            type="button"
                            className={`notification-item ${isUnread ? 'is-unread' : ''}`}
                            key={itemId || index}
                            onClick={openAnnouncements}
                          >
                            <span className="notification-dot" />

                            <div>
                              <strong>{item.title}</strong>
                              <p>{item.message}</p>

                              {(item.createdAt || item.created_at) && (
                                <small>
                                  {new Date(
                                    item.createdAt || item.created_at
                                  ).toLocaleDateString('en-IN')}
                                </small>
                              )}
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className="notification-empty">
                        No announcements yet.
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    className="notification-view-all"
                    onClick={openAnnouncements}
                  >
                    View all announcements
                    <IconifyIcon
                      icon="mdi:arrow-right"
                      width={15}
                      height={15}
                    />
                  </button>
                </div>
              )}
            </div>

            {/* Profile Button */}
            <button
              type="button"
              className={`account-profile-btn ${
                view === 'progress' ? 'active' : ''
              }`}
              onClick={() => navigate('progress')}
              title="Open Account & Settings"
              aria-label="Open Account & Settings"
            >
              <MemberAvatar person={account} label="" />

              <span className="account-name-label">
                <span className="account-name-row">
                  <strong>{account.name.split(' ')[0]}</strong>

                  {account.role === 'admin' && (
                    <span
                      className="admin-verified-badge"
                      title="Administrator"
                    >
                      <IconifyIcon
                        icon="codicon:verified"
                        width={18}
                        height={18}
                      />
                    </span>
                  )}
                </span>

                {account.role !== 'member' && account.role !== 'admin' && (
                  <small>{account.role}</small>
                )}
              </span>
            </button>
          </>
        ) : (
          <button
            className="button button-dark"
            onClick={() => {
              setAuthMode('login');
              setAuthOpen(true);
            }}
          >
            Sign in <Icon name="arrow" size={14} />
          </button>
        )}
      </div>
    </header>
  );
});
