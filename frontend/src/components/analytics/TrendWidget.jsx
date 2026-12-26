import React from 'react';
import { ReceiptText, Wallet, Clock3, CheckCheck } from 'lucide-react';

const metrics = {
  'Total Expenses': { Icon: ReceiptText, color: 'text-accent', bg: 'bg-accent/10' },
  'Total Amount': { Icon: Wallet, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/10' },
  'Pending Approval': { Icon: Clock3, color: 'text-warning', bg: 'bg-warning/10' },
  Approved: { Icon: CheckCheck, color: 'text-success', bg: 'bg-success/10' }
};

export default function TrendWidget({ title, value }) {
  const { Icon, color, bg } = metrics[title] || metrics['Total Expenses'];

  return (
    <article className="panel min-w-0 p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-text-secondary truncate">{title}</span>
        <span className={`rounded-lg p-2 shrink-0 ${bg} ${color}`}>
          <Icon size={18} />
        </span>
      </div>
      <div className="text-2xl sm:text-3xl mt-3 font-semibold tracking-tight text-text-primary break-words tabular-nums">
        {value}
      </div>
    </article>
  );
}
