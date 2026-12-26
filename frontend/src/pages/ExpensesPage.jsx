import React, { useState } from 'react';
import { Plus, X, Zap, AlertTriangle, Check, CheckCircle2 } from 'lucide-react';
import Receipt from '../components/common/Receipt';
import { useAuth } from '../context/AuthContext';
import ExpenseForm from '../components/expenses/ExpenseForm';
import ExpenseList from '../components/expenses/ExpenseList';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { overrideApproval } from '../services/approvalService';

const ExpensesPage = () => {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [viewingExpense, setViewingExpense] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [overrideComment, setOverrideComment] = useState('');
  const [overrideLoading, setOverrideLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState(null);

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingExpense(null);
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setShowForm(true);
    setViewingExpense(null);
  };

  const handleView = (expense) => {
    setViewingExpense(expense);
    setShowForm(false);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingExpense(null);
  };

  const handleCreateNew = () => {
    setEditingExpense(null);
    setShowForm(true);
    setViewingExpense(null);
  };

  const handleCloseDetail = () => {
    setViewingExpense(null);
  };

  const handleOverride = () => {
    setOverrideComment('');
    setOverrideModalOpen(true);
  };

  const handleConfirmOverride = async () => {
    try {
      setOverrideLoading(true);
      setError(null);

      await overrideApproval(viewingExpense._id, overrideComment);
      setSuccessMessage('Expense approved by admin override.');

      setOverrideModalOpen(false);
      setViewingExpense(null);
      setOverrideComment('');
      setRefreshTrigger((prev) => prev + 1);

      setTimeout(() => setSuccessMessage(''), 3500);
    } catch (err) {
      console.error('Error processing override:', err);
      setError(err.response?.data?.error?.message || 'Failed to override approval');
    } finally {
      setOverrideLoading(false);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

  const formatCurrency = (amount, currency) => `${currency} ${Number(amount).toFixed(2)}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Expenses</h1>
          <p className="text-sm text-text-secondary mt-1">
            Submit claims and track their approval status
          </p>
        </div>

        {!showForm && !viewingExpense && (
          <Button onClick={handleCreateNew}>
            <Plus size={16} />
            New Expense
          </Button>
        )}
      </div>

      {/* Success Message */}
      {successMessage && !showForm && !viewingExpense && (
        <div className="flex items-center gap-2.5 bg-success/10 border border-success/20 text-success px-4 py-3 rounded-lg text-sm animate-fade-in">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Message */}
      {error && !showForm && !viewingExpense && (
        <div className="flex items-center gap-2.5 bg-error/10 border border-error/20 text-error px-4 py-3 rounded-lg text-sm">
          <AlertTriangle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Expense Form */}
      {showForm && (
        <div className="panel rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-line">
            <h2 className="text-lg font-semibold text-text-primary">
              {editingExpense ? 'Edit Expense' : 'Create New Expense'}
            </h2>
            <button
              onClick={handleCancel}
              aria-label="Close form"
              className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-muted"
            >
              <X size={18} />
            </button>
          </div>
          <ExpenseForm
            expense={editingExpense}
            onSuccess={handleFormSuccess}
            onCancel={handleCancel}
          />
        </div>
      )}

      {/* Expense Detail View */}
      {viewingExpense && (
        <div className="panel rounded-xl p-5 sm:p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-line">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-lg font-semibold text-text-primary truncate">
                  {viewingExpense.description}
                </h2>
                <Badge variant={viewingExpense.status} size="sm" className="capitalize">
                  {viewingExpense.status}
                </Badge>
              </div>
              <p className="text-xs text-text-secondary mt-1 capitalize">
                {viewingExpense.category.replace(/_/g, ' ')} · {formatDate(viewingExpense.date)}
              </p>
            </div>
            <button
              onClick={handleCloseDetail}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-muted shrink-0"
            >
              <X size={15} />
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-surface-muted/60 border border-line">
              <p className="text-[11px] font-medium uppercase tracking-wider text-text-secondary mb-1">
                Amount
              </p>
              <p className="text-xl font-semibold text-text-primary tabular-nums">
                {formatCurrency(viewingExpense.amount, viewingExpense.currency)}
              </p>
              {viewingExpense.convertedAmount && viewingExpense.currency !== 'USD' && (
                <p className="text-xs text-text-secondary mt-0.5 tabular-nums">
                  ≈ {formatCurrency(viewingExpense.convertedAmount, 'USD')}
                </p>
              )}
            </div>

            <div className="p-4 rounded-lg bg-surface-muted/60 border border-line">
              <p className="text-[11px] font-medium uppercase tracking-wider text-text-secondary mb-1">
                Category
              </p>
              <p className="text-sm font-medium text-text-primary capitalize">
                {viewingExpense.category.replace(/_/g, ' ')}
              </p>
            </div>

            <div className="p-4 rounded-lg bg-surface-muted/60 border border-line">
              <p className="text-[11px] font-medium uppercase tracking-wider text-text-secondary mb-1">
                Expense Date
              </p>
              <p className="text-sm font-medium text-text-primary">
                {formatDate(viewingExpense.date)}
              </p>
            </div>
          </div>

          {/* Receipt */}
          {viewingExpense.receiptUrl && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">
                Receipt
              </p>
              <div className="rounded-lg overflow-hidden border border-line bg-surface-muted/40">
                <Receipt path={viewingExpense.receiptUrl} />
              </div>
            </div>
          )}

          {/* OCR Data */}
          {viewingExpense.ocrData && viewingExpense.ocrData.vendor && (
            <div className="bg-surface-muted/60 border border-line rounded-lg p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-text-secondary mb-2">
                Extracted Receipt Data
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                <p className="text-text-secondary">
                  Vendor: <span className="text-text-primary font-medium">{viewingExpense.ocrData.vendor}</span>
                </p>
                {viewingExpense.ocrData.confidence && (
                  <p className="text-text-secondary">
                    Confidence:{' '}
                    <span className="text-text-primary font-medium">
                      {Math.round(viewingExpense.ocrData.confidence * 100)}%
                    </span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Approval History */}
          {viewingExpense.approvalHistory && viewingExpense.approvalHistory.length > 0 && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-text-secondary mb-3">
                Approval History
              </p>
              <div className="space-y-2.5">
                {viewingExpense.approvalHistory.map((history, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3.5 rounded-lg border border-line bg-surface-muted/40"
                  >
                    <div
                      className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center ${
                        history.action === 'approved'
                          ? 'bg-success/10 text-success'
                          : 'bg-error/10 text-error'
                      }`}
                    >
                      {history.action === 'approved' ? <Check size={14} /> : <X size={14} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary">
                        {history.approverId?.firstName} {history.approverId?.lastName}
                      </p>
                      <p className="text-xs text-text-secondary capitalize">
                        {history.action} on {formatDate(history.timestamp)}
                      </p>
                      {history.comment && (
                        <p className="text-xs text-text-primary mt-1.5 italic">
                          &ldquo;{history.comment}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          {(viewingExpense.status === 'draft' || (user?.role === 'admin' && viewingExpense.status === 'pending')) && (
            <div className="flex flex-wrap gap-2.5 pt-4 border-t border-line justify-end">
              {viewingExpense.status === 'draft' && (
                <Button onClick={() => handleEdit(viewingExpense)}>
                  Edit Expense
                </Button>
              )}

              {user?.role === 'admin' && viewingExpense.status === 'pending' && (
                <Button
                  variant="outline"
                  onClick={handleOverride}
                  className="border-warning/50 text-warning hover:border-warning hover:bg-warning/10 hover:text-warning"
                >
                  <Zap size={15} />
                  Override Approval
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Override Modal */}
      <Modal
        isOpen={overrideModalOpen}
        onClose={() => {
          setOverrideModalOpen(false);
          setOverrideComment('');
        }}
        title="Admin Override Approval"
        size="sm"
      >
        {viewingExpense && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 bg-warning/10 border border-warning/25 rounded-lg p-3.5 text-sm text-warning">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <p>
                This bypasses the normal approval sequence and immediately approves the expense.
              </p>
            </div>

            <div className="bg-surface-muted/60 border border-line rounded-lg p-3.5 space-y-1.5 text-sm">
              <p className="text-text-secondary">
                Description: <span className="text-text-primary font-medium">{viewingExpense.description}</span>
              </p>
              <p className="text-text-secondary">
                Amount:{' '}
                <span className="text-text-primary font-semibold tabular-nums">
                  {formatCurrency(viewingExpense.amount, viewingExpense.currency)}
                </span>
              </p>
            </div>

            <div>
              <label htmlFor="override-comment" className="block text-sm font-medium text-text-primary mb-1.5">
                Reason (Optional)
              </label>
              <textarea
                id="override-comment"
                value={overrideComment}
                onChange={(e) => setOverrideComment(e.target.value)}
                placeholder="Add a note for the audit log..."
                rows="3"
                className="w-full px-3.5 py-2.5 bg-secondary border border-line rounded-lg text-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-line">
              <Button
                variant="secondary"
                onClick={() => {
                  setOverrideModalOpen(false);
                  setOverrideComment('');
                }}
                disabled={overrideLoading}
              >
                Cancel
              </Button>
              <Button onClick={handleConfirmOverride} disabled={overrideLoading}>
                {overrideLoading ? 'Processing...' : 'Confirm Override'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Expense List */}
      {!showForm && !viewingExpense && (
        <ExpenseList
          onEdit={handleEdit}
          onView={handleView}
          refreshTrigger={refreshTrigger}
        />
      )}
    </div>
  );
};

export default ExpensesPage;
