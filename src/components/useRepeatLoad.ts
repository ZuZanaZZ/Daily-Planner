import { useMemo } from 'react';
import { repeatLoad, tasksNowhere } from '../generator/repeatLoad';
import { useStore } from '../state/store';

/** Warnings about repeating tasks that don't fit, from the current settings and page templates. */
export function useRepeatLoad() {
  const { state } = useStore();
  const { year, repeats, notes, weekly, autoNotes } = state.settings;
  const { templates } = state;

  return useMemo(
    () => ({
      loads: repeatLoad({ year, repeats, notes, weekly, autoNotes }, templates),
      nowhere: tasksNowhere({ repeats, weekly }),
    }),
    [year, repeats, notes, weekly, autoNotes, templates],
  );
}
