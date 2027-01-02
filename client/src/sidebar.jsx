import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";
import { socket } from "./socket";
import ConfirmDialog from "./confirmDialogue";
import "./sidebar.css";

const AVATAR_COLORS = [
  "#e45756", "#e58b50", "#d6a94f", "#65a66a", "#45a69d",
  "#4e91c8", "#6575c7", "#7a68a9", "#a56bb5", "#c66c92"
];

const getAvatarColor = (name = "") => {
  const firstWord = name.trim().split(/[_\s]+/)[0] || "";
  const letter = firstWord.charAt(0).toUpperCase();
  if (!letter) return AVATAR_COLORS[0];

  const index = letter.charCodeAt(0) - 65;
  return AVATAR_COLORS[index >= 0 ? index % AVATAR_COLORS.length : 0];
};

const getInitials = (name = "") => {
  const words = name.trim().split(/[_\s]+/).filter(Boolean);
  if (!words.length) return "";

  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
};

const formatDisplayName = (username = "") =>
  username
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");

export default function Sidebar({
  contacts, setContacts, selectedUser, onSelectUser, onlineUsers, me,
  width, onResizeStart, isMobile, isOpen, onClose
}) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery]     = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching]     = useState(false);
  const [requestError, setRequestError]   = useState("");
  const [sentIds, setSentIds]             = useState([]);
  const [directoryUsers, setDirectoryUsers] = useState([]);
  const [inboxCount, setInboxCount]       = useState(0);
  const searchTimeout                     = useRef(null);
  const searchRef                         = useRef(null);
  const [confirmInvite, setConfirmInvite] = useState(null);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const fetchInboxCount = useCallback(async () => {
    try {
      const res = await api.get(`/api/requests/count/${me._id}`);
      setInboxCount(res.data.count);
    } catch {}
  }, [me._id]);

  useEffect(() => {
    fetchInboxCount();
    socket.on("new-request", () => fetchInboxCount());
    return () => socket.off("new-request");
  }, [fetchInboxCount]);

  useEffect(() => {
    if (!me?._id) return;

    api.get(`/api/contacts/directory/${me._id}`)
      .then((res) => setDirectoryUsers(res.data))
      .catch((err) => {
        console.error("Failed to load available users:", err);
        setDirectoryUsers([]);
      });
  }, [me?._id]);

  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchResults([]);
        setSearchQuery("");
        setRequestError("");
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSearch = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    setRequestError("");

    if (!q.trim()) { setSearchResults([]); return; }

    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await api.get(`/api/contacts/search/${me._id}/${q.trim()}`);
        setSearchResults(res.data);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  };

  const sendRequest = async (user) => {
    setRequestError("");
    try {
      await api.post("/api/requests/send", {
        senderId: me._id,
        receiverId: user._id
      });
      setSentIds(prev => [...prev, user._id]);
      socket.emit("send-request", { receiverId: user._id });
      setSearchResults(prev => prev.filter(u => u._id !== user._id));
      setDirectoryUsers(prev => prev.map((u) =>
        u._id === user._id ? { ...u, relationship: "sent" } : u
      ));
    } catch (err) {
      setRequestError(err.response?.data?.error || "Failed to send request");
    }
  };

  const logout = () => {
    localStorage.clear();
    socket.disconnect();
    navigate("/login");
  };

  const handleSelectAndClose = (user) => {
    onSelectUser(user);
    if (isMobile) onClose();
  };

  const sidebarClass = isMobile
    ? `sidebar mobile ${isOpen ? "open" : "closed"}`
    : "sidebar";

  return (
    <div className={sidebarClass} style={!isMobile ? { width } : undefined}>

      <div className="sidebar-brand">
        <div className="sidebar-brand-mark"><span /></div>
        <span>ChatApp</span>
      </div>

      {isMobile && (
        <div className="sidebar-mobile-close-row">
          <button className="sidebar-mobile-close-btn" onClick={onClose}>✕</button>
        </div>
      )}

      {/* Profile Header */}
      <div className="sidebar-profile">
        <div>
          <p className="sidebar-profile-label">LOGGED IN AS</p>
          <p className="sidebar-profile-name">{formatDisplayName(me.username)}</p>
        </div>

        <button
          className="sidebar-inbox-btn"
          onClick={() => navigate("/inbox")}
          title="Request Inbox"
        >
          Inbox
          {inboxCount > 0 && (
            <span className="sidebar-inbox-badge">
              {inboxCount > 9 ? "9+" : inboxCount}
            </span>
          )}
        </button>
      </div>

      {/* Search Bar */}
      <div ref={searchRef} className="sidebar-search-wrapper">
        <div className="sidebar-search-input-wrapper">
          <input
            className="sidebar-search-input"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search people..."
          />
          {searchQuery && (
            <span
              className="sidebar-search-clear"
              onClick={() => { setSearchQuery(""); setSearchResults([]); setRequestError(""); }}
            >
              Clear
            </span>
          )}
        </div>

        {(searchResults.length > 0 || isSearching || (searchQuery && !isSearching)) && (
          <div className="sidebar-search-dropdown">
            {isSearching && (
              <p className="sidebar-search-message">Searching...</p>
            )}
            {!isSearching && searchResults.length === 0 && searchQuery && (
              <p className="sidebar-search-message">No users found</p>
            )}
            {searchResults.map(u => (
              <div key={u._id} className="sidebar-search-result">
                <div
                  className="sidebar-search-result-avatar"
                  style={{ background: getAvatarColor(u.username) }}
                >
                  {getInitials(u.username)}
                </div>
                <span className="sidebar-search-result-name">{formatDisplayName(u.username)}</span>

                {sentIds.includes(u._id) ? (
                  <span className="sidebar-sent-label">✓ Sent</span>
                ) : (
                  <button className="sidebar-invite-btn" onClick={() => setConfirmInvite(u)}>
                    Invite
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {requestError && <p className="sidebar-request-error">{requestError}</p>}
      </div>

      <div className="sidebar-chats-label">
        <span>People on ChatApp</span>
        <span>{directoryUsers.length} people</span>
      </div>

      <div className="sidebar-contact-list">
        {directoryUsers.map(u => (
          <div
            key={u._id}
            onClick={() => u.relationship === "contact" && handleSelectAndClose(u)}
            className={`sidebar-contact-row ${u.relationship !== "contact" ? "available" : ""} ${selectedUser?._id === u._id ? "selected" : ""}`}
          >
            <div
              className="sidebar-contact-avatar"
              style={{ background: getAvatarColor(u.username) }}
            >
              {getInitials(u.username)}
              {u.relationship === "contact" && (
                <div className={`sidebar-contact-status-dot ${onlineUsers.includes(u._id) ? "online" : "offline"}`} />
              )}
            </div>

            <div className="sidebar-contact-info">
              <p className="sidebar-contact-name">{formatDisplayName(u.username)}</p>
              <p className={`sidebar-contact-status-text ${u.relationship === "contact" && onlineUsers.includes(u._id) ? "online" : "offline"}`}>
                {u.relationship === "contact"
                  ? (onlineUsers.includes(u._id) ? "Online" : "Offline")
                  : u.relationship === "sent"
                    ? "Invite sent"
                    : u.relationship === "received"
                      ? "Invite received"
                      : "Available"}
              </p>
            </div>

            {u.relationship === "contact" ? (
              <button
                className="sidebar-remove-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectAndClose(u);
                }}
                title="Open chat"
              >
                View
              </button>
            ) : u.relationship === "none" ? (
              <button
                className="sidebar-remove-btn sidebar-directory-invite-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmInvite(u);
                }}
              >
                Invite
              </button>
            ) : (
              <span className="sidebar-directory-status">
                {u.relationship === "sent" ? "Sent" : "Received"}
              </span>
            )}
          </div>
        ))}
      </div>

      <button className="sidebar-logout-btn" onClick={() => setConfirmLogout(true)}>
        Logout
      </button>

      {/* Resize handle — desktop only */}
      {!isMobile && (
        <div className="sidebar-resize-handle" onMouseDown={onResizeStart} />
      )}

      {/* Confirm: send invite */}
      {confirmInvite && (
        <ConfirmDialog
          title="Send chat invite?"
          message={`Do you want to send a chat invite to ${formatDisplayName(confirmInvite.username)}?`}
          confirmLabel="Send Invite"
          onConfirm={() => {
            sendRequest(confirmInvite);
            setConfirmInvite(null);
          }}
          onCancel={() => setConfirmInvite(null)}
        />
      )}

      {/* Confirm: logout */}
      {confirmLogout && (
        <ConfirmDialog
          title="Log out?"
          message="Do you want to log out of your account?"
          confirmLabel="Log out"
          danger
          onConfirm={logout}
          onCancel={() => setConfirmLogout(false)}
        />
      )}
    </div>
  );
}