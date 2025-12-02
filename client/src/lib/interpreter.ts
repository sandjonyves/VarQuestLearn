import { ProgramNode, StatementNode, ExpressionNode, Variable, Value, ASTNode, AssignmentNode, PrintNode, ReadNode, IfNode, WhileNode, ForNode } from './types';

export interface ExecutionState {
  variables: Map<string, Variable>;
  output: string[];
  currentLine: number;
  isFinished: boolean;
  error?: string;
}

export class Interpreter {
  private variables: Map<string, Variable> = new Map();
  private output: string[] = [];
  private ast: ProgramNode;
  private instructionQueue: StatementNode[] = [];
  private callStack: StatementNode[][] = []; // For loops/blocks if needed, simplified for now as a flat queue for this level

  // We need a more robust way to handle control flow (loops, if). 
  // Instead of a simple queue, we'll use a "Program Counter" (PC) approach or a recursive execution with yield.
  // For step-by-step, a generator or an explicit stack of "Instructions to Execute" is best.
  
  private executionStack: { node: StatementNode; context?: any }[] = [];

  constructor(ast: ProgramNode) {
    this.ast = ast;
    this.reset();
  }

  public reset() {
    this.variables.clear();
    this.output = [];
    
    // Initialize variables with default values
    this.ast.variables.forEach(decl => {
      let defaultValue: Value;
      switch (decl.varType) {
        case 'ENTIER': defaultValue = 0; break;
        case 'REEL': defaultValue = 0.0; break;
        case 'CHAINE': defaultValue = ""; break;
        case 'BOOLEEN': defaultValue = false; break;
      }
      this.variables.set(decl.name, { 
        name: decl.name, 
        type: decl.varType, 
        value: defaultValue 
      });
    });

    // Load body instructions in reverse order so the first one is popped first
    this.loadBlock(this.ast.body);
  }

  private loadBlock(statements: StatementNode[]) {
    // Push in reverse order to stack
    for (let i = statements.length - 1; i >= 0; i--) {
      this.executionStack.push({ node: statements[i] });
    }
  }

  public step(): ExecutionState {
    if (this.executionStack.length === 0) {
      return this.getState(true);
    }

    const frame = this.executionStack.pop();
    if (!frame) return this.getState(true);

    const node = frame.node;

    try {
      switch (node.type) {
        case 'Assignment':
          this.executeAssignment(node as AssignmentNode);
          break;
        case 'Print':
          this.executePrint(node as PrintNode);
          break;
        case 'Read':
          // For now, we can simulate read or prompt. 
          // Since we are in a step function, async prompt is hard. 
          // We'll just set a default or random value for "Demo" purposes or expect input buffer.
          // Let's assume Read asks for a value (simulated).
          // TODO: Implement real input handling (maybe a pause state).
          const readNode = node as ReadNode;
          this.executeAssignment({ 
            type: 'Assignment', 
            line: readNode.line, 
            variable: readNode.variable, 
            value: { type: 'Literal', valueType: 'CHAINE', value: "input", line: readNode.line } // Placeholder
          } as any); 
          this.output.push(`> Entrée demandée pour ${readNode.variable} (Simulé: 0)`);
          const variable = this.variables.get(readNode.variable);
           if (variable) {
             if (variable.type === 'ENTIER' || variable.type === 'REEL') variable.value = 0;
             if (variable.type === 'CHAINE') variable.value = "texte";
             if (variable.type === 'BOOLEEN') variable.value = true;
           }
          break;
        case 'If':
            const ifNode = node as IfNode;
            const cond = this.evaluate(ifNode.condition);
            if (cond === true) {
                this.loadBlock(ifNode.thenBody);
            } else if (ifNode.elseBody) {
                this.loadBlock(ifNode.elseBody);
            }
            break;
        case 'While':
             const whileNode = node as WhileNode;
             // Check condition
             const whileCond = this.evaluate(whileNode.condition);
             if (whileCond === true) {
                 // If true, push the loop back onto the stack (to check again later)
                 this.executionStack.push(frame);
                 // And push the body to be executed *before* the loop check comes back
                 this.loadBlock(whileNode.body);
             }
             break;
        case 'For':
            const forNode = node as ForNode;
            // This is tricky without a persistent "context" in the frame.
            // We need to initialize, then loop.
            // Simplified: We treat FOR as a WHILE.
            // But we need to init the variable first. 
            // Since we are already "executing" this node, we might be in the middle of it.
            
            // Hack for simple "For": Transform to [Init, While[Body, Increment]]
            // But since we are popping, we can't easily replace "in place" without context.
            // Let's use the 'context' property of the frame.
            
            if (!frame.context) {
                // First time seeing this FOR loop.
                // Execute initialization
                const fromVal = this.evaluate(forNode.from);
                const varName = forNode.variable;
                this.setVariable(varName, fromVal);
                
                frame.context = { initialized: true };
                this.executionStack.push(frame); // Push back to check condition
            } else {
                // Loop check
                const currentVal = this.getVariable(forNode.variable);
                const toVal = this.evaluate(forNode.to);
                
                if (currentVal <= toVal) {
                    // Continue loop
                    this.executionStack.push(frame); // Come back here after body
                    
                    // Add increment instruction to run after body
                    // We need a synthetic node for increment
                    // Or we just inject it into the stack
                    
                     // 3. Increment (Last to run)
                     this.executionStack.push({
                         node: {
                             type: 'Assignment',
                             line: forNode.line,
                             variable: forNode.variable,
                             value: {
                                 type: 'BinaryOp',
                                 line: forNode.line,
                                 operator: '+',
                                 left: { type: 'Identifier', name: forNode.variable, line: forNode.line },
                                 right: { type: 'Literal', valueType: 'ENTIER', value: 1, line: forNode.line }
                             }
                         } as AssignmentNode
                     });
                     
                     // 2. Body
                     this.loadBlock(forNode.body);
                }
            }
            break;
      }
    } catch (e: any) {
      return { ...this.getState(true), error: e.message };
    }

    return this.getState(this.executionStack.length === 0, node.line);
  }

