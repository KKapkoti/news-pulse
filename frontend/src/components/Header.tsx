export default function Header() {
  return (
    <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 sticky top-0 z-40">
      <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center gap-3">
        {/* Logo */}
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-label="News Pulse logo">
          <circle cx="14" cy="14" r="13" stroke="#01696f" strokeWidth="2"/>
          <path d="M7 14h4l2-5 3 10 2-5h3" stroke="#01696f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span className="font-semibold text-lg tracking-tight text-gray-900 dark:text-gray-100">
          News<span className="text-[#01696f]">Pulse</span>
        </span>
        <span className="text-xs text-gray-400 font-mono hidden sm:inline ml-1">
          topic-clustered timeline
        </span>
      </div>
    </header>
  );
}
