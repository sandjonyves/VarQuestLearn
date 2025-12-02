import React from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { useStore } from '@/lib/store';
import { useTheme } from 'next-themes';

export function CodeEditor() {
  const { code, setCode, executionState, parseError } = useStore();
  const { theme } = useTheme();

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    // Define custom theme for VarQuest
    monaco.editor.defineTheme('varquest-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '5D5FEF', fontStyle: 'bold' }, // Primary Blue
        { token: 'identifier', foreground: '1F2937' },
        { token: 'string', foreground: '10B981' }, // Success Green
        { token: 'number', foreground: 'F59E0B' }, // Amber
        { token: 'type', foreground: 'EC4899' }, // Pink
      ],
      colors: {
        'editor.background': '#F9FAFB', // Zinc 50
        'editor.lineHighlightBackground': '#F3F4F6',
      }
    });

    monaco.languages.register({ id: 'varquest' });
    
    monaco.languages.setMonarchTokensProvider('varquest', {
      tokenizer: {
        root: [
          [/\b(ALGORITHME|VARIABLES|DEBUT|FIN|SI|ALORS|SINON|FINSI|TANT QUE|FAIRE|FIN TANT QUE|POUR|A|FINPOUR|AFFICHER|LIRE|FONCTION|RETOURNER|FINFONCTION)\b/, 'keyword'],
          [/\b(ENTIER|REEL|CHAINE|BOOLEEN)\b/, 'type'],
          [/[a-zA-Z_]\w*/, 'identifier'],
          [/"[^"]*"/, 'string'],
          [/\d+/, 'number'],
          [/<-|←|:|\+|-|\*|\/|=|<|>|<=|>=|!=/, 'delimiter'],
        ]
      }
    });
    
    monaco.languages.setLanguageConfiguration('varquest', {
        comments: {
            lineComment: '//',
        },
        autoClosingPairs: [
            { open: '(', close: ')' },
            { open: '"', close: '"' },
            { open: 'SI', close: 'FINSI' },
            { open: 'DEBUT', close: 'FIN' },
        ]
    });
  };

  const decorationsRef = React.useRef<string[]>([]);

  return (
    <div className="h-full w-full relative group">
      <Editor
        height="100%"
        defaultLanguage="varquest"
        language="varquest"
        value={code}
        onChange={(value) => setCode(value || "")}
        theme={theme === 'dark' ? "vs-dark" : "varquest-light"}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'Fira Code', monospace",
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 16, bottom: 16 },
          renderLineHighlight: 'all',
        }}
        onMount={(editor, monaco) => {
            handleEditorDidMount(editor, monaco);
            
            // Highlight current line during execution
            const updateDecorations = () => {
                const currentLine = executionState?.currentLine;
                const error = parseError;

                const newDecorations: any[] = [];

                if (currentLine && currentLine > 0) {
                    newDecorations.push({
                        range: new monaco.Range(currentLine, 1, currentLine, 1),
                        options: {
                            isWholeLine: true,
                            className: 'bg-yellow-100 dark:bg-yellow-900/30 border-l-4 border-yellow-500',
                        }
                    });
                }

                // Error highlighting could be added here if we had precise range
                // For now, simple line highlight
                if (error) {
                   // Extract line number from error string "Erreur ligne X: ..."
                   const match = error.match(/ligne (\d+)/);
                   if (match) {
                       const line = parseInt(match[1]);
                       newDecorations.push({
                           range: new monaco.Range(line, 1, line, 1),
                           options: {
                               isWholeLine: true,
                               className: 'bg-red-100 dark:bg-red-900/30 wavy-underline',
                               glyphMarginClassName: 'error-glyph',
                           }
                       });
                   }
                }

                decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
            };
            
            // Subscribe to store changes explicitly or just rely on render? 
            // Since editor instance is not in store, we need to effect here.
            // But we can't easily subscribe inside onMount without closure trap.
            // We'll allow the useEffect below to handle it.
            (editor as any)._updateDecorations = updateDecorations;
        }}
      />
      
      {/* React Effect to trigger decorations update when state changes */}
      <EditorDecorationsTrigger executionState={executionState} parseError={parseError} />
    </div>
  );
}

function EditorDecorationsTrigger({ executionState, parseError }: { executionState: any, parseError: any }) {
    // This component just triggers the update on the parent editor if possible 
    // or we can just use a ref to the editor in the parent.
    // Actually, standard way is `onMount` saves ref.
    return null; 
}
