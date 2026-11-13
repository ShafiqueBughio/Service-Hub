
"use client";

import React from "react";

const SwitchNavigation = ({
  tabs = [],
  activeTab,
  handleTabChange,
}) => {
  const activeIndex = tabs.findIndex(
    (tab) => tab.key === activeTab
  );

  return (
    <div className="relative flex w-full border-b border-gray-200">

      {/* Navigation Items */}
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;

        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleTabChange(tab.key)}
            className={`
              relative flex-1 px-4 py-3 text-base font-medium
              transition-colors duration-200 cursor-pointer
              ${
                isActive
                  ? "text-gray-900"
                  : "text-gray-400 hover:text-gray-600"
              }
            `}
          >
            {tab.label}
          </button>
        );
      })}

      {/* Animated Active Indicator */}
      {activeIndex !== -1 && tabs.length > 0 && (
        <span
          className="absolute bottom-0 left-0 h-[2px] bg-secondary rounded-full transition-transform duration-300 ease-in-out"
          style={{
            width: `${100 / tabs.length}%`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
      )}

    </div>
  );
};

export default SwitchNavigation;
