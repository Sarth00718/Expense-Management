import React from 'react';
import { ArrowUp, ArrowDown, RotateCcw } from 'lucide-react';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'travel', label: 'Travel' },
  { value: 'food', label: 'Food & Dining' },
  { value: 'office_supplies', label: 'Office Supplies' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'other', label: 'Other' }
];

const STATUSES = [
  { value: '', label: 'All Statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' }
];

const SORT_OPTIONS = [
  { value: 'date', label: 'Date' },
  { value: 'amount', label: 'Amount' },
  { value: 'status', label: 'Status' }
];

const fieldClass =
  'w-full px-3 py-2 bg-secondary border border-line rounded-lg text-sm text-text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors';

const ExpenseFilters = ({ filters, onFilterChange, onReset }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({ ...filters, [name]: value });
  };

  return (
    <div className="panel rounded-xl p-4 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div>
          <label htmlFor="category" className="block text-xs font-medium text-text-secondary mb-1.5">
            Category
          </label>
          <select
            id="category"
            name="category"
            value={filters.category || ''}
            onChange={handleChange}
            className={fieldClass}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="status" className="block text-xs font-medium text-text-secondary mb-1.5">
            Status
          </label>
          <select
            id="status"
            name="status"
            value={filters.status || ''}
            onChange={handleChange}
            className={fieldClass}
          >
            {STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="startDate" className="block text-xs font-medium text-text-secondary mb-1.5">
            Start Date
          </label>
          <input
            type="date"
            id="startDate"
            name="startDate"
            value={filters.startDate || ''}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="endDate" className="block text-xs font-medium text-text-secondary mb-1.5">
            End Date
          </label>
          <input
            type="date"
            id="endDate"
            name="endDate"
            value={filters.endDate || ''}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="sortBy" className="block text-xs font-medium text-text-secondary mb-1.5">
            Sort By
          </label>
          <div className="flex gap-1.5">
            <select
              id="sortBy"
              name="sortBy"
              value={filters.sortBy || 'date'}
              onChange={handleChange}
              className={`flex-1 ${fieldClass}`}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                onFilterChange({
                  ...filters,
                  order: filters.order === 'asc' ? 'desc' : 'asc'
                })
              }
              className="px-2.5 py-2 bg-secondary border border-line rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-muted transition-colors"
              title={filters.order === 'asc' ? 'Ascending' : 'Descending'}
              aria-label="Toggle sort direction"
            >
              {filters.order === 'asc' ? <ArrowUp size={15} /> : <ArrowDown size={15} />}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-line flex justify-end">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary"
        >
          <RotateCcw size={13} />
          Reset filters
        </button>
      </div>
    </div>
  );
};

export default ExpenseFilters;
