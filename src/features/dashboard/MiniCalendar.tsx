import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  buildMonthMatrix,
  formatMonthYear,
  getShortWeekdays,
} from '../../utils/date';
import { cn } from '../../utils/cn';
import { Button } from '../../components/ui/Button';
import { usePreferences } from '../preferences/PreferencesContext';

interface MiniCalendarProps {
  selectedIso?: string | null;
  markedDates?: Set<string>;
  onSelectDate?: (isoDate: string) => void;
}

export function MiniCalendar({ selectedIso, markedDates, onSelectDate }: MiniCalendarProps) {
  const { preferences, t } = usePreferences();
  const locale = preferences.language;
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const cells = useMemo(
    () => buildMonthMatrix(viewYear, viewMonth, today),
    [viewYear, viewMonth, today]
  );

  const weekdays = getShortWeekdays(locale);

  const goPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className="text-sm font-semibold text-rutin-text tabular-nums">
          {formatMonthYear(viewYear, viewMonth, locale)}
        </h3>
        <div className="flex items-center gap-1">
          <Button
            variant="icon"
            aria-label={t.common.prevMonth}
            onClick={goPrev}
            className="min-h-8 min-w-8 p-1.5"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="icon"
            aria-label={t.common.nextMonth}
            onClick={goNext}
            className="min-h-8 min-w-8 p-1.5"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {weekdays.map((dayLabel) => (
          <div key={dayLabel} className="text-xs font-medium text-rutin-muted py-1">
            {dayLabel}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const isSelected = selectedIso === cell.isoDate;
          const hasTasks = markedDates?.has(cell.isoDate) ?? false;
          return (
            <button
              key={cell.isoDate}
              type="button"
              onClick={() => onSelectDate?.(cell.isoDate)}
              aria-label={cell.isoDate}
              aria-pressed={isSelected}
              className={cn(
                'relative flex h-9 w-full flex-col items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-colors duration-150 cursor-pointer',
                cell.isToday &&
                  !isSelected &&
                  'bg-rutin-primary text-rutin-on-primary hover:bg-rutin-primary-dark',
                isSelected &&
                  'bg-rutin-primary-dark text-rutin-on-primary ring-2 ring-rutin-primary/35',
                !cell.isToday &&
                  !isSelected &&
                  cell.inCurrentMonth &&
                  'text-rutin-text hover:bg-rutin-hover',
                !cell.isToday &&
                  !isSelected &&
                  !cell.inCurrentMonth &&
                  'text-rutin-muted/55 hover:bg-rutin-hover'
              )}
            >
              <span>{cell.day}</span>
              {hasTasks ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute bottom-1 h-1 w-1 rounded-full',
                    cell.isToday || isSelected ? 'bg-rutin-on-primary' : 'bg-rutin-primary'
                  )}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
