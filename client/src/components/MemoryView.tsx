import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function MemoryView() {
  const { executionState } = useStore();
  const variables = executionState ? Array.from(executionState.variables.values()) : [];

  return (
    <Card className="h-full border-none shadow-none bg-slate-50/50 dark:bg-slate-900/50">
      <CardHeader className="py-3 px-4">
        <CardTitle className="text-sm font-display flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <Database className="w-4 h-4 text-purple-500" />
          Mémoire (Variables)
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          <AnimatePresence>
            {variables.map((variable) => (
              <motion.div
                key={variable.name}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                layout
                className="relative group"
              >
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                  {/* Variable Type Badge */}
                  <div className="absolute top-0 right-0 px-2 py-1 bg-slate-100 dark:bg-slate-900 text-[10px] font-bold text-slate-500 rounded-bl-lg">
                    {variable.type}
                  </div>

                  {/* Variable Name */}
                  <div className="text-xs font-bold text-slate-400 mb-1 font-mono">
                    {variable.name}
                  </div>

                  {/* Variable Value */}
                  <div className="text-lg font-semibold text-primary font-mono truncate" title={String(variable.value)}>
                    {JSON.stringify(variable.value)}
                  </div>
                  
                  {/* Visual representation (bar for numbers, etc) could be added here */}
                  {variable.type === 'ENTIER' && typeof variable.value === 'number' && (
                     <div className="h-1 w-full bg-slate-100 mt-2 rounded-full overflow-hidden">
                         <div 
                           className="h-full bg-primary transition-all duration-500" 
                           style={{ width: `${Math.min(Math.abs(variable.value) % 100, 100)}%` }}
                         />
                     </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {variables.length === 0 && (
            <div className="col-span-full text-center py-8 text-slate-400 text-sm italic">
              Aucune variable en mémoire
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
