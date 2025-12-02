import peggy from 'peggy';
import { grammar } from './grammar';
import { ASTNode, ProgramNode } from './types';

export class Parser {
  private static instance: Parser;
  private parser: any;

  private constructor() {
    try {
      this.parser = peggy.generate(grammar);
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
