import React from 'react';
import {
  Plane,
  Utensils,
  Briefcase,
  Ticket,
  Zap,
  Receipt as ReceiptIcon,
  Check,
  X
} from 'lucide-react';
import Receipt from '../common/Receipt';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { formatCurrency } from '../../utils/currency';

const CATEGORY_META = {
  travel: { Icon: Plane, bg: 'bg-accent/10', color: 'text-accent' },
  food: { Icon: Utensils, bg: 'bg-sky-500/10', color: 'text-sky-600 dark:text-sky-400' },
  office_supplies: { Icon: Briefcase, bg: 'bg-success/10', color: 'text-success' },
  entertainment: { Icon: Ticket, bg: 'bg-rose-500/10', color: 'text-rose-600 dark:text-rose-400' },
  utilities: { Icon: Zap, bg: 'bg-warning/10', color: 'text-warning' },
  other: { Icon: ReceiptIcon, bg: 'bg-surface-muted', color: 'text-text-secondary' }
};

const ExpenseCard = ({ expense, onEdit, onDelete, onView }) => {
  const { Icon, bg, color } = CATEGORY_META[expense.category] || CATEGORY_META.other;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });

  const canEdit = expense.status === 'draft';
  const canDelete = expense.status === 'draft';

  return (
    <div className="panel rounded-xl p-5 flex flex-col justify-between hover:border-accent/40 hover:shadow-card-hover transition-all">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className={`w-10 h-10 rounded-lg shrink-0 flex items-center justify-center ${bg} ${color}`}>
              <Icon size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-text-primary truncate">
                {expense.description}
              </h3>
              <p className="text-xs text-text-secondary capitalize truncate mt-0.5">
                {expense.category.replace(/_/g, ' ')}
              </p>
            </div>
          </div>

          <Badge variant={expense.status} size="sm" className="capitalize shrink-0">
            {expense.status}
          </Badge>
        </div>

        {/* Amount and Date */}
        <div className="grid grid-cols-2 gap-3 py-3.5 border-y border-line mb-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-text-secondary mb-1">
              Amount
            </p>
            <p className="text-lg font-semibold text-text-primary tabular-nums">
              {formatCurrency(expense.amount, expense.currency)}
            </p>
            {expense.currency !== expense.companyId?.baseCurrency && expense.convertedAmount && (
              <p className="text-xs text-text-secondary mt-0.5 tabular-nums">
                ≈ {formatCurrency(expense.convertedAmount, expense.companyId?.baseCurrency || 'INR')}
              </p>
            )}
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-text-secondary mb-1">
              Date
            </p>
            <p className="text-sm font-medium text-text-primary">
              {formatDate(expense.date)}
            </p>
          </div>
        </div>

        {/* Employee Info */}
        {expense.employeeId && (
          <div className="mb-3">
            <p className="text-xs text-text-secondary">
              Submitted by{' '}
              <span className="font-medium text-text-primary">
                {expense.employeeId.firstName} {expense.employeeId.lastName}
              </span>
            </p>
          </div>
        )}

        {/* Pending Approver */}
        {expense.status === 'pending' && expense.currentApproverId && (
          <div className="mb-3">
            <p className="text-xs text-text-secondary">
              Awaiting review from{' '}
              <span className="font-medium text-warning">
                {expense.currentApproverId.firstName} {expense.currentApproverId.lastName}
              </span>
            </p>
          </div>
        )}

        {/* Approval History */}
        {expense.approvalHistory && expense.approvalHistory.length > 0 && (
          <div className="mb-4 space-y-1.5">
            {expense.approvalHistory.map((history, index) => (
              <div key={index} className="flex items-start gap-2 text-xs">
                <span className={`mt-0.5 shrink-0 ${history.action === 'approved' ? 'text-success' : 'text-error'}`}>
                  {history.action === 'approved' ? <Check size={13} /> : <X size={13} />}
                </span>
                <div className="min-w-0">
                  <p className="text-text-secondary">
                    <span className="font-medium text-text-primary">
                      {history.approverId?.firstName} {history.approverId?.lastName}
                    </span>{' '}
                    {history.action} · {formatDate(history.timestamp)}
                  </p>
                  {history.comment && (
                    <p className="text-text-secondary/80 italic mt-0.5 truncate">
                      &ldquo;{history.comment}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Receipt Thumbnail */}
        {expense.receiptUrl && (
          <div className="mb-4">
            <div
              className="w-full max-h-28 bg-surface-muted rounded-lg border border-line overflow-hidden cursor-pointer hover:border-accent/50 transition-colors"
              onClick={() => onView(expense)}
            >
              <Receipt path={expense.receiptUrl} thumbnail />
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-line">
        <Button variant="secondary" size="sm" onClick={() => onView(expense)} className="flex-1">
          View Details
        </Button>

        {canEdit && onEdit && (
          <Button variant="outline" size="sm" onClick={() => onEdit(expense)}>
            Edit
          </Button>
        )}

        {canDelete && onDelete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(expense)}
            className="text-error hover:text-error hover:bg-error/10"
          >
            Delete
          </Button>
        )}
      </div>
    </div>
  );
};

export default ExpenseCard;
