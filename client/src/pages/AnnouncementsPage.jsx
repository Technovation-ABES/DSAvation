
import { useEffect, useState } from "react";
import { Icon as IconifyIcon } from "@iconify/react";
import { api } from "../api/client.js";
import { markAnnouncementsSeen, notifyAnnouncementsUpdated } from "../utils/announcementsSeen.js";
import { MemberAvatar } from "../components/common/MemberAvatar.jsx";
import "./AnnouncementsPage.css";

export function AnnouncementsPage({ account, isAdmin }) {
  const [announcements, setAnnouncements] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("everyone");
  const [selectedIds, setSelectedIds] = useState([]);
  const [memberSearch, setMemberSearch] = useState("");

  // LOAD ANNOUNCEMENTS
  async function loadAnnouncements({ background = false } = {}) {
    try {
      if (!background) {
        setLoading(true);
        setError("");
      }

      const result = await api(isAdmin ? "/announcements?manage=1" : "/announcements");
      const loaded = Array.isArray(result.announcements) ? result.announcements : [];
      setAnnouncements(loaded);
      markAnnouncementsSeen(
        account?.id,
        loaded.filter((item) => !item.isSystem || !isAdmin || item.recipientId === account.id)
          .map((item) => item.id).filter(Boolean)
      );
      if (!background) notifyAnnouncementsUpdated(isAdmin ? undefined : loaded);

      if (isAdmin && !background) {
        const memberResult = await api("/members?pageSize=100");
        setMembers(memberResult.members || []);
      }
    } catch (err) {
      if (!background) setError(err.message || "Failed to load announcements.");
    } finally {
      if (!background) setLoading(false);
    }
  }

  useEffect(() => {
    loadAnnouncements();
    if (!account?.id) return undefined;
    function refreshVisibleFeed() {
      if (document.visibilityState === "visible") loadAnnouncements({ background: true });
    }
    window.addEventListener("focus", refreshVisibleFeed);
    const interval = window.setInterval(refreshVisibleFeed, 60000);
    return () => {
      window.removeEventListener("focus", refreshVisibleFeed);
      window.clearInterval(interval);
    };
  }, [account?.id, isAdmin]);

  // FILTER MEMBERS
  const filteredMembers = members.filter((member) =>
    `${member.name} ${member.department || ""} ${member.email || ""}`
      .toLowerCase()
      .includes(memberSearch.toLowerCase())
  );

  // TOGGLE MEMBER
  function toggleMember(id) {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  // SELECT ALL MEMBERS
  function selectAllMembers() {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      filteredMembers.forEach((member) => next.add(member.id));
      return [...next];
    });
  }

  // CLEAR SELECTION
  function clearSelection() {
    setSelectedIds([]);
  }

  // CREATE ANNOUNCEMENT
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (audience === "selected" && selectedIds.length === 0) {
      setError("Please select at least one member.");
      return;
    }

    try {
      setSending(true);

      await api("/announcements", {
        method: "POST",
        body: {
          title,
          message,
          audience,
          recipientIds: audience === "selected" ? selectedIds : [],
        },
      });

      setTitle("");
      setMessage("");
      setAudience("everyone");
      setSelectedIds([]);
      setMemberSearch("");

      setSuccess("Announcement published successfully!");

      await loadAnnouncements();
    } catch (err) {
      setError(err.message || "Failed to publish announcement.");
    } finally {
      setSending(false);
    }
  }

  // ADMIN DELETE ANNOUNCEMENT
  async function handleDelete() {
    if (!confirmDelete || !isAdmin) return;

    const announcementId = confirmDelete.id;

    try {
      setDeletingId(announcementId);
      setError("");
      setSuccess("");

      await api(`/announcements/${announcementId}`, {
        method: "DELETE",
      });

      setAnnouncements((previous) => {
        const next = previous.filter((item) => item.id !== announcementId);
        notifyAnnouncementsUpdated();
        return next;
      });

      setConfirmDelete(null);
      setSuccess("Announcement deleted successfully!");
    } catch (err) {
      setError(err.message || "Failed to delete announcement.");
      setConfirmDelete(null);
    } finally {
      setDeletingId(null);
    }
  }

  // MEMBER HIDE ANNOUNCEMENT
  async function handleHide() {
    if (!confirmDelete || isAdmin) return;

    const announcementId = confirmDelete.id;

    try {
      setDeletingId(announcementId);
      setError("");
      setSuccess("");

      await api(`/announcements/${announcementId}/hide`, {
        method: "POST",
      });

      setAnnouncements((previous) => {
        const next = previous.filter((item) => item.id !== announcementId);
        notifyAnnouncementsUpdated(next);
        return next;
      });

      setConfirmDelete(null);
      setSuccess("Announcement hidden from your account.");
    } catch (err) {
      setError(err.message || "Failed to hide announcement.");
      setConfirmDelete(null);
    } finally {
      setDeletingId(null);
    }
  }

  // FORMAT DATE
  function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <main className="announcements-page">

      {/* HEADER */}
      <div className="announcements-header">
        <div>
          <h1>Announcements</h1>
          <p>Stay updated with the latest club announcements.</p>
        </div>

        <div className="announcement-count">
          <IconifyIcon icon="mdi:bullhorn-outline" width={22} />
          <span>{announcements.length} Updates</span>
        </div>
      </div>

      {/* ADMIN CREATE ANNOUNCEMENT */}
      {isAdmin && (
        <form className="announcement-compose" onSubmit={handleSubmit}>
          <div className="announcement-section-title">
            <IconifyIcon icon="mdi:plus-circle-outline" width={21} />
            <h2>Create Announcement</h2>
          </div>

          <label>Announcement Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter announcement title"
            minLength={3}
            maxLength={120}
            required
          />

          <label>Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your announcement..."
            maxLength={5000}
            rows={5}
            required
          />

          <label>Send Announcement To</label>
          <select
            value={audience}
            onChange={(e) => {
              setAudience(e.target.value);
              setSelectedIds([]);
              setMemberSearch("");
            }}
          >
            <option value="everyone">Everyone</option>
            <option value="selected">Select Particular Members</option>
          </select>

          {/* SELECT MEMBERS */}
          {audience === "selected" && (
            <div className="announcement-member-selector">
              <div className="announcement-selection-header">
                <div>
                  <strong>Select Members</strong>
                  <span>{selectedIds.length} selected</span>
                </div>

                <div className="announcement-selection-actions">
                  <button type="button" onClick={selectAllMembers}>
                    Select All
                  </button>

                  <button type="button" onClick={clearSelection}>
                    Clear
                  </button>
                </div>
              </div>

              <input
                className="announcement-member-search"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search members by name or department..."
              />

              <div className="announcement-member-list">
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((member) => (
                    <label
                      className={`announcement-member-option ${
                        selectedIds.includes(member.id) ? "selected" : ""
                      }`}
                      key={member.id}
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(member.id)}
                        onChange={() => toggleMember(member.id)}
                      />

                      <span className="announcement-member-info">
                        <strong>{member.name}</strong>
                        <small>
                          {member.department || "Club Member"}
                          {member.studyYear
                            ? ` · ${member.studyYear}`
                            : ""}
                        </small>
                      </span>

                      {selectedIds.includes(member.id) && (
                        <IconifyIcon
                          icon="mdi:check-circle"
                          width={19}
                        />
                      )}
                    </label>
                  ))
                ) : (
                  <p className="announcement-no-members">
                    No members found.
                  </p>
                )}
              </div>
            </div>
          )}

          {error && (
            <p className="announcement-error">{error}</p>
          )}

          {success && (
            <p className="announcement-success">{success}</p>
          )}

          <button type="submit" disabled={sending}>
            <IconifyIcon icon="mdi:send" width={18} />
            {sending
              ? "Publishing..."
              : audience === "selected"
                ? `Send to ${selectedIds.length} Members`
                : "Publish Announcement"}
          </button>
        </form>
      )}

      {/* FEEDBACK FOR MEMBERS */}
      {!isAdmin && error && (
        <p className="announcement-error">{error}</p>
      )}

      {!isAdmin && success && (
        <p className="announcement-success">{success}</p>
      )}

      {/* ANNOUNCEMENT FEED */}
      <section className="announcement-feed">
        <div className="announcement-section-title">
          <IconifyIcon icon="mdi:message-badge-outline" width={21} />
          <h2>Latest Updates</h2>
        </div>

        {loading ? (
          <p className="announcement-loading">Loading announcements...</p>
        ) : announcements.length === 0 ? (
          <div className="announcement-empty">
            <IconifyIcon icon="mdi:bullhorn-outline" width={42} />
            <h3>No announcements yet</h3>
            <p>New club updates will appear here.</p>
          </div>
        ) : (
          announcements.map((item) => (
            <article className="announcement-card" key={item.id}>

              <div className="announcement-card-top">
                <span className="announcement-tag">
                  <IconifyIcon icon="mdi:bullhorn" width={15} />
                  {item.audience === "everyone"
                    ? "Everyone"
                    : item.audience === "selected"
                      ? "Selected Members"
                      : "Personal"}
                </span>

                <time>{formatDate(item.createdAt)}</time>
              </div>

              <h3>{item.title}</h3>
              <p>{item.message}</p>

              <div className="announcement-author">
                {item.isSystem ? (
                  <img className="announcement-sender-avatar" src={item.senderAvatar.avatarUrl} alt="" />
                ) : (
                  <MemberAvatar className="announcement-sender-avatar" person={item.senderAvatar} label={item.createdByName} />
                )}
                Posted by {item.createdByName || "Admin"}
              </div>

              {/* ADMIN DELETE / MEMBER HIDE */}
              <div className="announcement-card-actions">
                {isAdmin ? (
                  <button
                    type="button"
                    className="announcement-delete-btn"
                    onClick={() => setConfirmDelete(item)}
                    disabled={deletingId === item.id}
                  >
                    <IconifyIcon
                      icon="mdi:trash-can-outline"
                      width={17}
                    />
                    Delete
                  </button>
                ) : (
                  <button
                    type="button"
                    className="announcement-hide-btn"
                    onClick={() => setConfirmDelete(item)}
                    disabled={deletingId === item.id}
                  >
                    <IconifyIcon
                        icon="mdi:close-circle-outline"
                        width={17}
                    />
                    Clear
                  </button>
                )}
              </div>

            </article>
          ))
        )}
      </section>

      {/* DELETE / HIDE CONFIRMATION MODAL */}
      {confirmDelete && (
        <div
          className="announcement-modal-overlay"
          onClick={() => {
            if (!deletingId) setConfirmDelete(null);
          }}
        >
          <div
            className="announcement-delete-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="announcement-delete-icon">
              <IconifyIcon
                icon={
                  isAdmin
                    ? "mdi:trash-can-outline"
                    : "mdi:eye-off-outline"
                }
                width={27}
              />
            </div>

            <h3>
              {isAdmin
                ? "Delete Announcement?"
                : "Clear Announcement?"}
            </h3>

            <p>
              Are you sure you want to{" "}
              {isAdmin ? "permanently delete" : "hide"}
              <strong> "{confirmDelete.title}"</strong>?

              {isAdmin
                ? " This will remove it for all users and cannot be undone."
                : " This will only clear it from your account. Other members will still see it."}
            </p>

            <div className="announcement-delete-actions">
              <button
                type="button"
                className="announcement-cancel-btn"
                onClick={() => setConfirmDelete(null)}
                disabled={deletingId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  isAdmin
                    ? "announcement-confirm-delete-btn"
                    : "announcement-confirm-hide-btn"
                }
                onClick={isAdmin ? handleDelete : handleHide}
                disabled={deletingId !== null}
              >
                <IconifyIcon
                  icon={
                    isAdmin
                      ? "mdi:trash-can-outline"
                      : "mdi:eye-off-outline"
                  }
                  width={17}
                />

                {deletingId
                  ? "Please wait..."
                  : isAdmin
                    ? "Yes, Delete"
                    : "Yes, Clear"}
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}
