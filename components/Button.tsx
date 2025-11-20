import React from 'react';
import { ButtonType, CalculatorButtonProps } from '../types';

const Button: React.FC<CalculatorButtonProps> = ({ 
  label, 
  value, 
  type, 
  onClick, 
  doubleWidth = false,
  active = false,
  icon
}) => {
  
  // Determine base styling based on type
  let baseClasses = "flex items-center justify-center text-3xl font-medium transition-all duration-200 active:scale-90 select-none touch-manipulation";
  let colorClasses = "";
  
  switch (type) {
    case ButtonType.Operator:
      colorClasses = active 
        ? "bg-white text-orange-500" 
        : "bg-orange-500 text-white hover:bg-orange-400";
      break;
    case ButtonType.Function:
    case ButtonType.Action:
      if (label === 'AC' || label === '+/-' || label === '%') {
        colorClasses = "bg-neutral-300 text-black hover:bg-neutral-200";
      } else {
        colorClasses = "bg-neutral-700 text-white hover:bg-neutral-600";
      }
      break;
    case ButtonType.Number:
      colorClasses = "bg-neutral-800 text-white hover:bg-neutral-700";
      break;
    case ButtonType.Memory:
       colorClasses = "bg-neutral-900 text-neutral-300 border border-neutral-800 text-xl";
       break;
  }

  // iOS Calculator buttons are circles, except 0 which is a pill
  const shapeClasses = doubleWidth ? "rounded-full pl-8 justify-start" : "rounded-full";
  const sizeClasses = doubleWidth ? "w-full aspect-[2.1/1]" : "w-full aspect-square";

  return (
    <button
      className={`${baseClasses} ${colorClasses} ${shapeClasses} ${sizeClasses} ${doubleWidth ? '' : ''}`}
      onClick={() => onClick(value || label)}
      type="button"
    >
      {icon ? icon : label}
    </button>
  );
};

export default React.memo(Button);