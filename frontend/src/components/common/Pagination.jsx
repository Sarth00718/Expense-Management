import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  hasNextPage,
  hasPrevPage,
  totalItems,
  itemsPerPage
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-line">
      <div className="text-sm text-text-secondary">
        Showing <span className="text-text-primary font-medium">{startItem}</span> to{' '}
        <span className="text-text-primary font-medium">{endItem}</span> of{' '}
        <span className="text-text-primary font-medium">{totalItems}</span> results
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!hasPrevPage}
          aria-label="Previous page"
          className={`p-2 rounded-lg border text-sm transition-colors ${
            hasPrevPage
              ? 'border-line bg-secondary text-text-primary hover:bg-surface-muted'
              : 'border-line bg-secondary text-text-secondary/40 cursor-not-allowed'
          }`}
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex items-center gap-1">
          {getPageNumbers().map((page, index) =>
            page === '...' ? (
              <span key={`ellipsis-${index}`} className="px-2 py-1.5 text-sm text-text-secondary">
                ...
              </span>
            ) : (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`min-w-[36px] h-9 px-3 rounded-lg border text-sm font-medium transition-colors ${
                  page === currentPage
                    ? 'bg-accent border-accent text-white shadow-sm'
                    : 'border-line bg-secondary text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                }`}
              >
                {page}
              </button>
            )
          )}
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!hasNextPage}
          aria-label="Next page"
          className={`p-2 rounded-lg border text-sm transition-colors ${
            hasNextPage
              ? 'border-line bg-secondary text-text-primary hover:bg-surface-muted'
              : 'border-line bg-secondary text-text-secondary/40 cursor-not-allowed'
          }`}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
