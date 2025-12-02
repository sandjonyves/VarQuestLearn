import { 
  ProgramNode, 
  StatementNode, 
  ExpressionNode, 
  Variable, 
  Value, 
  VariableDeclNode,
  FunctionDeclNode,
  FunctionCallStmtNode,
  FunctionCallExprNode,
  AssignmentNode,
  PrintNode,
  ReadNode,
  IfNode,
  WhileNode,
  ForNode,
  ReturnNode,
  ValueType
} from './types';

export interface ExecutionState {
  variables: Variable[]; // Flattened list of all visible variables (or just top scope?)
  callStack: string[]; // Names of functions in stack
  output: string[];
  currentLine: number;
  isFinished: boolean;
  isWaitingForInput: boolean;
  error?: string;
}

interface Scope {
  name: string;
  variables: Map<string, Variable>;
}

export class Interpreter {
  private ast: ProgramNode;
  private globalScope: Scope;
  private scopeStack: Scope[] = [];
  private output: string[] = [];
  private generator: Generator<any, any, any> | null = null;
  private isFinished: boolean = false;
  private isWaitingForInput: boolean = false;
  private currentLine: number = 0;
  private inputBuffer: string | null = null;

  constructor(ast: ProgramNode) {
    this.ast = ast;
    this.globalScope = { name: 'Global', variables: new Map() };
    this.reset();
  }

  public reset() {
    this.globalScope.variables.clear();
    this.scopeStack = [this.globalScope];
    this.output = [];
    this.isFinished = false;
    this.isWaitingForInput = false;
    this.currentLine = 0;
    this.inputBuffer = null;

    // Initialize Global Variables
    this.initializeVariables(this.ast.variables, this.globalScope);

    // Create the generator
    this.generator = this.executeBlock(this.ast.body);
  }

  private initializeVariables(decls: VariableDeclNode[], scope: Scope) {
    decls.forEach(decl => {
      let defaultValue: Value;
      switch (decl.varType) {
        case 'ENTIER': defaultValue = 0; break;
        case 'REEL': defaultValue = 0.0; break;
        case 'CHAINE': defaultValue = ""; break;
        case 'BOOLEEN': defaultValue = false; break;
        case 'CARACTERE': defaultValue = ""; break;
        default: defaultValue = 0;
      }
      scope.variables.set(decl.name, { 
        name: decl.name, 
        type: decl.varType, 
        value: defaultValue 
      });
    });
  }

  public provideInput(value: string) {
    this.inputBuffer = value;
    this.isWaitingForInput = false;
  }

  public step(): ExecutionState {
    if (this.isFinished) return this.getState();
    if (this.isWaitingForInput && this.inputBuffer === null) return this.getState();

    if (!this.generator) return this.getState();

    try {
      // If we were waiting for input, we pass it back to the generator
      const next = this.inputBuffer !== null 
        ? this.generator.next(this.inputBuffer) 
        : this.generator.next();
      
      this.inputBuffer = null; // Clear buffer after use

      if (next.done) {
        this.isFinished = true;
      } else {
        const yieldVal = next.value;
        if (yieldVal && yieldVal.type === 'WAIT_INPUT') {
            this.isWaitingForInput = true;
        }
      }
    } catch (e: any) {
      return { ...this.getState(), error: e.message };
    }

    return this.getState();
  }

  public getState(): ExecutionState {
    // Collect all variables from stack (shadowing not visualized nicely here, just flat list for now)
    // Better: Show variables from the TOP scope (current context) + Globals?
    // The requirement says "Memory updated". 
    // Let's show the Current Scope variables.
    
    const currentScope = this.scopeStack[this.scopeStack.length - 1];
    const vars = Array.from(currentScope.variables.values());
    
    // If we are in a function, maybe also show globals?
    if (this.scopeStack.length > 1) {
        const globals = Array.from(this.globalScope.variables.values());
        // Merge? Or just show locals. Usually locals are what matters in debug.
        // Let's concat them but mark them?
        // For simplicity, let's return locals.
    }

    return {
      variables: vars,
      callStack: this.scopeStack.map(s => s.name),
      output: [...this.output],
      currentLine: this.currentLine,
      isFinished: this.isFinished,
      isWaitingForInput: this.isWaitingForInput
    };
  }

  private *executeBlock(statements: StatementNode[]): Generator<any, any, any> {
    for (const stmt of statements) {
      this.currentLine = stmt.line;
      yield; // Pause before executing instruction

      switch (stmt.type) {
        case 'Assignment':
          yield* this.executeAssignment(stmt as AssignmentNode);
          break;
        case 'Print':
          yield* this.executePrint(stmt as PrintNode);
          break;
        case 'Read':
          yield* this.executeRead(stmt as ReadNode);
          break;
        case 'If':
          yield* this.executeIf(stmt as IfNode);
          break;
        case 'While':
          yield* this.executeWhile(stmt as WhileNode);
          break;
        case 'For':
          yield* this.executeFor(stmt as ForNode);
          break;
        case 'Return':
          return yield* this.evaluate(stmt.expression);
        case 'FunctionCallStmt':
          yield* this.executeFunctionCallStmt(stmt as FunctionCallStmtNode);
          break;
      }
    }
  }

  private *executeAssignment(node: AssignmentNode) {
    const value = yield* this.evaluate(node.value);
    this.setVariable(node.variable, value);
  }

  private *executePrint(node: PrintNode) {
    const value = yield* this.evaluate(node.expression);
    this.output.push(String(value));
  }

