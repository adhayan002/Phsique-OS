import React, { createContext, useContext, useState } from 'react';
import { cn } from '../../utils/classNames';

const TabsContext = createContext(null);

export function Tabs({ defaultValue, value, onValueChange, className, children, ...props }) {
  const [activeTab, setActiveTab] = useState(defaultValue);
  const currentTab = value !== undefined ? value : activeTab;

  const changeTab = (val) => {
    if (value === undefined) {
      setActiveTab(val);
    }
    if (onValueChange) {
      onValueChange(val);
    }
  };

  return (
    <TabsContext.Provider value={{ activeTab: currentTab, setActiveTab: changeTab }}>
      <div className={cn('flex flex-col space-y-4', className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'inline-flex items-center justify-start rounded-xl bg-white/5 border border-white/10 p-1 text-zinc-400',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({ value, className, children, ...props }) {
  const context = useContext(TabsContext);
  const isActive = context?.activeTab === value;

  return (
    <button
      type="button"
      onClick={() => context?.setActiveTab(value)}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold font-sans transition-all duration-200 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
        isActive
          ? 'bg-[#9b51e0] text-white shadow-md shadow-purple-500/20 font-bold scale-[1.02]'
          : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, className, children, ...props }) {
  const context = useContext(TabsContext);
  if (context?.activeTab !== value) return null;

  return (
    <div
      className={cn(
        'mt-2 focus-visible:outline-none animate-in fade-in-50 duration-200',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
