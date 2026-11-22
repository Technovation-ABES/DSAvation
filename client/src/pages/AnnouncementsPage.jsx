
import { useEffect, useState } from "react";
import { Icon as IconifyIcon } from "@iconify/react";
import { api } from "../api/client.js";
import "./AnnouncementsPage.css";
export function AnnouncementsPage({ account, isAdmin }) {
  const [announcements, setAnnouncements] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("everyone");
  const [recipientId, setRecipientId] = useState("");

  async function loadAnnouncements() {
    try {
      setLoading(true);
      setError("");

      const result = await api("/announcements");
      setAnnouncements(result.announcements || []);

      if (isAdmin) {
        const memberResult = await api("/members");
        setMembers(memberResult.members || []);
      }
    } catch (err) {
      setError(err.message || "Failed to load announcements.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnnouncements();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (audience === "individual" && !recipientId) {
      setError("Please select a member.");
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
          recipientId: audience === "individual" ? recipientId : "",
        },
      });

      setTitle("");
      setMessage("");
      setAudience("everyone");
      setRecipientId("");
      setSuccess("Announcement published successfully!");

      await loadAnnouncements();
    } catch (err) {
      setError(err.message || "Failed to publish announcement.");
    } finally {
      setSending(false);
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <main className="announcements-page">
      <div className="announcements-header">
        <div>
          <span className="announcements-eyebrow">DSAVATION • COMMUNICATION</span>
          <h1>Announcements</h1>
          <p>Stay updated with the latest club announcements.</p>
        </div>

        <div className="announcement-count">
          <IconifyIcon icon="mdi:bullhorn-outline" width={22} />
          <span>{announcements.length} Updates</span>
        </div>
      </div>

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
            onChange={(e) => setAudience(e.target.value)}
          >
            <option value="everyone">Everyone</option>
            <option value="individual">Particular Member</option>
          </select>

          {audience === "individual" && (
            <>
              <label>Select Member</label>
              <select
                value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)}
                required
              >
                <option value="">Choose a member</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </>
          )}

          {error && <p className="announcement-error">{error}</p>}
          {success && <p className="announcement-success">{success}</p>}

          <button type="submit" disabled={sending}>
            <IconifyIcon icon="mdi:send" width={18} />
            {sending ? "Publishing..." : "Publish Announcement"}
          </button>
        </form>
      )}

      {!isAdmin && error && (
        <p className="announcement-error">{error}</p>
      )}

      <section className="announcement-feed">
        <div className="announcement-section-title">
          <IconifyIcon icon="mdi:message-badge-outline" width={21} />
          <h2>Latest Updates</h2>
        </div>

        {loading ? (
          <p>Loading announcements...</p>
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
                  {item.audience === "everyone" ? "Everyone" : "Personal"}
                </span>
                <time>{formatDate(item.createdAt)}</time>
              </div>

              <h3>{item.title}</h3>
              <p>{item.message}</p>

              <div className="announcement-author">
                <IconifyIcon icon="mdi:account-circle-outline" width={18} />
                Posted by {item.createdByName || "Admin"}
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
