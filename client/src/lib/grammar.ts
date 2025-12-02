export const grammar = `
{
  function makeNode(type, data) {
    return { type, line: location().start.line, ...data };
  }
}

Start
  = _ algo:Algorithm _ { return algo; }

Algorithm
  = "ALGORITHME" __ name:Identifier _ vars:VariablesSection? _ "DEBUT" _ body:Instructions _ "FIN" _
    { 
      return makeNode("Program", { 
        name, 
        variables: vars || [], 
        body 
      }); 
    }

VariablesSection
  = "VARIABLES" _ decls:VariableDecl+ { return decls; }

VariableDecl
  = name:Identifier _ ":" _ type:Type _ { return makeNode("VariableDecl", { name, varType: type }); }

Type
  = "ENTIER" { return "ENTIER"; }
  / "REEL" { return "REEL"; }
  / "CHAINE" { return "CHAINE"; }
  / "BOOLEEN" { return "BOOLEEN"; }

Instructions
  = Instruction*

Instruction
  = Assignment
  / Print
  / Read
  / If
  / While
  / For

Assignment
  = name:Identifier _ "<-" _ val:Expression _ { return makeNode("Assignment", { variable: name, value: val }); }
  / name:Identifier _ "←" _ val:Expression _ { return makeNode("Assignment", { variable: name, value: val }); }

Print
  = "AFFICHER" _ "(" _ expr:Expression _ ")" _ { return makeNode("Print", { expression: expr }); }

Read
  = "LIRE" _ "(" _ name:Identifier _ ")" _ { return makeNode("Read", { variable: name }); }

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
  / Literal
  / IdentifierNode

Unary
  = op:("NON" / "-") _ expr:Factor { return makeNode("UnaryOp", { operator: op, operand: expr }); }

IdentifierNode
  = name:Identifier { return makeNode("Identifier", { name }); }

Literal
  = val:Number { return makeNode("Literal", { valueType: val.toString().includes('.') ? "REEL" : "ENTIER", value: val }); }
  / val:String { return makeNode("Literal", { valueType: "CHAINE", value: val }); }
  / val:Boolean { return makeNode("Literal", { valueType: "BOOLEEN", value: val }); }

Identifier "identifiant"
  = [a-zA-Z_][a-zA-Z0-9_]* { return text(); }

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

__ "espace obligatoire"
  = [ \\t\\n\\r]+
`;