  private executeAssignment(node: AssignmentNode) {
    const value = this.evaluate(node.value);
    this.setVariable(node.variable, value);
  }

  private executePrint(node: PrintNode) {
    const value = this.evaluate(node.expression);
    this.output.push(String(value));
  }

  private evaluate(expr: ExpressionNode): any {
    switch (expr.type) {
      case 'Literal': return expr.value;
      case 'Identifier': return this.getVariable(expr.name);
      case 'BinaryOp':
        const left = this.evaluate(expr.left);
        const right = this.evaluate(expr.right);
        switch (expr.operator) {
          case '+': return left + right;
          case '-': return left - right;
          case '*': return left * right;
          case '/': return left / right;
          case 'MOD': return left % right;
          case '=': return left == right;
          case '!=': return left != right;
          case '<>': return left != right;
          case '<': return left < right;
          case '>': return left > right;
          case '<=': return left <= right;
          case '>=': return left >= right;
          case 'ET': return left && right;
          case 'OU': return left || right;
          default: throw new Error(`Opérateur inconnu: ${expr.operator}`);
        }
      case 'UnaryOp':
        const val = this.evaluate(expr.operand);
        if (expr.operator === 'NON') return !val;
        if (expr.operator === '-') return -val;
        return val;
      default:
        throw new Error(`Expression inconnue`);
    }
  }

  private getVariable(name: string): any {
    const v = this.variables.get(name);
    if (!v) throw new Error(`Variable non déclarée: ${name}`);
    return v.value;
  }

  private setVariable(name: string, value: any) {
    const v = this.variables.get(name);
    if (!v) throw new Error(`Variable non déclarée: ${name}`);
    
    // Type checking (simple)
    if (v.type === 'ENTIER' && !Number.isInteger(value)) {
       // Allow implicit conversion if it's a number, or throw
       if (typeof value === 'number') value = Math.floor(value);
    }
    
    v.value = value;
    this.variables.set(name, v);
  }

  public getState(isFinished: boolean, currentLine: number = 0): ExecutionState {
    return {
      variables: new Map(this.variables),
      output: [...this.output],
      currentLine,
      isFinished
    };
  }
}
