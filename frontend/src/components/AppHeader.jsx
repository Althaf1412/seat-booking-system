function AppHeader() {
  return (
    <header className="app-header">
      <div className="header-inner">
        <span className="header-mark" aria-hidden="true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 18v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5" />
            <path d="M6 11V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" />
            <path d="M3 18h18" />
            <path d="M7 18v2" />
            <path d="M17 18v2" />
          </svg>
        </span>

        <span className="header-title">Seat Booking</span>
      </div>
    </header>
  );
}

export default AppHeader;