import { FC, ReactElement, useMemo, useCallback } from 'react';

interface IProfileTabsProps {
  type: string;
  setType?: (type: string) => void;
}

interface TabConfig {
  key: string;
  label: string;
  icon: string;
}

const ProfileTabs: FC<IProfileTabsProps> = ({ type, setType }): ReactElement => {
  // Memoize tabs configuration to prevent re-creation on every render
  const tabs: TabConfig[] = useMemo(() => [
    { key: 'Overview', label: 'Përmbledhje', icon: '👤' },
    { key: 'Active Gigs', label: 'Oferta Aktive', icon: '💼' },
    { key: 'Ratings & Reviews', label: 'Vlerësime & Recensione', icon: '⭐' }
  ], []);

  // Memoize current tab to avoid repeated find operations
  const currentTab = useMemo(() => 
    tabs.find(tab => tab.key === type) || tabs[0], 
    [tabs, type]
  );

  // Memoize dropdown values to prevent array recreation

  // Optimize tab selection handler with useCallback
  const handleTabSelect = useCallback((selectedKey: string) => {
    if (setType && selectedKey !== type) {
      setType(selectedKey);
    }
  }, [setType, type]);

  // Optimize dropdown selection handler
  const handleDropdownSelect = useCallback((value: string) => {
    const selectedTab = tabs.find(tab => tab.label === value);
    if (selectedTab) {
      handleTabSelect(selectedTab.key);
    }
  }, [tabs, handleTabSelect]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Mobile Dropdown - Enhanced Fiverr Style */}
      <div className="block sm:hidden">
        <div className="bg-white rounded-xl border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 backdrop-blur-sm">
          <div className="p-1">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 border border-green-100">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center shadow-sm">
                  <span className="text-white text-sm">{currentTab.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <select
                    value={currentTab.label}
                    onChange={(e) => handleDropdownSelect(e.target.value)}
                    className="w-full bg-transparent border-none text-gray-800 font-medium text-sm focus:outline-none focus:ring-0 cursor-pointer"
                    aria-label="Zgjidhni një tab"
                  >
                    {tabs.map((tab) => (
                      <option key={tab.key} value={tab.label}>
                        {tab.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex-shrink-0">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Tabs - Enhanced Fiverr Style */}
      <div className="hidden sm:block">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden backdrop-blur-sm">
          <div className="bg-gradient-to-r from-gray-50 via-white to-gray-50 p-1">
            <nav className="flex bg-white rounded-xl overflow-hidden" aria-label="Navigimi i profilit">
              {tabs.map((tab, index) => {
                const isActive = type === tab.key;
                const isLast = index === tabs.length - 1;
                
                return (
                  <button
                    key={tab.key}
                    onClick={() => handleTabSelect(tab.key)}
                    className={`
                      group relative flex-1 px-6 py-4 text-sm font-semibold transition-all duration-300 transform
                      ${isActive
                        ? 'text-white bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg scale-[1.02] z-10'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 hover:scale-[1.01]'
                      }
                      ${!isLast ? 'border-r border-gray-100' : ''}
                      focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-50 rounded-lg mx-0.5
                    `}
                    aria-pressed={isActive}
                    aria-label={`Kalo te ${tab.label}`}
                  >
                    <div className="flex items-center justify-center space-x-3">
                      <div className={`
                        flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-300
                        ${isActive 
                          ? 'bg-white bg-opacity-20 shadow-sm' 
                          : 'group-hover:bg-green-100 group-hover:scale-110'
                        }
                      `}>
                        <span className={`text-base transition-all duration-300 ${
                          isActive ? 'filter brightness-110' : 'group-hover:scale-110'
                        }`}>
                          {tab.icon}
                        </span>
                      </div>
                      <span className="font-medium tracking-wide">
                        {tab.label}
                      </span>
                    </div>
                    
                    {/* Enhanced active indicator with glow effect */}
                    {isActive && (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-500 rounded-lg opacity-20 blur-sm"></div>
                        <div className="absolute bottom-0 left-2 right-2 h-1 bg-gradient-to-r from-green-300 to-emerald-400 rounded-full shadow-lg"></div>
                      </>
                    )}
                    
                    {/* Hover glow effect */}
                    {!isActive && (
                      <div className="absolute inset-0 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileTabs;