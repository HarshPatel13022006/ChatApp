import { useRef } from "react";
import "./header.css";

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

export default function Header({ selectedUser, onlineUsers, onOpenOptions, isMobile, onOpenSidebar }) {
  const isOnline = onlineUsers.includes(selectedUser._id);
  const btnRef = useRef(null);

  const handleClick = () => {
    const rect = btnRef.current.getBoundingClientRect();
    onOpenOptions({
      x: window.innerWidth - rect.right,
      y: rect.bottom + 6
    });
  };

  return (
    <div className="header-bar">
      <div className="header-left">
        {/* Hamburger — mobile only */}
        {isMobile && (
          <button className="header-hamburger" onClick={onOpenSidebar}>
            ☰
          </button>
        )}

        <div
          className="header-avatar"
          style={{ background: getAvatarColor(selectedUser.username) }}
        >
          {getInitials(selectedUser.username)}
        </div>

        <div className="header-person">
          <p className="header-name">{formatDisplayName(selectedUser.username)}</p>
          <p className={`header-status ${isOnline ? "online" : ""}`}>
            {isOnline ? "Online" : "Offline"}
          </p>
        </div>
      </div>

      <button
        ref={btnRef}
        onClick={handleClick}
        title="Chat options"
        className="header-options-btn"
      >
        ⋮
      </button>
    </div>
  );
}