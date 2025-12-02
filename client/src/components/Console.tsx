import { useStore } from '@/lib/store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Terminal } from 'lucide-react';

export function Console() {
  const { executionState, parseError } = useStore();
  
  return (
    <Card className="h-full flex flex-col border-none shadow-none bg-slate-900 text-slate-100 rounded-none">
      <CardHeader className="py-3 px-4 border-b border-slate-800 bg-slate-950">
        <CardTitle className="text-sm font-mono flex items-center gap-2">
          <Terminal className="w-4 h-4 text-green-400" />
          Sortie Console
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0 font-mono text-sm">
        <ScrollArea className="h-full p-4">
          {parseError && (
            <div className="text-red-400 mb-2 bg-red-950/30 p-2 rounded border border-red-900/50">
              {parseError}
            </div>
          )}
          
          {executionState?.output.map((line, i) => (
            <div key={i} className="mb-1 flex">
              <span className="text-slate-500 mr-2 select-none">$</span>
              <span>{line}</span>
            </div>
          ))}
          
          {!executionState && !parseError && (
            <div className="text-slate-500 italic">
              En attente d'exécution...
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
