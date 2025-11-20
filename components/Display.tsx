import React, { useEffect, useRef, useState } from 'react';

interface DisplayProps {
  value: string;
  previousValue: string;
  operator: string | null;
  isAiMode: boolean;
}

const Display: React.FC<DisplayProps> = ({ value, previousValue, operator, isAiMode }) => {
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  // Auto-resize text logic
  useEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;

    if (container && text) {
      const containerWidth = container.clientWidth;
      const textWidth = text.scrollWidth;
      
      if (textWidth > containerWidth) {
        const newScale = containerWidth / textWidth;
        setScale(Math.max(newScale, 0.3)); // Don't shrink below 30%
      } else {
        setScale(1);
      }
    }
  }, [value]);

  return (
    <div className="w-full flex flex-col items-end justify-end px-6 pb-4 pt-20 flex-grow">
      {/* Top small display for history/context */}
      <div className="h-8 text-neutral-400 text-lg font-light mb-1 flex gap-2">
        {isAiMode && <span className="text-purple-400 font-bold animate-pulse">✨ AI Mode</span>}
        {!isAiMode && previousValue && (
          <span>{previousValue} {operator}</span>
        )}
      </div>

      {/* Main Display */}
      <div 
        ref={containerRef}
        className="w-full flex justify-end items-end h-24 overflow-hidden"
      >
        <span 
          ref={textRef}
          className="text-white font-light whitespace-nowrap origin-right transition-transform duration-100"
          style={{ 
            fontSize: '5rem',
            transform: `scale(${scale})` 
          }}
        >
          {value}
        </span>
      </div>
    </div>
  );
};

export default Display;