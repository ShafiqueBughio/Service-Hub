"use client"
import React, { useState } from 'react';
import { MdClose } from 'react-icons/md';
import { IoAdd } from 'react-icons/io5';

// ─── Job type radio ───────────────────────────────────────────────────────────
const JobTypeRadio = ({ value, onChange }) => {
  const types = [
    { value: 'REGULAR', label: 'Regular Bid' },
    { value: 'LIVE',    label: 'Live Auction' },
  ];
  return (
    <div className="flex items-center gap-6">
      {types.map((t) => (
        <button
          key={t.value}
          type="button"
          onClick={() => onChange(value === t.value ? '' : t.value)}
          className="flex items-center gap-2 cursor-pointer"
        >
          <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors
            ${value === t.value ? 'border-primary' : 'border-gray-300'}`}>
            {value === t.value && <span className="w-2.5 h-2.5 rounded-full bg-primary" />}
          </span>
          <span className={`text-sm font-medium ${value === t.value ? 'text-primary' : 'text-gray-600'}`}>
            {t.label}
          </span>
        </button>
      ))}
    </div>
  );
};

// ─── Category tag input ───────────────────────────────────────────────────────
const CategoryTagInput = ({ tags, onTagsChange }) => {
  const [input, setInput] = useState('');

  const add = () => {
    const trimmed = input.trim();
    if (!trimmed || tags.includes(trimmed)) return;
    onTagsChange([...tags, trimmed]);
    setInput('');
  };

  const remove = (tag) => onTagsChange(tags.filter((t) => t !== tag));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
          placeholder="Enter Category"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors"
        />
        <button type="button" onClick={add}
          className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full bg-primary text-white hover:bg-primary/80 cursor-pointer transition-colors">
          <IoAdd size={20} />
        </button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span key={tag} className="flex items-center gap-1 bg-gray-100 text-gray-700 text-sm px-3 py-1 rounded-full">
              {tag}
              <button type="button" onClick={() => remove(tag)}
                className="text-red-400 hover:text-red-600 font-bold leading-none ml-1 cursor-pointer">
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Field label ──────────────────────────────────────────────────────────────
const FieldLabel = ({ children }) => (
  <p className="text-sm font-semibold text-gray-800 mb-2">{children}</p>
);

/**
 * Search Filter Modal for job listing.
 * @param {Function} onClose
 * @param {Function} onApply  — called with { location, categories, min_budget, max_budget, job_type }
 * @param {object}   initial  — pre-filled filter values
 */
const SearchFilterModal = ({ onClose, onApply, initial = {} }) => {
  const [location,   setLocation]   = useState(initial.location   || '');
  const [categories, setCategories] = useState(initial.categories || []);
  const [minBudget,  setMinBudget]  = useState(initial.min_budget || '');
  const [maxBudget,  setMaxBudget]  = useState(initial.max_budget || '');
  const [jobType,    setJobType]    = useState(initial.job_type   || '');

  const handleApply = () => {
    const filters = {};
    if (location.trim())   filters.location   = location.trim();
    if (categories.length) filters.search     = categories.join(' ');
    if (minBudget)         filters.min_budget = Number(minBudget);
    if (maxBudget)         filters.max_budget = Number(maxBudget);
    if (jobType)           filters.job_type   = jobType;
    onApply(filters);
  };

  const handleReset = () => {
    setLocation('');
    setCategories([]);
    setMinBudget('');
    setMaxBudget('');
    setJobType('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col overflow-hidden max-h-[90dvh]">

        {/* Header */}
        <div className="flex items-center justify-center px-5 pt-5 pb-4 border-b border-gray-100 shrink-0 relative">
          <h2 className="text-base font-bold text-gray-900">Search Filter</h2>
          <button type="button" onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors cursor-pointer">
            <MdClose size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">

          {/* Location */}
          <div>
            <FieldLabel>Search by Location</FieldLabel>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter Location"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Category */}
          <div>
            <FieldLabel>Search by Category</FieldLabel>
            <CategoryTagInput tags={categories} onTagsChange={setCategories} />
          </div>

          {/* Budget */}
          <div>
            <FieldLabel>Search by Budget</FieldLabel>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" value={minBudget} onChange={(e) => setMinBudget(e.target.value)}
                placeholder="Min"
                className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors" />
              <input type="number" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)}
                placeholder="Max"
                className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-primary transition-colors" />
            </div>
          </div>

          {/* Job Type */}
          <div>
            <FieldLabel>Search by Job type</FieldLabel>
            <JobTypeRadio value={jobType} onChange={setJobType} />
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 pb-5 pt-3 border-t border-gray-100 shrink-0 flex gap-3">
          <button type="button" onClick={handleReset}
            className="flex-1 py-3 rounded-2xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer">
            Reset
          </button>
          <button type="button" onClick={handleApply}
            className="flex-1 py-3 rounded-2xl text-white text-sm font-semibold bg-primary-gradient hover:opacity-90 transition-opacity cursor-pointer">
            Apply Filter
          </button>
        </div>

      </div>
    </div>
  );
};

export default SearchFilterModal;
