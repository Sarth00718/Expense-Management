import React from 'react';
import { ReceiptText, Wallet, Clock3, CheckCheck } from 'lucide-react';
const metrics = {
  'Total Expenses': [ReceiptText, '#6654df'],
  'Total Amount': [Wallet, '#1877cc'],
  'Pending Approval': [Clock3, '#cd750b'],
  Approved: [CheckCheck, '#07946c']
};
export default function TrendWidget({title, value}) {
  const [Icon, color] = metrics[title] || metrics['Total Expenses'];
  return <article className="panel min-w-0 p-4 sm:p-5">
    <div className="flex items-center justify-between gap-1 text-sm text-text-secondary font-medium">
      {title}<span className="rounded-lg p-2" style={{ color, background: color+'18' }}><Icon size={18}/></span>
    </div>
    <div className="text-xl sm:text-2xl mt-3 font-semibold tracking-tight break-words tabular-nums">{value}</div>
  </article>;
}
