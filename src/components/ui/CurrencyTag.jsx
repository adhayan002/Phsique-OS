import React from 'react';
import { IndianRupee } from 'lucide-react';

/**
 * CurrencyTag – renders the Indian Rupee icon followed by a formatted amount.
 * Used in modal dialogs to provide a consistent visual currency indicator.
 *
 * @param {{ amount: string | number }} props
 */
export default function CurrencyTag({ amount }) {
  // Ensure amount is displayed with locale formatting when numeric
  const formatted = typeof amount === 'number' ? amount.toLocaleString('en-IN') : amount;
  return (
    <span className="inline-flex items-center gap-0.5 text-purple-400">
      <IndianRupee className="w-4 h-4" />
      <span className="font-sans text-xs font-medium text-zinc-200">{formatted}</span>
    </span>
  );
}
