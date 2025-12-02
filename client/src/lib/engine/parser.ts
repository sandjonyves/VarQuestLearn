import peggy from 'peggy';
import { grammar } from './grammar-source'; // We'll read the file content dynamically or bundle it
import { ProgramNode } from './types';

// To avoid bundling issues in browser, we might need to pre-compile or just use generate at runtime.
// Since we have the grammar as string in grammar.pegjs, we need to read it. 
// But in client-side only env, we can't read files.
// So I will duplicate the grammar string here or fetch it.
// For simplicity/reliability in this mockup env, I will put the grammar string here.

const grammarSource = `
{
  function makeNode(type, data) {
    return { type, line: location().start.line, ...data };
  }
}

Start
  = _ algo:Algorithm _ { return algo; }

Algorithm
  = "ALGORITHME" __ name:Identifier _ vars:VariablesSection? _ funcs:FunctionDecl* _ "DEBUT" _ body:Instructions _ "FIN" _
    { 
      return makeNode("Program", { 
        name, 
        variables: vars || [], 
        functions: funcs || [],
        body 
      }); 
    }

VariablesSection
  = "VARIABLES" _ decls:VariableDecl+ { return decls; }

VariableDecl
  = name:Identifier _ ":" _ type:Type _ { return makeNode("VariableDecl", { name, varType: type }); }

FunctionDecl
  = "FONCTION" __ name:Identifier _ "(" _ params:ParamList? _ ")" _ ":" _ retType:Type _ vars:VariablesSection? _ "DEBUT" _ body:Instructions _ "FINFONCTION" _
    {
      return makeNode("FunctionDecl", {
        name,
        params: params || [],
        returnType: retType,
        variables: vars || [],
        body
      });
    }

ParamList
  = first:VariableDecl _ "," _ rest:ParamList { return [first, ...rest]; }
  / param:VariableDecl { return [param]; }

Type
  = "ENTIER" { return "ENTIER"; }
  / "REEL" { return "REEL"; }
  / "CHAINE" { return "CHAINE"; }
  / "BOOLEEN" { return "BOOLEEN"; }
  / "CARACTERE" { return "CARACTERE"; }

Instructions
  = Instruction*

Instruction
  = Assignment
  / Print
  / Read
  / If
  / While
  / For
  / Return
  / FunctionCallStmt

Assignment
  = name:Identifier _ "<-" _ val:Expression _ { return makeNode("Assignment", { variable: name, value: val }); }
  / name:Identifier _ "←" _ val:Expression _ { return makeNode("Assignment", { variable: name, value: val }); }

Print
  = "AFFICHER" _ "(" _ expr:Expression _ ")" _ { return makeNode("Print", { expression: expr }); }

Read
  = "LIRE" _ "(" _ name:Identifier _ ")" _ { return makeNode("Read", { variable: name }); }

Return
  = "RETOURNER" __ expr:Expression _ { return makeNode("Return", { expression: expr }); }

FunctionCallStmt
  = name:Identifier _ "(" _ args:ArgList? _ ")" _ { return makeNode("FunctionCallStmt", { name, args: args || [] }); }

If
  = "SI" __ cond:Expression __ "ALORS" _ thenBody:Instructions _ elseBody:ElseBlock? _ "FINSI" _
    { return makeNode("If", { condition: cond, thenBody, elseBody: elseBody || [] }); }

ElseBlock
  = "SINON" _ body:Instructions { return body; }

While
  = "TANT QUE" __ cond:Expression __ "FAIRE" _ body:Instructions _ "FIN TANT QUE" _
    { return makeNode("While", { condition: cond, body }); }

For
  = "POUR" __ name:Identifier __ "DE" __ from:Expression __ "A" __ to:Expression __ "FAIRE" _ body:Instructions _ "FINPOUR" _
    { return makeNode("For", { variable: name, from, to, body }); }
  / "POUR" __ name:Identifier _ "<-" _ from:Expression __ "A" __ to:Expression __ "FAIRE" _ body:Instructions _ "FINPOUR" _
    { return makeNode("For", { variable: name, from, to, body }); }
  / "POUR" __ name:Identifier _ "←" _ from:Expression __ "A" __ to:Expression __ "FAIRE" _ body:Instructions _ "FINPOUR" _
    { return makeNode("For", { variable: name, from, to, body }); }

Expression
  = LogicalOr

LogicalOr
  = left:LogicalAnd _ "OU" _ right:LogicalOr { return makeNode("BinaryOp", { operator: "OU", left, right }); }
  / LogicalAnd

LogicalAnd
  = left:Equality _ "ET" _ right:LogicalAnd { return makeNode("BinaryOp", { operator: "ET", left, right }); }
  / Equality

Equality
  = left:Relational _ op:("=" / "!=" / "<>") _ right:Equality { return makeNode("BinaryOp", { operator: op, left, right }); }
  / Relational

Relational
  = left:Additive _ op:("<=" / ">=" / "<" / ">") _ right:Relational { return makeNode("BinaryOp", { operator: op, left, right }); }
  / Additive

Additive
  = left:Multiplicative _ op:("+" / "-") _ right:Additive { return makeNode("BinaryOp", { operator: op, left, right }); }
  / Multiplicative

Multiplicative
  = left:Factor _ op:("*" / "/" / "MOD") _ right:Multiplicative { return makeNode("BinaryOp", { operator: op, left, right }); }
  / Factor

Factor
  = "(" _ expr:Expression _ ")" { return expr; }
  / Unary
  / FunctionCallExpr
  / Literal
  / IdentifierNode

FunctionCallExpr
  = name:Identifier _ "(" _ args:ArgList? _ ")" { return makeNode("FunctionCallExpr", { name, args: args || [] }); }

ArgList
  = first:Expression _ "," _ rest:ArgList { return [first, ...rest]; }
  / arg:Expression { return [arg]; }

Unary
  = op:("NON" / "-") _ expr:Factor { return makeNode("UnaryOp", { operator: op, operand: expr }); }

IdentifierNode
  = name:Identifier { return makeNode("Identifier", { name }); }

Literal
  = val:Number { return makeNode("Literal", { valueType: val.toString().includes('.') ? "REEL" : "ENTIER", value: val }); }
  / val:String { return makeNode("Literal", { valueType: "CHAINE", value: val }); }
  / val:Boolean { return makeNode("Literal", { valueType: "BOOLEEN", value: val }); }

Identifier "identifiant"
  = !Keyword [a-zA-Z_][a-zA-Z0-9_]* { return text(); }

Keyword
  = ("ALGORITHME" / "VARIABLES" / "DEBUT" / "FIN" / "SI" / "ALORS" / "SINON" / "FINSI" / "TANT QUE" / "FAIRE" / "POUR" / "A" / "FINPOUR" / "AFFICHER" / "LIRE" / "FONCTION" / "RETOURNER" / "FINFONCTION" / "ENTIER" / "REEL" / "CHAINE" / "BOOLEEN" / "CARACTERE" / "VRAI" / "FAUX" / "ET" / "OU" / "NON" / "MOD") !([a-zA-Z0-9_])

Number "nombre"
  = [0-9]+ "." [0-9]+ { return parseFloat(text()); }
  / [0-9]+ { return parseInt(text(), 10); }

String "chaine"
  = '"' chars:[^"]* '"' { return chars.join(""); }
  / "'" chars:[^']* "'" { return chars.join(""); }

Boolean "booleen"
  = "VRAI" { return true; }
  / "FAUX" { return false; }

_ "espace"
  = [ \\t\\n\\r]*
  / "//" [^\\n]* [\\n] _

__ "espace obligatoire"
  = [ \\t\\n\\r]+
  / "//" [^\\n]* [\\n] __
`;

export class Parser {
  private static instance: Parser;
  private parser: any;

  private constructor() {
    try {
      this.parser = peggy.generate(grammarSource);
    } catch (e) {
      console.error("Grammar generation error:", e);
    }
  }

  public static getInstance(): Parser {
    if (!Parser.instance) {
      Parser.instance = new Parser();
    }
    return Parser.instance;
  }

  public parse(code: string): { ast?: ProgramNode; error?: any } {
    try {
      const ast = this.parser.parse(code);
      return { ast };
    } catch (e: any) {
      return { error: e };
    }
  }
}
