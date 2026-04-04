
import { ServerState, ExecutionResult, Table, Database, ColumnDefinition, SqlDialect, ForeignKeyDefinition } from '../types';

export class SqlEngine {
  private state: ServerState;

  constructor(dialect: SqlDialect = 'MYSQL', initialState?: ServerState) {
    this.state = initialState || {
      databases: {
        'master': { name: 'master', tables: {}, views: {} },
        'demo_db': { name: 'demo_db', tables: {}, views: {} },
        'COMERCIO': { name: 'COMERCIO', tables: {}, views: {} }
      },
      currentDatabase: 'demo_db',
      dialect: dialect,
      transactionDepth: 0
    };
  }

  setDialect(dialect: SqlDialect) { this.state.dialect = dialect; }
  setCurrentDatabase(dbName: string) { if (this.state.databases[dbName]) this.state.currentDatabase = dbName; }
  getState(): ServerState { return JSON.parse(JSON.stringify(this.state)); }
  restoreFullState(state: ServerState) { this.state = state; }
  restoreDatabase(dbData: Database): void {
    if (!dbData.name) throw new Error("Invalid backup format.");
    this.state.databases[dbData.name] = dbData;
    this.state.currentDatabase = dbData.name;
  }

  private normalizeIdentifier(id: string): string {
    if (!id) return '';
    return id.trim().split('.').pop()!.replace(/[\[\]`";_]/g, '').trim().toUpperCase();
  }

  execute(query: string): ExecutionResult[] {
    const cleanQuery = query.replace(/\r\n/g, '\n');
    const batches = cleanQuery.split(/;|\bGO\b/gi).map(b => b.trim()).filter(b => b.length > 0);
    const results: ExecutionResult[] = [];
    for (const batch of batches) {
      results.push(this.processCommand(batch));
    }
    return results;
  }

  private processCommand(rawCmd: string): ExecutionResult {
    const start = performance.now();
    const cmd = rawCmd.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (!cmd) return { success: true, message: "", executionTime: 0 };
    try {
      const upper = cmd.toUpperCase().trim();
      let result: ExecutionResult;
      if (/^SELECT\b/i.test(upper)) result = this.select(cmd, start);
      else if (/^INSERT\s+INTO\b/i.test(upper)) result = this.insertInto(cmd, start);
      else if (/^UPDATE\b/i.test(upper)) result = this.update(cmd, start);
      else if (/^DELETE\b/i.test(upper)) result = this.delete(cmd, start);
      else if (/^CREATE\s+TABLE\b/i.test(upper)) result = this.createTable(cmd, start);
      else if (/^CREATE\s+DATABASE\b/i.test(upper)) result = this.createDatabase(cmd, start);
      else if (/^USE\b/i.test(upper)) result = this.useDatabase(cmd, start);
      else if (/^SHOW\b/i.test(upper)) result = this.show(cmd, start);
      else if (/^DESC\b|^DESCRIBE\b/i.test(upper)) result = this.describe(cmd, start);
      else if (/^DROP\s+TABLE\b/i.test(upper)) result = this.dropTable(cmd, start);
      else throw new Error(`Erro de sintaxe próximo a '${cmd.split(/\s+/)[0]}'`);
      result.commandText = cmd;
      return result;
    } catch (e: any) {
      return { success: false, message: e.message, executionTime: performance.now() - start, commandText: cmd };
    }
  }

  private select(cmd: string, start: number): ExecutionResult {
    const db = this.state.databases[this.state.currentDatabase];
    const selectRegex = /SELECT\s+([\s\S]+?)\s+FROM\s+([\w\.\[\]`"]+(?:\s+[\w]+)?)([\s\S]*?)(?:\s+WHERE\s+([\s\S]+?))?(?:\s+GROUP BY\s+([\s\S]+?))?(?:\s+ORDER BY\s+([\s\S]+?))?(?:\s+LIMIT\s+(\d+))?(?:\s*(?:;|$))/i;
    const match = cmd.match(selectRegex);
    if (!match) throw new Error("Sintaxe incorreta no SELECT.");
    
    const columnListRaw = match[1].trim();
    const fromPart = match[2].trim();
    const joinPart = (match[3] || "").trim();
    const wherePart = match[4];

    const fromTokens = fromPart.split(/\s+/);
    const mainTableName = fromTokens[0].replace(/[\[\]`";]/g, '').trim();
    const mainAlias = (fromTokens[1] || mainTableName).toUpperCase();
    const mainTable = db.tables[mainTableName];
    if (!mainTable) throw new Error(`Tabela '${mainTableName}' não encontrada.`);

    let resultSet = mainTable.data.map(row => ({ [mainAlias]: row }));

    if (joinPart) {
      const joinRegex = /(?:INNER|LEFT|RIGHT|CROSS)?\s*JOIN\s+([\w\.\[\]`"]+(?:\s+[\w]+)?)\s+ON\s+([\s\S]+?)(?=(?:INNER|LEFT|RIGHT|CROSS|JOIN|$|WHERE|ORDER|LIMIT|GROUP))/gi;
      let joinMatch;
      while ((joinMatch = joinRegex.exec(joinPart)) !== null) {
        const jtTokens = joinMatch[1].trim().split(/\s+/);
        const jtName = jtTokens[0].replace(/[\[\]`";]/g, '').trim();
        const jtAlias = (jtTokens[1] || jtName).toUpperCase();
        const jtTable = db.tables[jtName];
        if (!jtTable) throw new Error(`Tabela de Join '${jtName}' não encontrada.`);

        const condMatch = joinMatch[2].trim().match(/([\w\.]+)\s*=\s*([\w\.]+)/i);
        if (condMatch) {
          const lSide = condMatch[1].toUpperCase().split('.');
          const rSide = condMatch[2].toUpperCase().split('.');
          const newResultSet: any[] = [];
          for (const resRow of resultSet) {
            for (const jtRow of jtTable.data) {
              const context = { ...resRow, [jtAlias]: jtRow };
              const getVal = (parts: string[], defAlias: string) => {
                const a = parts.length > 1 ? parts[0] : defAlias;
                const c = parts.length > 1 ? parts[1] : parts[0];
                const data = context[a];
                if (!data) return null;
                const k = Object.keys(data).find(k => this.normalizeIdentifier(k) === this.normalizeIdentifier(c));
                return k ? data[k] : null;
              };
              if (String(getVal(lSide, mainAlias)) === String(getVal(rSide, jtAlias))) {
                newResultSet.push(context);
              }
            }
          }
          resultSet = newResultSet;
        }
      }
    }

    if (wherePart) {
      const predicate = this.getPredicate(wherePart, mainAlias);
      resultSet = resultSet.filter(ctx => predicate(ctx));
    }

    // Projeção Inteligente: Garante cabeçalhos limpos (sem alias)
    const rawCols = columnListRaw === '*' ? mainTable.columns.map(c => `${mainAlias}.${c.name}`) : columnListRaw.split(',').map(c => c.trim().replace(/[\[\]`";]/g, ''));
    const displayColumns = rawCols.map(c => c.split('.').pop()!);
    
    const finalData = resultSet.map(ctx => {
      const projected: any = {};
      rawCols.forEach((colExpr, idx) => {
        const parts = colExpr.split('.');
        const alias = parts.length > 1 ? parts[0].toUpperCase() : mainAlias;
        const colName = parts.length > 1 ? parts[1] : parts[0];
        const resultKey = displayColumns[idx];
        const tableData = ctx[alias];
        if (tableData) {
          const k = Object.keys(tableData).find(k => this.normalizeIdentifier(k) === this.normalizeIdentifier(colName));
          projected[resultKey] = k ? tableData[k] : null;
        } else {
          projected[resultKey] = null;
        }
      });
      return projected;
    });

    return { success: true, data: finalData, columns: displayColumns, rowsAffected: finalData.length, message: `(${finalData.length} row(s) affected)`, executionTime: performance.now() - start };
  }

  private getPredicate(where: string, defaultAlias: string): (context: any) => boolean {
    const match = where.trim().match(/([\w\.]+)\s*(=|>|<|>=|<=|<>|LIKE)\s*([\s\S]+)/i);
    if (!match) return () => true;
    
    const parts = match[1].toUpperCase().split('.');
    const alias = parts.length > 1 ? parts[0] : defaultAlias;
    const colName = parts.length > 1 ? parts[1] : parts[0];
    const op = match[2].toUpperCase();
    const val = this.formatValue(match[3].trim());

    return (context: any) => {
      const tableData = context[alias];
      if (!tableData) return false;
      const key = Object.keys(tableData).find(k => this.normalizeIdentifier(k) === this.normalizeIdentifier(colName));
      const rowVal = key ? tableData[key] : undefined;
      if (rowVal === undefined) return false;

      switch (op) {
        case '=': return String(rowVal).toUpperCase() === String(val).toUpperCase();
        case '>': return Number(rowVal) > Number(val);
        case '<': return Number(rowVal) < Number(val);
        case '>=': return Number(rowVal) >= Number(val);
        case '<=': return Number(rowVal) <= Number(val);
        case '<>': return String(rowVal) !== String(val);
        case 'LIKE': return String(rowVal).toUpperCase().includes(String(val).replace(/%/g, '').toUpperCase());
        default: return true;
      }
    };
  }

  private insertInto(cmd: string, start: number): ExecutionResult {
    const db = this.state.databases[this.state.currentDatabase];
    const match = cmd.match(/INSERT INTO\s+([\w\.\[\]`"]+)\s*(?:\((.*?)\))?\s*VALUES\s*\((.*?)\)/is);
    if (!match) throw new Error("Erro no INSERT.");
    const tName = match[1].replace(/[\[\]`";]/g, '').trim().split('.').pop()!;
    const table = db.tables[tName];
    if (!table) throw new Error(`Tabela '${tName}' não encontrada.`);
    const valuesPart = match[3].trim();
    const values: any[] = [];
    let cur = "", q = false;
    for (let i = 0; i < valuesPart.length; i++) {
        if (valuesPart[i] === "'" && (i === 0 || valuesPart[i-1] !== "\\")) q = !q;
        if (valuesPart[i] === "," && !q) { values.push(this.formatValue(cur.trim())); cur = ""; }
        else cur += valuesPart[i];
    }
    values.push(this.formatValue(cur.trim()));
    const newRow: any = {};
    if (match[2]) {
        const cols = match[2].split(',').map(s => s.trim().replace(/[\[\]`";]/g, ''));
        cols.forEach((n, i) => {
            const c = table.columns.find(x => this.normalizeIdentifier(x.name) === this.normalizeIdentifier(n));
            if (c) newRow[c.name] = values[i];
        });
    } else {
        table.columns.forEach((c, i) => { if (!c.isIdentity) newRow[c.name] = values[i]; });
    }
    const idCol = table.columns.find(c => c.isIdentity);
    if (idCol) newRow[idCol.name] = table.identitySeed++;
    table.data.push(newRow);
    return { success: true, rowsAffected: 1, message: "(1 row affected)", executionTime: performance.now() - start };
  }

  private update(cmd: string, start: number): ExecutionResult {
    const db = this.state.databases[this.state.currentDatabase];
    const match = cmd.match(/UPDATE\s+([\w\.\[\]`"]+)\s+SET\s+([\s\S]+?)(?:\s+WHERE\s+([\s\S]+))?/i);
    if (!match) throw new Error("Erro no UPDATE.");
    const tName = match[1].replace(/[\[\]`";]/g, '').trim().split('.').pop()!;
    const table = db.tables[tName];
    if (!table) throw new Error(`Tabela '${tName}' não encontrada.`);
    const predicate = this.getPredicate(match[3] || "1=1", tName.toUpperCase());
    const assignments = match[2].split(',').map(a => {
      const p = a.split('=');
      return { col: p[0].trim().replace(/[\[\]`";]/g, ''), val: this.formatValue(p[1].trim()) };
    });
    let affected = 0;
    table.data.forEach(row => {
      if (predicate({ [tName.toUpperCase()]: row })) {
        assignments.forEach(as => {
          const c = table.columns.find(x => this.normalizeIdentifier(x.name) === this.normalizeIdentifier(as.col));
          if (c && !c.isIdentity) row[c.name] = as.val;
        });
        affected++;
      }
    });
    return { success: true, rowsAffected: affected, message: `(${affected} row(s) affected)`, executionTime: performance.now() - start };
  }

  private delete(cmd: string, start: number): ExecutionResult {
    const db = this.state.databases[this.state.currentDatabase];
    const match = cmd.match(/DELETE\s+FROM\s+([\w\.\[\]`"]+)(?:\s+WHERE\s+([\s\S]+))?/i);
    if (!match) throw new Error("Erro no DELETE.");
    const tName = match[1].replace(/[\[\]`";]/g, '').trim().split('.').pop()!;
    const table = db.tables[tName];
    if (!table) throw new Error(`Tabela '${tName}' não encontrada.`);
    const predicate = this.getPredicate(match[2] || "1=1", tName.toUpperCase());
    const init = table.data.length;
    table.data = table.data.filter(r => !predicate({ [tName.toUpperCase()]: r }));
    const affected = init - table.data.length;
    return { success: true, rowsAffected: affected, message: `(${affected} row(s) affected)`, executionTime: performance.now() - start };
  }

  private formatValue(val: string): any {
      if (!val || val.toUpperCase() === 'NULL') return null;
      if (val.startsWith("'") && val.endsWith("'")) return val.slice(1, -1);
      if (!isNaN(Number(val)) && val.trim() !== "") return Number(val);
      return val;
  }

  private createDatabase(cmd: string, start: number): ExecutionResult {
    const name = cmd.split(/\s+/).pop()!.replace(/[\[\]`";]/g, '').trim();
    this.state.databases[name] = { name, tables: {}, views: {} };
    return { success: true, message: "OK", executionTime: 0 };
  }

  private useDatabase(cmd: string, start: number): ExecutionResult {
    const name = cmd.split(/\s+/).pop()!.replace(/[\[\]`";]/g, '').trim();
    if (!this.state.databases[name]) throw new Error("Banco não encontrado.");
    this.state.currentDatabase = name;
    return { success: true, message: `DB: ${name}`, executionTime: 0 };
  }

  private createTable(cmd: string, start: number): ExecutionResult {
    const db = this.state.databases[this.state.currentDatabase];
    const match = cmd.match(/CREATE TABLE\s+([\w\.\[\]`"]+)\s*\(([\s\S]*)\)/i);
    if (!match) throw new Error("Erro no CREATE TABLE.");
    const tName = match[1].replace(/[\[\]`";]/g, '').trim().split('.').pop()!;
    const columnsPart = match[2].trim();
    const rawParts: string[] = [];
    let cur = "", lvl = 0;
    for (const char of columnsPart) {
        if (char === '(') lvl++;
        if (char === ')') lvl--;
        if (char === ',' && lvl === 0) { rawParts.push(cur.trim()); cur = ""; }
        else cur += char;
    }
    if (cur.trim()) rawParts.push(cur.trim());
    const columns: ColumnDefinition[] = rawParts.map(line => {
        const tokens = line.trim().split(/\s+/);
        const name = tokens[0].replace(/[\[\]`";]/g, '').trim();
        const type = tokens[1].toUpperCase();
        return {
            name, type,
            nullable: !/\bNOT\s+NULL\b/i.test(line.toUpperCase()),
            isPrimaryKey: /\bPRIMARY\s+KEY\b/i.test(line.toUpperCase()),
            isIdentity: /\bAUTO_INCREMENT\b/i.test(line.toUpperCase()) || /\bIDENTITY\b/i.test(line.toUpperCase())
        };
    });
    db.tables[tName] = { name: tName, schema: 'dbo', columns, data: [], identitySeed: 1 };
    return { success: true, message: "Tabela criada.", executionTime: performance.now() - start };
  }

  private show(cmd: string, start: number): ExecutionResult {
    if (cmd.toUpperCase().includes('DATABASES')) return { success: true, data: Object.keys(this.state.databases).map(d => ({ Database: d })), columns: ['Database'], message: "", executionTime: 0 };
    const db = this.state.databases[this.state.currentDatabase];
    return { success: true, data: Object.values(db.tables).map(t => ({ [`Tables_in_${db.name}`]: t.name })), columns: [`Tables_in_${db.name}`], message: "", executionTime: 0 };
  }

  private describe(cmd: string, start: number): ExecutionResult {
    const tName = cmd.trim().split(/\s+/)[1].replace(/[\[\]`";]/g, '').trim();
    const table = this.state.databases[this.state.currentDatabase].tables[tName];
    if (!table) throw new Error(`Tabela '${tName}' não encontrada.`);
    const data = table.columns.map(c => ({ Field: c.name, Type: c.type, Null: c.nullable ? 'YES' : 'NO', Key: c.isPrimaryKey ? 'PRI' : '', Extra: c.isIdentity ? 'auto_increment' : '' }));
    return { success: true, data, columns: ['Field', 'Type', 'Null', 'Key', 'Extra'], message: "", executionTime: 0 };
  }

  private dropTable(cmd: string, start: number): ExecutionResult {
    const name = cmd.split(/\s+/).pop()!.replace(/[\[\]`";]/g, '').trim();
    delete this.state.databases[this.state.currentDatabase].tables[name];
    return { success: true, message: "Removida.", executionTime: 0 };
  }

  generateTableScript(tName: string): string {
    const table = this.state.databases[this.state.currentDatabase].tables[tName];
    if (!table) return "-- Tabela não encontrada";
    let script = `CREATE TABLE ${table.name} (\n`;
    script += table.columns.map(c => `    ${c.name} ${c.type}${c.isIdentity ? ' AUTO_INCREMENT' : ''}${c.isPrimaryKey ? ' PRIMARY KEY' : ''}${!c.nullable ? ' NOT NULL' : ''}`).join(",\n");
    return script + "\n);";
  }

  generateSelectTopScript(tName: string): string { return `SELECT * FROM ${tName} LIMIT 1000;`; }
}
