import React, { useEffect, useRef } from 'react';
import * as Blockly from 'blockly';
import { defineBlocks, generator } from '@/lib/blockly-config';
import { useStore } from '@/lib/store';

// Define blocks once
defineBlocks();

export function BlocklyEditor() {
  const blocklyDiv = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const { setCode } = useStore();

  useEffect(() => {
    if (!blocklyDiv.current) return;

    // Use 'any' cast to bypass strict type checking on inject options if needed
    workspaceRef.current = Blockly.inject(blocklyDiv.current, {
      toolbox: {
        kind: "categoryToolbox",
        contents: [
          {
            kind: "category",
            name: "Structure",
            colour: 230,
            contents: [
              { kind: "block", type: "program" },
              { kind: "block", type: "variable_decl" },
            ]
          },
          {
            kind: "category",
            name: "Actions",
            colour: 210,
            contents: [
              { kind: "block", type: "assignment" },
              { kind: "block", type: "print" },
            ]
          },
          {
            kind: "category",
            name: "Valeurs",
            colour: 100,
            contents: [
              { kind: "block", type: "math_number" },
              { kind: "block", type: "text" },
              { kind: "block", type: "math_arithmetic" },
            ]
          }
        ]
      } as any, // Cast toolbox to any to avoid complex type matching issues
      grid: {
        spacing: 20,
        length: 3,
        colour: '#ccc',
        snap: true
      },
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1.0,
        maxScale: 3,
        minScale: 0.3,
        scaleSpeed: 1.2
      },
      trashcan: true
    });

    const updateCode = () => {
        if (workspaceRef.current) {
            const code = generator.workspaceToCode(workspaceRef.current);
            setCode(code);
        }
    };

    workspaceRef.current.addChangeListener(updateCode);

    // Initialize with a basic program block
    const programBlock = workspaceRef.current.newBlock('program');
    programBlock.initSvg();
    programBlock.render();
    programBlock.moveBy(50, 50);
    
    return () => {
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
      }
    };
  }, []);

  return (
    <div className="w-full h-full relative">
        <div ref={blocklyDiv} className="absolute inset-0" />
    </div>
  );
}
