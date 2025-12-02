import { useState } from "react";
import { 
  ResizableHandle, 
  ResizablePanel, 
  ResizablePanelGroup 
} from "@/components/ui/resizable";
import { CodeEditor } from "@/components/CodeEditor";
import { BlocklyEditor } from "@/components/BlocklyEditor";
import { Console } from "@/components/Console";
import { MemoryView } from "@/components/MemoryView";
import { ControlPanel } from "@/components/ControlPanel";
import { Button } from "@/components/ui/button";
import { GraduationCap, LayoutTemplate, Code2, Settings, CheckCircle2 } from "lucide-react";
import generatedIcon from "@assets/generated_images/varquest_app_icon,_playful_adventure_style.png";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { exercises } from "@/lib/exercises";
import { useStore } from "@/lib/store";
import { ScrollArea } from "@/components/ui/scroll-area";
import confetti from 'canvas-confetti';

export default function Workspace() {
  const [mode, setMode] = useState<'code' | 'blocks'>('code');
  const { setCode, executionState } = useStore();
  const [currentExerciseId, setCurrentExerciseId] = useState<number | null>(null);

  const loadExercise = (id: number) => {
    const ex = exercises.find(e => e.id === id);
    if (ex) {
        setCode(ex.initialCode);
        setCurrentExerciseId(id);
    }
  };

  const checkExercise = () => {
      if (!currentExerciseId || !executionState) return;
      
      const ex = exercises.find(e => e.id === currentExerciseId);
      if (!ex) return;
      
      // Simple check: output matches expected
      const output = executionState.output;
      const expected = ex.expectedOutput;
      
      // Compare arrays
      const isSuccess = output.length === expected.length && 
                        output.every((val, index) => val === expected[index]);
                        
      if (isSuccess) {
          confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 }
          });
          alert("Bravo ! Exercice réussi !");
      } else {
          alert(`Pas encore... \nAttendu: ${expected.join('\n')}\nObtenu: ${output.join('\n')}`);
      }
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden font-sans">
      {/* Header */}
      <header className="h-14 border-b border-border bg-white dark:bg-slate-950 flex items-center px-4 justify-between z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <img src={generatedIcon} alt="VarQuest Logo" className="w-8 h-8 object-contain" />
          <h1 className="text-xl font-display font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            VarQuest
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
           {currentExerciseId && (
               <Button 
                 variant="outline" 
                 size="sm" 
                 className="mr-4 border-green-200 bg-green-50 text-green-700 hover:bg-green-100 hover:text-green-800"
                 onClick={checkExercise}
               >
                   <CheckCircle2 className="w-4 h-4 mr-2" />
                   Vérifier
               </Button>
           )}

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2 text-slate-600 hover:bg-slate-100">
                <GraduationCap className="w-4 h-4 text-primary" />
                Exercices
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle className="font-display text-xl text-primary">Exercices</SheetTitle>
              </SheetHeader>
              <ScrollArea className="h-full py-4">
                <div className="flex flex-col gap-2">
                    {exercises.map(ex => (
                        <Button 
                            key={ex.id} 
                            variant={currentExerciseId === ex.id ? "secondary" : "ghost"} 
                            className="justify-start h-auto py-3 px-4"
                            onClick={() => loadExercise(ex.id)}
                        >
                            <div className="text-left">
                                <div className="font-bold">{ex.id}. {ex.title}</div>
                                <div className="text-xs text-slate-500 font-normal line-clamp-2">{ex.description}</div>
                            </div>
                        </Button>
                    ))}
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>

          <div className="bg-slate-100 p-1 rounded-lg flex gap-1">
              <Button 
                variant={mode === 'code' ? 'secondary' : 'ghost'} 
                size="sm" 
                className={`h-7 px-3 ${mode === 'code' ? 'shadow-sm bg-white text-foreground' : 'text-slate-500 hover:text-foreground'}`}
                onClick={() => setMode('code')}
              >
                <Code2 className="w-4 h-4 mr-2" />
                Code
              </Button>
              <Button 
                variant={mode === 'blocks' ? 'secondary' : 'ghost'} 
                size="sm" 
                className={`h-7 px-3 ${mode === 'blocks' ? 'shadow-sm bg-white text-foreground' : 'text-slate-500 hover:text-foreground'}`}
                onClick={() => setMode('blocks')}
              >
                <LayoutTemplate className="w-4 h-4 mr-2" />
                Blocs
              </Button>
          </div>

          <Button variant="ghost" size="icon" className="text-slate-400">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          
          {/* Left Panel: Editor */}
          <ResizablePanel defaultSize={60} minSize={30}>
            <div className="h-full flex flex-col bg-white dark:bg-slate-900">
              <ControlPanel />
              <div className="flex-1 relative">
                {mode === 'code' ? <CodeEditor /> : <BlocklyEditor />}
              </div>
            </div>
          </ResizablePanel>
          
          <ResizableHandle />
          
          {/* Right Panel: Visualization */}
          <ResizablePanel defaultSize={40} minSize={20}>
            <ResizablePanelGroup direction="vertical">
              
              {/* Memory View */}
              <ResizablePanel defaultSize={50} minSize={20} className="bg-slate-50/50">
                <MemoryView />
              </ResizablePanel>
              
              <ResizableHandle />
              
              {/* Console */}
              <ResizablePanel defaultSize={50} minSize={10}>
                <Console />
              </ResizablePanel>
              
            </ResizablePanelGroup>
          </ResizablePanel>
          
        </ResizablePanelGroup>
      </main>
    </div>
  );
}
