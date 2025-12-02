export type ValueType = 'ENTIER' | 'REEL' | 'CHAINE' | 'BOOLEEN' | 'CARACTERE';

export type Value = string | number | boolean;

export interface Variable {
  name: string;
  type: ValueType;
  value: Value;
}

export interface ASTNode {
  type: string;
  line: number;
}

export interface ProgramNode extends ASTNode {
  type: 'Program';
  name: string;
  variables: VariableDeclNode[];
  functions: FunctionDeclNode[];
  body: StatementNode[];
}

export interface VariableDeclNode extends ASTNode {
  type: 'VariableDecl';
  name: string;
  varType: ValueType;
}

export interface FunctionDeclNode extends ASTNode {
  type: 'FunctionDecl';
  name: string;
  params: VariableDeclNode[];
  returnType: ValueType;
  variables: VariableDeclNode[];
  body: StatementNode[];
}

export type StatementNode = 
  | AssignmentNode
  | PrintNode
  | ReadNode
  | IfNode
  | WhileNode
  | ForNode
  | ReturnNode
  | FunctionCallStmtNode;

export interface AssignmentNode extends ASTNode {
  type: 'Assignment';
  variable: string;
  value: ExpressionNode;
}

export interface PrintNode extends ASTNode {
  type: 'Print';
  expression: ExpressionNode;
}

export interface ReadNode extends ASTNode {
  type: 'Read';
  variable: string;
}

export interface ReturnNode extends ASTNode {
  type: 'Return';
  expression: ExpressionNode;
}

export interface IfNode extends ASTNode {
  type: 'If';
  condition: ExpressionNode;
  thenBody: StatementNode[];
  elseBody?: StatementNode[];
}

export interface WhileNode extends ASTNode {
  type: 'While';
  condition: ExpressionNode;
  body: StatementNode[];
}

export interface ForNode extends ASTNode {
  type: 'For';
  variable: string;
  from: ExpressionNode;
  to: ExpressionNode;
  body: StatementNode[];
}

export interface FunctionCallStmtNode extends ASTNode {
  type: 'FunctionCallStmt';
  name: string;
  args: ExpressionNode[];
}

export type ExpressionNode = 
  | LiteralNode
  | IdentifierNode
  | BinaryOpNode
  | UnaryOpNode
  | FunctionCallExprNode;

export interface LiteralNode extends ASTNode {
  type: 'Literal';
  valueType: ValueType;
  value: Value;
}

export interface IdentifierNode extends ASTNode {
  type: 'Identifier';
  name: string;
}

export interface FunctionCallExprNode extends ASTNode {
  type: 'FunctionCallExpr';
  name: string;
  args: ExpressionNode[];
}

export interface BinaryOpNode extends ASTNode {
  type: 'BinaryOp';
  operator: string;
  left: ExpressionNode;
  right: ExpressionNode;
}

export interface UnaryOpNode extends ASTNode {
  type: 'UnaryOp';
  operator: string;
  operand: ExpressionNode;
}
