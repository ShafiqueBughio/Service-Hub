"use client"
import React from 'react';
import { MdSearch } from 'react-icons/md';
import { BsSliders } from 'react-icons/bs';

/**
 * Reusable search bar.
 *
 * @param {string}   value        — controlled input value
 * @param {Function} onChange     — called with new string value
 * @param {string}   placeholder
 * @param {boolean}  filter       — if true, shows filter icon on the right
 * @param {Function} onFilterClick — called when filter icon is clicked
 */
const ProjectSearchBar = ({
  value,
  onChange,
  placeholder = 'Search projects...',
  filter = false,
  onFilterClick,
}) => (
  <div className="relative w-full">
    <MdSearch
      size={20}
      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
    />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full bg-white border border-gray-200 rounded-2xl pl-11 py-3 text-sm outline-none
        focus:border-primary transition-colors shadow-sm placeholder:text-gray-400
        ${filter ? 'pr-12' : 'pr-4'}`}
    />
    {filter && (
      <button
        type="button"
        onClick={onFilterClick}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition-colors cursor-pointer"
        aria-label="Open filter"
      >
        <BsSliders size={18} />
      </button>
    )}
  </div>
);

export default ProjectSearchBar;
