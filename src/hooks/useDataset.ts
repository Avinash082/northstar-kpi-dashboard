import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { RawRow } from '../types';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function useDataset() {
  const [rows, setRows] = useState<RawRow[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStatus('loading');
    Papa.parse<RawRow>('/kpi_dataset.csv', {
      header: true,
      download: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        setRows(results.data);
        setStatus('success');
      },
      error: (err) => {
        setError(err.message);
        setStatus('error');
      },
    });
  }, []);

  return { rows, status, error };
}
