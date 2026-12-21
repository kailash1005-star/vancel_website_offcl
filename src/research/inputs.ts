import { Activity, Database, FileText, Sheet } from 'lucide-react';

/**
 * Generic kinds of data a model reads, drawn as the inputs of the causal
 * graph. Index 1 feeds the graph's strongest path (the "why").
 */
export const INPUTS = [
  { label: 'Documents', Icon: FileText },
  { label: 'Spreadsheets', Icon: Sheet },
  { label: 'Databases', Icon: Database },
  { label: 'Live signals', Icon: Activity },
];

export const STRONG_INPUT = 1;
