
import React, { useEffect, useRef } from 'react';
import { ServerState } from '../types';

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
  onSelectionChange?: (selectedText: string) => void;
  serverState?: ServerState;
  isDarkMode?: boolean;
}

const Editor: React.FC<EditorProps> = ({ value, onChange, onSelectionChange, serverState, isDarkMode = false }) => {
  const editorRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const completionProviderRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const stateRef = useRef<ServerState | undefined>(serverState);
  
  const onChangeRef = useRef(onChange);
  const onSelectionChangeRef = useRef(onSelectionChange);

  useEffect(() => {
    stateRef.current = serverState;
  }, [serverState]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange;
  }, [onSelectionChange]);

  useEffect(() => {
    // @ts-ignore
    const loader = window.require;
    if (!loader) return;

    if (!loader.getConfig().paths.vs) {
      loader.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs' } });
    }
    
    loader(['vs/editor/editor.main'], () => {
      if (!containerRef.current || editorRef.current) return;
      
      const monaco = (window as any).monaco;
      monacoRef.current = monaco;

      try {
        monaco.editor.defineTheme('mysql-workbench-theme', {
          base: 'vs',
          inherit: true,
          rules: [
            // Keywords: Azul Clássico MySQL (#0000FF)
            { token: 'keyword', foreground: '0000FF', fontStyle: 'bold' },
            // Strings: Vermelho Clássico (#A31515)
            { token: 'string', foreground: 'A31515' },
            // Comentários: Verde Clássico (#008000)
            { token: 'comment', foreground: '008000' },
            // Identificadores (Tabelas, Colunas, Aliases): Preto Automático (#000000)
            { token: 'identifier', foreground: '000000' },
            { token: 'identifier.sql', foreground: '000000' },
            // Delimitadores e Pontuação (Ponto, Vírgula, Abre/Fecha): Preto Automático
            { token: 'delimiter', foreground: '000000' },
            // Operadores e Números: Preto
            { token: 'operator', foreground: '000000' },
            { token: 'number', foreground: '000000' },
            { token: 'predefined', foreground: '0000FF' }
          ],
          colors: {
            'editor.foreground': '#000000',
            'editor.lineHighlightBackground': '#F3F3F3',
            'editorLineNumber.foreground': '#2B91AF',
            'editorCursor.foreground': '#000000',
          }
        });

        // Tema Dark Ajustado
        monaco.editor.defineTheme('mysql-dark-theme', {
          base: 'vs-dark',
          inherit: true,
          rules: [
            { token: 'keyword', foreground: '569CD6', fontStyle: 'bold' },
            { token: 'string', foreground: 'CE9178' },
            { token: 'comment', foreground: '6A9955' },
            { token: 'identifier', foreground: 'D4D4D4' },
            { token: 'delimiter', foreground: 'D4D4D4' }
          ],
          colors: {
            'editor.background': '#1E1E1E',
          }
        });
      } catch (e) {}

      const editor = monaco.editor.create(containerRef.current, {
        value: value,
        language: 'sql',
        theme: isDarkMode ? 'mysql-dark-theme' : 'mysql-workbench-theme',
        automaticLayout: true,
        minimap: { enabled: false },
        fontSize: 14,
        fontFamily: 'Consolas, monospace',
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        padding: { top: 10 },
        acceptSuggestionOnEnter: "off",
        tabCompletion: "on",
        quickSuggestions: { other: true, comments: false, strings: false },
        suggestOnTriggerCharacters: true,
        wordBasedSuggestions: "off",
        suggestSelection: "first",
        formatOnType: true,
        renderLineHighlight: "all",
        multiCursorModifier: 'ctrlCmd',
        multiCursorPaste: 'spread',
        cursorBlinking: 'smooth',
        smoothScrolling: true
      });

      completionProviderRef.current = monaco.languages.registerCompletionItemProvider('sql', {
        triggerCharacters: ['.', '[', ' ', ','],
        provideCompletionItems: (model: any, position: any) => {
          const suggestions: any[] = [];
          const currentState = stateRef.current;
          
          if (currentState) {
            const currentDb = currentState.databases[currentState.currentDatabase];
            if (currentDb) {
              Object.keys(currentDb.tables).forEach(tableName => {
                suggestions.push({
                  label: tableName,
                  kind: monaco.languages.CompletionItemKind.Struct,
                  insertText: tableName,
                  detail: `Tabela (${currentDb.tables[tableName].schema})`,
                  sortText: '1_' + tableName
                });

                currentDb.tables[tableName].columns.forEach(col => {
                  suggestions.push({
                    label: col.name,
                    kind: monaco.languages.CompletionItemKind.Field,
                    insertText: col.name,
                    detail: `Coluna de ${tableName} (${col.type})`,
                    sortText: '2_' + col.name
                  });
                });
              });
            }
          }

          const keywords = [
            'SELECT', 'TOP', 'LIMIT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'NULL', 'IS',
            'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'TRUNCATE',
            'CREATE DATABASE', 'USE', 'DATABASE', 'CREATE TABLE', 'DROP TABLE', 'ALTER TABLE',
            'PRIMARY KEY', 'IDENTITY', 'BIT', 'INT', 'DECIMAL', 'VARCHAR', 'NVARCHAR',
            'DATETIME', 'GO', 'BEGIN TRANSACTION', 'COMMIT', 'ROLLBACK', 'JOIN',
            'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'GROUP BY', 'ORDER BY', 'HAVING',
            'INTO', 'DISTINCT', 'AS', 'ON', 'UNION', 'ALL', 'EXISTS', 'LIKE',
            'SHOW', 'DATABASES', 'TABLES', 'DESC', 'DESCRIBE'
          ];

          keywords.forEach(kw => {
            suggestions.push({
              label: kw,
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: kw,
              detail: 'Comando SQL',
              sortText: '3_' + kw
            });
          });

          return { suggestions };
        }
      });

      editor.onDidChangeModelContent(() => {
        const newValue = editor.getValue();
        onChangeRef.current(newValue);
      });

      editor.onDidChangeCursorSelection(() => {
        const selection = editor.getSelection();
        if (onSelectionChangeRef.current) {
          if (selection && !selection.isEmpty()) {
            const selectedText = editor.getModel().getValueInRange(selection);
            onSelectionChangeRef.current(selectedText);
          } else {
            onSelectionChangeRef.current(''); 
          }
        }
      });

      editorRef.current = editor;
    });

    return () => {
      if (editorRef.current) {
        editorRef.current.dispose();
        editorRef.current = null;
      }
      if (completionProviderRef.current) {
        completionProviderRef.current.dispose();
      }
    };
  }, []);

  useEffect(() => {
    if (monacoRef.current && editorRef.current) {
      monacoRef.current.editor.setTheme(isDarkMode ? 'mysql-dark-theme' : 'mysql-workbench-theme');
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (editorRef.current && editorRef.current.getValue() !== value) {
      const state = editorRef.current.saveViewState();
      editorRef.current.setValue(value);
      if (state) editorRef.current.restoreViewState(state);
    }
  }, [value]);

  return <div ref={containerRef} className={`w-full h-full border-b transition-colors duration-300 ${isDarkMode ? 'border-[#333]' : 'border-[#B9C9DA]'}`} />;
};

export default Editor;
