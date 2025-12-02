import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Play, StepForward, RotateCcw, Pause, Bug } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function ControlPanel() {
  const { startExecution, stepExecution, resetExecution, isExecuting, executionState } = useStore();

  return (
    <div className="flex items-center gap-2 p-2 bg-white dark:bg-slate-950 border-b border-border">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            onClick={startExecution} 
            disabled={isExecuting && !executionState?.isFinished}
            size="sm" 
            className="gap-2 font-bold bg-green-600 hover:bg-green-700 text-white"
          >
            <Play className="w-4 h-4" />
            Exécuter
          </Button>
        </TooltipTrigger>
        <TooltipContent>Lancer tout le programme</TooltipContent>
      </Tooltip>

      <div className="w-px h-6 bg-border mx-2" />

      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            onClick={stepExecution} 
            disabled={executionState?.isFinished}
            variant="secondary" 
            size="sm"
            className="gap-2"
          >
            <StepForward className="w-4 h-4 text-blue-600" />
            Pas à Pas
          </Button>
        </TooltipTrigger>
        <TooltipContent>Avancer d'une instruction</TooltipContent>
      </Tooltip>

      <div className="flex-1" />

      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            onClick={resetExecution} 
            variant="ghost" 
            size="sm"
            className="text-slate-500 hover:text-red-500"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Réinitialiser</TooltipContent>
      </Tooltip>
    </div>
  );
}
