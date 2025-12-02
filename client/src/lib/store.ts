import { create } from 'zustand';
import { Interpreter, ExecutionState } from './engine/interpreter';
import { Parser } from './engine/parser';
import { ProgramNode } from './engine/types';

interface AppState {
  code: string;
  ast: ProgramNode | null;
  parseError: string | null;
  executionState: ExecutionState | null;
  interpreter: Interpreter | null;
  isExecuting: boolean;
  
  setCode: (code: string) => void;
  compile: () => void;
  startExecution: () => void;
  stepExecution: () => void;
  stopExecution: () => void;
  resetExecution: () => void;
  provideInput: (value: string) => void;
}

export const useStore = create<AppState>((set, get) => ({
  code: `ALGORITHME Demo
VARIABLES
    x : ENTIER
    y : ENTIER
DEBUT
    x <- 10
    y <- 20
    AFFICHER(x + y)
FIN`,
  ast: null,
  parseError: null,
  executionState: null,
  interpreter: null,
  isExecuting: false,

  setCode: (code: string) => set({ code }),

  compile: () => {
    const { code } = get();
    const parser = Parser.getInstance();
    const { ast, error } = parser.parse(code);

    if (error) {
      set({ 
        ast: null, 
        parseError: `Erreur ligne ${error.location?.start?.line || '?'}: ${error.message}`,
        executionState: null
      });
    } else {
      set({ 
        ast: ast!, 
        parseError: null,
        executionState: null // Reset execution on recompile
      });
    }
  },

  startExecution: () => {
    const { ast } = get();
    if (!ast) {
        get().compile(); // Try compiling first
        if (!get().ast) return; // Failed
    }
    
    const interpreter = new Interpreter(get().ast!);
    const state = interpreter.getState();
    
    set({ 
      interpreter, 
      executionState: state,
      isExecuting: !state.isFinished
    });
    
    // Auto-run if not "step-by-step" mode? 
    // The user asked for "step()". The UI has "Exécuter" and "Pas à pas".
    // "Exécuter" should probably run until end or input.
    // We'll implement a loop here or just let the user click? 
    // Usually "Run" means "Run until end".
    
    // For now, "Exécuter" just initializes.
    // We should probably add a "runAll" method.
  },

  stepExecution: () => {
    const { interpreter } = get();
    if (!interpreter) return;

    const newState = interpreter.step();
    set({ 
      executionState: newState,
      isExecuting: !newState.isFinished
    });
  },
  
  stopExecution: () => {
      set({ isExecuting: false });
  },

  resetExecution: () => {
    set({ 
      interpreter: null, 
      executionState: null, 
      isExecuting: false 
    });
  },
  
  provideInput: (value: string) => {
      const { interpreter } = get();
      if (interpreter) {
          interpreter.provideInput(value);
          get().stepExecution(); // Resume immediately
      }
  }
}));
