export type TabId = 'today' | 'lessons' | 'puzzles' | 'play'

interface TabBarProps {
  active: TabId
  onChange: (tab: TabId) => void
}

const TABS: { id: TabId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'puzzles', label: 'Puzzles' },
  { id: 'play', label: 'Play' },
]

function TabIcon({ id }: { id: TabId }) {
  switch (id) {
    case 'today':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1v-8.5Z" />
        </svg>
      )
    case 'lessons':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 21.5v-16Zm16 0A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 1.5v-16Z" />
        </svg>
      )
    case 'puzzles':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3 4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-8-6Zm0 4 4.5 3.4V17h-9v-6.6L12 7Z" />
        </svg>
      )
    case 'play':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 4h12v2.5l-2.5 3.5L17 17H7l1.5-7L6 6.5V4Zm-1 15h14v2H5v-2Z" />
        </svg>
      )
  }
}

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <nav className="tab-bar" aria-label="Primary navigation">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`tab-btn${active === tab.id ? ' tab-btn-active' : ''}`}
          onClick={() => onChange(tab.id)}
          aria-current={active === tab.id ? 'page' : undefined}
        >
          <TabIcon id={tab.id} />
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
