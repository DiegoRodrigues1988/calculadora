import React from 'react';

export enum ButtonType {
  Number = 'NUMBER',
  Operator = 'OPERATOR',
  Action = 'ACTION', // Clear, Delete, Equals
  Function = 'FUNCTION', // Scientific or AI triggers
  Memory = 'MEMORY'
}

export enum ThemeColor {
  Dark = 'bg-neutral-800',
  Light = 'bg-neutral-300',
  Orange = 'bg-orange-500',
  Black = 'bg-black',
  Gray = 'bg-neutral-500'
}

export interface CalculationHistory {
  expression: string;
  result: string;
  isAi: boolean;
  timestamp: number;
}

export type CalculatorButtonProps = {
  label: string;
  value?: string;
  type: ButtonType;
  onClick: (val: string) => void;
  doubleWidth?: boolean;
  active?: boolean;
  icon?: React.ReactNode;
};