export type ColumnId = 'triagem' | 'aprovacao' | 'pecas' | 'execucao' | 'pronto';

export interface ColumnDefinition {
  id: ColumnId;
  title: string;
  description?: string;
  isBottleneck?: boolean;
}

export interface Car {
  id: string;
  model: string;
  plate: string;
  service: string;
  entryDate: string; // ISO string
  columnId: ColumnId;
}

export enum StatusColor {
  GREEN = 'green',
  YELLOW = 'yellow',
  RED = 'red'
}