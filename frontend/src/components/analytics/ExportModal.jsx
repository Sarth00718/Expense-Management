import React, { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import Loader from '../common/Loader';
import { exportReport } from '../../services/analyticsService';

const ExportModal = ({ isOpen, onClose }) => {
  const [format, setFormat] = useState('pdf');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleExport = async () => {
    try {
      setLoading(true);
      setError(null);

      const filters = {};
      if (startDate) filters.startDate = startDate;
      if (endDate) filters.endDate = endDate;
      if (category) filters.category = category;
      if (status) filters.status = status;

      const blob = await exportReport(format, filters);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `expense-report-${Date.now()}.${format === 'excel' ? 'xlsx' : format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setTimeout(() => {
        onClose();
        setStartDate('');
        setEndDate('');
        setCategory('');
        setStatus('');
      }, 400);
    } catch (err) {
      console.error('Export error:', err);
      setError(err.response?.data?.error?.message || 'Failed to export report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setError(null);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Export Report" size="sm">
      <div className="space-y-4">
        {/* Format Selection */}
        <div>
          <label className="block text-text-primary text-sm font-medium mb-2">
            Export Format
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 'pdf', label: 'PDF' },
              { value: 'excel', label: 'Excel' },
              { value: 'csv', label: 'CSV' }
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                disabled={loading}
                onClick={() => setFormat(item.value)}
                className={`py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${
                  format === item.value
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-line bg-secondary text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Start Date"
            type="date"
            name="export-start-date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            disabled={loading}
          />
          <Input
            label="End Date"
            type="date"
            name="export-end-date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            disabled={loading}
          />
        </div>

        {/* Filters */}
        <Select
          label="Category (Optional)"
          name="export-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          disabled={loading}
          placeholder="All Categories"
          options={[
            { value: '', label: 'All Categories' },
            { value: 'travel', label: 'Travel' },
            { value: 'food', label: 'Food' },
            { value: 'office_supplies', label: 'Office Supplies' },
            { value: 'entertainment', label: 'Entertainment' },
            { value: 'utilities', label: 'Utilities' },
            { value: 'other', label: 'Other' }
          ]}
        />

        <Select
          label="Status (Optional)"
          name="export-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          disabled={loading}
          placeholder="All Statuses"
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'draft', label: 'Draft' },
            { value: 'pending', label: 'Pending' },
            { value: 'approved', label: 'Approved' },
            { value: 'rejected', label: 'Rejected' }
          ]}
        />

        {error && (
          <div className="p-3 bg-error/10 border border-error/20 rounded-lg">
            <p className="text-error text-sm">{error}</p>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2 border-t border-line">
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={loading} className="min-w-[120px]">
            {loading ? (
              <>
                <Loader size="sm" />
                <span>Exporting...</span>
              </>
            ) : (
              `Export ${format.toUpperCase()}`
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ExportModal;
