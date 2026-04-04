
export type SqlDialect = 'SQL' | 'MYSQL' | 'POSTGRESQL';

export type SqlDataType = 'INT' | 'BIGINT' | 'VARCHAR' | 'NVARCHAR' | 'DECIMAL' | 'BIT' | 'DATETIME' | 'DATE' | 'TEXT' | 'SERIAL';

export interface ForeignKeyDefinition {
  column: string;
  referencedTable: string;
  referencedColumn: string;
}

export interface ColumnDefinition {
  name: string;
  type: string;
  nullable: boolean;
  isPrimaryKey: boolean;
  isIdentity: boolean;
  isUnique?: boolean;
  defaultValue?: string;
}

export interface Table {
  name: string;
  schema: string;
  columns: ColumnDefinition[];
  data: any[];
  identitySeed: number;
  foreignKeys?: ForeignKeyDefinition[];
}

export interface View {
  name: string;
  schema: string;
  definition: string;
}

export interface Database {
  name: string;
  tables: Record<string, Table>;
  views: Record<string, View>;
}

export interface ExecutionResult {
  success: boolean;
  data?: any[];
  columns?: string[];
  message: string;
  executionTime: number;
  errorLine?: number;
  rowsAffected?: number;
  transactionCount?: number;
  commandText?: string;
}

export interface ServerState {
  databases: Record<string, Database>;
  currentDatabase: string;
  dialect: SqlDialect;
  transactionDepth: number;
}

export type ExerciseMode = 'TRAINING' | 'EVALUATION';

export interface QueryTab {
  id: string;
  name: string;
  content: string;
  results: ExecutionResult[];
  // Propriedades de Exercício
  isExercise?: boolean;
  exerciseMode?: ExerciseMode;
  exerciseTitle?: string;
  instruction?: string;
  solutionSql?: string;
  maxAttempts?: number;
  currentAttempts?: number;
  isCompleted?: boolean;
  score?: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  query: string;
  db: string;
}

export interface AIChatMessage {
  role: 'user' | 'model';
  text: string;
}