  private *executeRead(node: ReadNode) {
    // Signal we need input
    // The 'yield' here returns the input value passed to .next(val)
    const input = yield { type: 'WAIT_INPUT', variable: node.variable };
    
    // Parse input based on variable type
    const targetVar = this.findVariable(node.variable);
    let parsedValue: Value = input;

    if (targetVar) {
        if (targetVar.type === 'ENTIER') {
            parsedValue = parseInt(input, 10);
            if (isNaN(parsedValue as number)) throw new Error(`Erreur ligne ${node.line}: Attendu un ENTIER, reçu "${input}"`);
        } else if (targetVar.type === 'REEL') {
            parsedValue = parseFloat(input);
            if (isNaN(parsedValue as number)) throw new Error(`Erreur ligne ${node.line}: Attendu un REEL, reçu "${input}"`);
        } else if (targetVar.type === 'BOOLEEN') {
            parsedValue = (input === 'VRAI' || input === 'true');
        }
    }
    
    this.setVariable(node.variable, parsedValue);
    this.output.push(`> ${input}`); // Echo input
  }

  private *executeIf(node: IfNode) {
    const cond = yield* this.evaluate(node.condition);
    if (cond === true) {
      yield* this.executeBlock(node.thenBody);
    } else if (node.elseBody) {
      yield* this.executeBlock(node.elseBody);
    }
  }

  private *executeWhile(node: WhileNode) {
    while (true) {
      const cond = yield* this.evaluate(node.condition);
      if (cond !== true) break;
      yield* this.executeBlock(node.body);
    }
  }

  private *executeFor(node: ForNode) {
    const fromVal = yield* this.evaluate(node.from);
    const toVal = yield* this.evaluate(node.to);
    const varName = node.variable;

    this.setVariable(varName, fromVal);

    while (true) {
        const currentVal = this.getVariable(varName);
        if (currentVal > toVal) break;
        
        yield* this.executeBlock(node.body);
        
        // Increment
        const nextVal = this.getVariable(varName) + 1;
        this.setVariable(varName, nextVal);
    }
  }

  private *executeFunctionCallStmt(node: FunctionCallStmtNode) {
      // Evaluate args
      const argsValues = [];
      for (const arg of node.args) {
          argsValues.push(yield* this.evaluate(arg));
      }
      yield* this.callFunction(node.name, argsValues);
  }

  private *evaluate(expr: ExpressionNode): Generator<any, any, any> {
    switch (expr.type) {
      case 'Literal': return expr.value;
      case 'Identifier': return this.getVariable(expr.name);
      case 'BinaryOp':
        const left = yield* this.evaluate(expr.left);
        const right = yield* this.evaluate(expr.right);
        // Type checking could happen here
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
        const val = yield* this.evaluate(expr.operand);
        if (expr.operator === 'NON') return !val;
        if (expr.operator === '-') return -val;
        return val;
      case 'FunctionCallExpr':
          const argsValues = [];
          for (const arg of expr.args) {
              argsValues.push(yield* this.evaluate(arg));
          }
          return yield* this.callFunction(expr.name, argsValues);
      default:
        throw new Error(`Expression inconnue`);
    }
  }

  private *callFunction(name: string, args: any[]) {
      const funcDecl = this.ast.functions.find(f => f.name === name);
      if (!funcDecl) throw new Error(`Fonction inconnue: ${name}`);

      if (funcDecl.params.length !== args.length) {
          throw new Error(`Appel à ${name}: attendu ${funcDecl.params.length} arguments, reçu ${args.length}`);
      }

      // Create new Scope
      const functionScope: Scope = { name: name, variables: new Map() };
      
      // Bind params
      funcDecl.params.forEach((param, index) => {
          // Check type
           // TODO: strict type check
          functionScope.variables.set(param.name, {
              name: param.name,
              type: param.varType,
              value: args[index]
          });
      });

      // Init local vars
      this.initializeVariables(funcDecl.variables, functionScope);

      // Push scope
      this.scopeStack.push(functionScope);

      // Execute body
      let returnValue;
      // We need to catch 'Return'
      // Since executeBlock is a generator, it returns the value of 'return' statement if yielded?
      // No, we need to handle return explicitly.
      // Our executeBlock returns 'undefined' usually.
      // But we handled 'Return' case to return the value.
      
      returnValue = yield* this.executeBlock(funcDecl.body);

      // Pop scope
      this.scopeStack.pop();

      return returnValue;
  }

  private findVariable(name: string): Variable | undefined {
    // Search from top of stack
    for (let i = this.scopeStack.length - 1; i >= 0; i--) {
      if (this.scopeStack[i].variables.has(name)) {
        return this.scopeStack[i].variables.get(name);
      }
    }
    return undefined;
  }

  private getVariable(name: string): any {
    const v = this.findVariable(name);
    if (!v) throw new Error(`Variable non déclarée: ${name}`);
    return v.value;
  }

  private setVariable(name: string, value: any) {
    const v = this.findVariable(name);
    if (!v) throw new Error(`Variable non déclarée: ${name}`);
    
    // Runtime Type Check
    if (v.type === 'ENTIER' && !Number.isInteger(value) && typeof value === 'number') {
         value = Math.floor(value);
    }
    if (v.type === 'ENTIER' && typeof value !== 'number') throw new Error(`Type incorrect pour ${name}: attendu ENTIER`);
    // ... more checks

    v.value = value;
    // Map stores reference to object, so this updates the map entry
  }
}
