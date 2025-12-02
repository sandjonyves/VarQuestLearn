import { useState, useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Terminal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function Console() {
  const { executionState, parseError, provideInput } = useStore();
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const isWaiting = executionState?.isWaitingForInput;

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (inputValue.trim() === "") return;
      provideInput(inputValue);
      setInputValue("");
  };

  // Auto-scroll to bottom
  useEffect(() => {
      if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
  }, [executionState?.output, isWaiting]);

  return (
    <Card className="h-full flex flex-col border-none shadow-none bg-slate-900 text-slate-100 rounded-none">
      <CardHeader className="py-3 px-4 border-b border-slate-800 bg-slate-950">
        <CardTitle className="text-sm font-mono flex items-center gap-2">
          <Terminal className="w-4 h-4 text-green-400" />
          Sortie Console
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0 font-mono text-sm relative overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-1" ref={scrollRef}>
          {parseError && (
            <div className="text-red-400 mb-2 bg-red-950/30 p-2 rounded border border-red-900/50">
              {parseError}
            </div>
          )}
          
          {executionState?.output.map((line, i) => (
            <div key={i} className="flex">
              <span className="text-slate-500 mr-2 select-none">&gt;</span>
              <span className={line.startsWith(">") ? "text-yellow-300" : "text-slate-100"}>{line}</span>
            </div>
          ))}
          
          {isWaiting && (
               <div className="flex items-center gap-2 text-blue-400 animate-pulse">
                   <span className="mr-2">&gt;</span>
                   <span>En attente de saisie...</span>
               </div>
          )}

          {!executionState && !parseError && (
            <div className="text-slate-500 italic">
              En attente d'exécution...
            </div>
          )}
        </div>
        
        {isWaiting && (
            <div className="p-2 bg-slate-800 border-t border-slate-700">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input 
                        autoFocus
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Entrez une valeur..."
                        className="bg-slate-900 border-slate-700 text-white font-mono h-8"
                    />
                    <Button type="submit" size="sm" className="h-8">Envoyer</Button>
                </form>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
