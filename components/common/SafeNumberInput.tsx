import React, { useState, useEffect } from 'react';
import { FinancialTooltip } from '../FinancialTooltip';
import { formatIndianUnits, formatNumberUnits, clampSafe, LIMITS } from '../../utils/numberLimits';
import { AlertCircle } from 'lucide-react';

export interface SafeNumberInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  desc?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | string;
  prefix?: string;
  suffix?: string;
  unitType?: 'currency' | 'number' | 'percentage' | 'years';
  className?: string;
  inputClassName?: string;
  tooltipTerm?: string;
  disabled?: boolean;
}

export const SafeNumberInput: React.FC<SafeNumberInputProps> = ({
  label,
  value,
  onChange,
  desc,
  placeholder = '0',
  min = 0,
  max = LIMITS.CURRENCY_MAX,
  step = 'any',
  prefix,
  suffix,
  unitType = 'currency',
  className = '',
  inputClassName = '',
  tooltipTerm,
  disabled = false
}) => {
  const effectivePrefix = prefix !== undefined ? prefix : (unitType === 'currency' ? '₹' : '');
  const effectiveSuffix = suffix !== undefined ? suffix : (unitType === 'percentage' ? '%' : (unitType === 'years' ? 'Yrs' : ''));

  const [localVal, setLocalVal] = useState<string>(value !== 0 ? String(value) : '');
  const [isAtLimit, setIsAtLimit] = useState<boolean>(false);

  useEffect(() => {
    const num = localVal === '' ? 0 : Number(localVal);
    const propNum = value || 0;
    if (num !== propNum) {
      setLocalVal(propNum === 0 ? '' : String(propNum));
    }
    setIsAtLimit(propNum >= max);
  }, [value, max]);

  const getUnitDisplay = (val: number): string | null => {
    if (val <= 0) return null;
    if (unitType === 'currency') {
      return formatIndianUnits(val);
    }
    if (unitType === 'percentage') {
      return `${val}%`;
    }
    if (unitType === 'years') {
      return `${val} ${val === 1 ? 'Year' : 'Years'}`;
    }
    return formatNumberUnits(val, effectiveSuffix);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;

    // Hard truncate raw length to 15 chars to strictly prevent scientific blowup or regex freeze
    if (raw.length > 15) {
      raw = raw.slice(0, 15);
    }

    if (raw === '') {
      setLocalVal('');
      setIsAtLimit(false);
      onChange(0);
      return;
    }

    const parsed = parseFloat(raw);
    if (isNaN(parsed) || !isFinite(parsed)) {
      setLocalVal('');
      setIsAtLimit(false);
      onChange(0);
      return;
    }

    if (parsed > max) {
      // Exceeds threshold: clamp to max and alert
      setLocalVal(String(max));
      setIsAtLimit(true);
      onChange(max);
    } else if (parsed < min) {
      setLocalVal(String(min));
      setIsAtLimit(false);
      onChange(min);
    } else {
      setLocalVal(raw);
      setIsAtLimit(parsed === max);
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    if (localVal === '') {
      onChange(min);
      return;
    }
    const parsed = parseFloat(localVal);
    const clamped = clampSafe(isNaN(parsed) ? min : parsed, min, max);
    setLocalVal(clamped === 0 ? '' : String(clamped));
    onChange(clamped);
  };

  const numVal = localVal === '' ? 0 : parseFloat(localVal);
  const unitBadge = getUnitDisplay(numVal);

  return (
    <div className={`space-y-1.5 min-w-0 ${className}`}>
      <div className="flex flex-wrap justify-between items-center gap-x-2 gap-y-1">
        <div className="flex items-center gap-1 min-w-0">
          <span className="block text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider leading-tight">
            {tooltipTerm || label ? (
              <FinancialTooltip term={tooltipTerm || label} iconOnly={true}>
                {label}
              </FinancialTooltip>
            ) : (
              label
            )}
          </span>
        </div>

        {/* Live Denomination / Unit Badge */}
        <div className="flex items-center gap-1 shrink-0 ml-auto">
          {isAtLimit && (
            <span className="inline-flex items-center gap-0.5 text-[8.5px] font-black uppercase tracking-tight px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <AlertCircle size={9} /> Max Cap
            </span>
          )}
          {unitBadge && (
            <span className="text-[9.5px] font-mono tabular-nums font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shadow-2xs">
              {unitBadge}
            </span>
          )}
          {desc && !unitBadge && (
            <span className="text-[9px] text-slate-400 dark:text-slate-500 italic truncate max-w-[140px] sm:max-w-[180px]">
              {desc}
            </span>
          )}
        </div>
      </div>

      <div className="relative">
        {effectivePrefix && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-xs font-mono font-bold pointer-events-none select-none">
            {effectivePrefix}
          </span>
        )}
        <input
          type="number"
          inputMode="decimal"
          value={localVal}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={handleChange}
          onBlur={handleBlur}
          maxLength={15}
          className={`w-full min-h-[44px] ${effectivePrefix ? 'pl-8' : 'pl-3.5'} ${effectiveSuffix ? 'pr-11' : 'pr-3.5'} py-2.5 bg-slate-50 dark:bg-slate-900 border ${
            isAtLimit 
              ? 'border-amber-400 dark:border-amber-500/50 ring-1 ring-amber-400/20' 
              : 'border-slate-200 dark:border-slate-800'
          } rounded-xl text-sm font-mono tabular-nums font-semibold focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all dark:text-white disabled:opacity-50 ${inputClassName}`}
        />
        {effectiveSuffix && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-xs font-mono font-bold pointer-events-none select-none">
            {effectiveSuffix}
          </span>
        )}
      </div>
    </div>
  );
};
