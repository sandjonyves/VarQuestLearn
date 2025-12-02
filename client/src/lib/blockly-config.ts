import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import 'blockly/javascript';
import * as Fr from 'blockly/msg/fr';

Blockly.setLocale(Fr);

// Define Custom Blocks
export const defineBlocks = () => {
  const blocks = Blockly.Blocks as any;
  
  blocks['program'] = {
    init: function(this: any) {
      this.appendDummyInput()
          .appendField("ALGORITHME")
          .appendField(new Blockly.FieldTextInput("NomAlgo"), "NAME");
      this.appendStatementInput("VARIABLES")
          .setCheck("VariableDecl")
          .appendField("VARIABLES");
      this.appendStatementInput("BODY")
          .setCheck(null)
          .appendField("DEBUT");
      this.appendDummyInput()
          .appendField("FIN");
      this.setColour(230);
      this.setTooltip("");
      this.setHelpUrl("");
    }
  };

  blocks['variable_decl'] = {
    init: function(this: any) {
      this.appendDummyInput()
          .appendField(new Blockly.FieldTextInput("nom"), "NAME")
          .appendField(":")
          .appendField(new Blockly.FieldDropdown([["ENTIER","ENTIER"], ["REEL","REEL"], ["CHAINE","CHAINE"], ["BOOLEEN","BOOLEEN"]]), "TYPE");
      this.setPreviousStatement(true, "VariableDecl");
      this.setNextStatement(true, "VariableDecl");
      this.setColour(160);
      this.setTooltip("");
      this.setHelpUrl("");
    }
  };

  blocks['assignment'] = {
    init: function(this: any) {
      this.appendValueInput("VALUE")
          .setCheck(null)
          .appendField(new Blockly.FieldTextInput("variable"), "VAR")
          .appendField("<-");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
      this.setTooltip("");
      this.setHelpUrl("");
    }
  };

  blocks['print'] = {
    init: function(this: any) {
      this.appendValueInput("EXPR")
          .setCheck(null)
          .appendField("AFFICHER");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(290);
      this.setTooltip("");
      this.setHelpUrl("");
    }
  };
};

// Define Generator
export const generator = new Blockly.Generator('VARQUEST');

// @ts-ignore
generator.orderOverrides = function(order) {
    return order;
}

const gen = generator as any;

gen['program'] = function(block: any) {
  var name = block.getFieldValue('NAME');
  var vars = generator.statementToCode(block, 'VARIABLES');
  var body = generator.statementToCode(block, 'BODY');
  return 'ALGORITHME ' + name + '\nVARIABLES\n' + vars + 'DEBUT\n' + body + 'FIN';
};

gen['variable_decl'] = function(block: any) {
  var name = block.getFieldValue('NAME');
  var type = block.getFieldValue('TYPE');
  return '    ' + name + ' : ' + type + '\n';
};

gen['assignment'] = function(block: any) {
  var variable = block.getFieldValue('VAR');
  var value = generator.valueToCode(block, 'VALUE', 0) || '0';
  return '    ' + variable + ' <- ' + value + '\n';
};

gen['print'] = function(block: any) {
  var value = generator.valueToCode(block, 'EXPR', 0) || '""';
  return '    AFFICHER(' + value + ')\n';
};

gen['math_number'] = function(block: any) {
  var code = block.getFieldValue('NUM');
  return [code, 0];
};

gen['text'] = function(block: any) {
  var code = block.getFieldValue('TEXT');
  return ['"' + code + '"', 0];
};

gen['math_arithmetic'] = function(block: any) {
  var operator = block.getFieldValue('OP');
  var order = 0;
  var argument0 = generator.valueToCode(block, 'A', order) || '0';
  var argument1 = generator.valueToCode(block, 'B', order) || '0';
  var code;
  switch (operator) {
    case 'ADD': code = argument0 + ' + ' + argument1; break;
    case 'MINUS': code = argument0 + ' - ' + argument1; break;
    case 'MULTIPLY': code = argument0 + ' * ' + argument1; break;
    case 'DIVIDE': code = argument0 + ' / ' + argument1; break;
    case 'POWER': code = argument0 + ' ^ ' + argument1; break;
  }
  return [code, order];
};

gen.scrub_ = function(block: any, code: string) {
  var nextBlock = block.nextConnection && block.nextConnection.targetBlock();
  var nextCode = generator.blockToCode(nextBlock);
  return code + nextCode;
};
