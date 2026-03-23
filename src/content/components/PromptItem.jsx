// Root code
// import React, { useState, useRef, useEffect } from 'react'; // Added useEffect
// import { createPortal } from 'react-dom';

// const PromptItem = ({ prompt }) => {
//   const [showTooltip, setShowTooltip] = useState(false);
//   const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  
//   const timerRef = useRef(null);
//   const itemRef = useRef(null);

//   // FIX 1: Destroy the timer if the component disappears
//   useEffect(() => {
//     return () => clearTimeout(timerRef.current);
//   }, []);

//   // FIX 2: Scroll Killswitch. Instantly hides tooltip if the user scrolls the page or sidebar!
//   useEffect(() => {
//     const handleScroll = () => {
//       if (showTooltip) {
//         setShowTooltip(false);
//         clearTimeout(timerRef.current);
//       }
//     };
    
//     // The 'true' parameter ensures we catch the scroll event from ANY container on the page
//     window.addEventListener('scroll', handleScroll, true); 
//     return () => window.removeEventListener('scroll', handleScroll, true);
//   }, [showTooltip]);

//   const handleMouseEnter = () => {
//     // 0.35 second (350ms) delay
//     timerRef.current = setTimeout(() => {
//       if (itemRef.current) {
//         const rect = itemRef.current.getBoundingClientRect();
//         setTooltipPos({ 
//           top: rect.top + (rect.height / 2), 
//           left: rect.left - 12 // 12px gap from the left edge of the sidebar item
//         });
//         setShowTooltip(true);
//       }
//     }, 350); 
//   };

//   const handleMouseLeave = () => {
//     clearTimeout(timerRef.current);
//     setShowTooltip(false);
//   };

//   const handleClick = () => {
//     // FIX 3: Force close the tooltip the moment you click it
//     clearTimeout(timerRef.current);
//     setShowTooltip(false);
    
//     // Your perfect navigation logic remains untouched
//     const element = document.querySelector(`[data-chat-nav-id="${prompt.id}"]`);
//     if (element) {
//       element.scrollIntoView({ behavior: 'smooth', block: 'center' });
//     }
//   };

//   return (
//     <>
//       <li 
//         ref={itemRef}
//         onClick={handleClick}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//         className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg cursor-pointer hover:bg-[#2A2B32] transition-colors shadow-sm flex flex-col gap-1"
//       >
//         <span className="text-xs text-blue-400 font-mono tracking-wide">[{prompt.timestamp}]</span>
        
//         <span className="text-[#eceff4] text-[13px] line-clamp-2 leading-relaxed">
//           {prompt.text}
//         </span>
//       </li>

//       {/* PORTAL TOOLTIP: Breaks entirely out of the sidebar using createPortal */}
//       {showTooltip && createPortal(
//         <div 
//           style={{ 
//             top: `${tooltipPos.top}px`, 
//             left: `${tooltipPos.left}px`,
//             transform: 'translate(-100%, -50%)' // Pushes it fully to the left side
//           }}
//           className="fixed z-100000 w-max max-w-112.5 p-4 bg-[#1e293b] text-[#eceff4] border border-[#334155] rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.8)] pointer-events-none text-[13px] leading-relaxed whitespace-pre-wrap wrap-break-word"
//         >
//           {prompt.fullText}
//         </div>,
//         document.body
//       )}
//     </>
//   );
// };

// export default PromptItem;


// Child code
// import React, { useState, useRef, useEffect } from 'react'; // Added useEffect
// import { createPortal } from 'react-dom';

// const PromptItem = ({ prompt, isStarred, onToggleStar }) => { // NEW: Receive star props
//   const [showTooltip, setShowTooltip] = useState(false);
//   const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  
//   const timerRef = useRef(null);
//   const itemRef = useRef(null);

//   // FIX 1: Destroy the timer if the component disappears
//   useEffect(() => {
//     return () => clearTimeout(timerRef.current);
//   }, []);

//   // FIX 2: Scroll Killswitch. Instantly hides tooltip if the user scrolls the page or sidebar!
//   useEffect(() => {
//     const handleScroll = () => {
//       if (showTooltip) {
//         setShowTooltip(false);
//         clearTimeout(timerRef.current);
//       }
//     };
    
//     // The 'true' parameter ensures we catch the scroll event from ANY container on the page
//     window.addEventListener('scroll', handleScroll, true); 
//     return () => window.removeEventListener('scroll', handleScroll, true);
//   }, [showTooltip]);

//   const handleMouseEnter = () => {
//     // 0.35 second (350ms) delay
//     timerRef.current = setTimeout(() => {
//       if (itemRef.current) {
//         const rect = itemRef.current.getBoundingClientRect();
//         setTooltipPos({ 
//           top: rect.top + (rect.height / 2), 
//           left: rect.left - 12 // 12px gap from the left edge of the sidebar item
//         });
//         setShowTooltip(true);
//       }
//     }, 350); 
//   };

//   const handleMouseLeave = () => {
//     clearTimeout(timerRef.current);
//     setShowTooltip(false);
//   };

//   const handleClick = () => {
//     // FIX 3: Force close the tooltip the moment you click it
//     clearTimeout(timerRef.current);
//     setShowTooltip(false);
    
//     // Your perfect navigation logic remains untouched
//     const element = document.querySelector(`[data-chat-nav-id="${prompt.id}"]`);
//     if (element) {
//       element.scrollIntoView({ behavior: 'smooth', block: 'center' });
//     }
//   };

//   return (
//     <>
//       <li 
//         ref={itemRef}
//         onClick={handleClick}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//         className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg cursor-pointer hover:bg-[#2A2B32] transition-colors shadow-sm flex flex-col gap-1"
//       >
//         {/* NEW: Flex container holds the timestamp and the interactive star icon */}
//         <div className="flex justify-between items-center w-full">
//           <span className="text-xs text-blue-400 font-mono tracking-wide">[{prompt.timestamp}]</span>
          
//           <button
//             onClick={(e) => {
//               e.stopPropagation(); // CRITICAL: This stops the click from triggering navigation!
//               onToggleStar();
//             }}
//             title={isStarred ? "Remove from starred" : "Star this prompt"}
//             className={`text-[16px] leading-none transition-transform hover:scale-110 ${isStarred ? 'text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]' : 'text-slate-500 hover:text-slate-300'}`}
//           >
//             {isStarred ? '★' : '☆'}
//           </button>
//         </div>
        
//         <span className="text-[#eceff4] text-[13px] line-clamp-2 leading-relaxed">
//           {prompt.text}
//         </span>
//       </li>

//       {/* PORTAL TOOLTIP: Breaks entirely out of the sidebar using createPortal */}
//       {showTooltip && createPortal(
//         <div 
//           style={{ 
//             top: `${tooltipPos.top}px`, 
//             left: `${tooltipPos.left}px`,
//             transform: 'translate(-100%, -50%)' // Pushes it fully to the left side
//           }}
//           className="fixed z-100000 w-max max-w-112.5 p-4 bg-[#1e293b] text-[#eceff4] border border-[#334155] rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.8)] pointer-events-none text-[13px] leading-relaxed whitespace-pre-wrap wrap-break-word"
//         >
//           {prompt.fullText}
//         </div>,
//         document.body
//       )}
//     </>
//   );
// };

// export default PromptItem;

// child code 3
// import React, { useState, useRef, useEffect } from 'react'; 
// import { createPortal } from 'react-dom';

// const PromptItem = ({ prompt, isStarred, onToggleStar }) => { 
//   const [showTooltip, setShowTooltip] = useState(false);
//   const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  
//   const timerRef = useRef(null);
//   const itemRef = useRef(null);

//   useEffect(() => {
//     return () => clearTimeout(timerRef.current);
//   }, []);

//   useEffect(() => {
//     const handleScroll = () => {
//       setShowTooltip(false);
//       clearTimeout(timerRef.current);
//     };
    
//     window.addEventListener('scroll', handleScroll, true); 
//     return () => window.removeEventListener('scroll', handleScroll, true);
//   }, []);

//   const handleMouseEnter = () => {
//     clearTimeout(timerRef.current);
    
//     timerRef.current = setTimeout(() => {
//       if (itemRef.current) {
//         const rect = itemRef.current.getBoundingClientRect();
//         setTooltipPos({ 
//           top: rect.top + (rect.height / 2), 
//           left: rect.left - 12 
//         });
//         setShowTooltip(true);
//       }
//     }, 350); 
//   };

//   const handleMouseLeave = () => {
//     clearTimeout(timerRef.current);
//     setShowTooltip(false);
//   };

//   const handleClick = () => {
//     clearTimeout(timerRef.current);
//     setShowTooltip(false); 
    
//     try {
//       const element = document.querySelector(`[data-chat-nav-id="${prompt.id}"]`);
//       if (element) {
//         element.scrollIntoView({ behavior: 'smooth', block: 'center' });
//       }
//     } catch (err) {
//       console.error("Navigation click failed. Ensure the ID is valid.", err);
//     }
//   };

//   return (
//     <>
//       <li 
//         ref={itemRef}
//         onClick={handleClick}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//         className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg cursor-pointer hover:bg-[#2A2B32] transition-colors shadow-sm flex flex-col gap-1"
//       >
//         <div className="flex justify-between items-center w-full">
//           <span className="text-xs text-blue-400 font-mono tracking-wide">[{prompt.timestamp}]</span>
          
//           <button
//             onClick={(e) => {
//               e.stopPropagation(); 
//               onToggleStar();
//             }}
//             title={isStarred ? "Remove from starred" : "Star this prompt"}
//             className={`text-[16px] leading-none transition-transform hover:scale-110 ${isStarred ? 'text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]' : 'text-slate-500 hover:text-slate-300'}`}
//           >
//             {isStarred ? '★' : '☆'}
//           </button>
//         </div>
        
//         <span className="text-[#eceff4] text-[13px] line-clamp-2 leading-relaxed">
//           {prompt.text}
//         </span>
//       </li>

//       {showTooltip && createPortal(
//         <div 
//           style={{ 
//             top: `${tooltipPos.top}px`, 
//             left: `${tooltipPos.left}px`,
//             transform: 'translate(-100%, -50%)' 
//           }}
//           // FIX: pointer-events-none prevents the tooltip from silently blocking your clicks!
//           className="fixed z-[100000] w-max max-w-[450px] p-4 bg-[#1e293b] text-[#eceff4] border border-[#334155] rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.8)] pointer-events-none text-[13px] leading-relaxed whitespace-pre-wrap break-words"
//         >
//           {prompt.fullText}
//         </div>,
//         document.body
//       )}
//     </>
//   );
// };

// export default PromptItem;



// child code
// import React, { useState, useRef, useEffect } from 'react'; 
// import { createPortal } from 'react-dom';

// const PromptItem = ({ prompt, isStarred, onToggleStar }) => { 
//   const [showTooltip, setShowTooltip] = useState(false);
//   const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  
//   const timerRef = useRef(null);
//   const itemRef = useRef(null);

//   useEffect(() => {
//     return () => clearTimeout(timerRef.current);
//   }, []);

//   useEffect(() => {
//     const handleScroll = () => {
//       setShowTooltip(false);
//       clearTimeout(timerRef.current);
//     };
    
//     window.addEventListener('scroll', handleScroll, true); 
//     return () => window.removeEventListener('scroll', handleScroll, true);
//   }, []);

//   const handleMouseEnter = () => {
//     clearTimeout(timerRef.current);
    
//     timerRef.current = setTimeout(() => {
//       if (itemRef.current) {
//         const rect = itemRef.current.getBoundingClientRect();
//         setTooltipPos({ 
//           top: rect.top + (rect.height / 2), 
//           left: rect.left - 12 
//         });
//         setShowTooltip(true);
//       }
//     }, 350); 
//   };

//   const handleMouseLeave = () => {
//     clearTimeout(timerRef.current);
//     setShowTooltip(false);
//   };

//   const handleClick = () => {
//     clearTimeout(timerRef.current);
//     setShowTooltip(false); 
    
//     try {
//       const element = document.querySelector(`[data-chat-nav-id="${prompt.id}"]`);
//       if (element) {
//         element.scrollIntoView({ behavior: 'smooth', block: 'center' });
//       }
//     } catch (err) {
//       console.error("Navigation click failed. Ensure the ID is valid.", err);
//     }
//   };

//   return (
//     <>
//       <li 
//         ref={itemRef}
//         onClick={handleClick}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//         className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg cursor-pointer hover:bg-[#2A2B32] transition-colors shadow-sm flex flex-col gap-1"
//       >
//         <div className="flex justify-between items-center w-full">
//           <span className="text-xs text-blue-400 font-mono tracking-wide">[{prompt.timestamp}]</span>
          
//           <button
//             onClick={(e) => {
//               e.stopPropagation(); 
//               onToggleStar();
//             }}
//             title={isStarred ? "Remove from starred" : "Star this prompt"}
//             className={`text-[16px] leading-none transition-transform hover:scale-110 ${isStarred ? 'text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]' : 'text-slate-500 hover:text-slate-300'}`}
//           >
//             {isStarred ? '★' : '☆'}
//           </button>
//         </div>
        
//         <span className="text-[#eceff4] text-[13px] line-clamp-2 leading-relaxed">
//           {prompt.text}
//         </span>
//       </li>

//       {showTooltip && createPortal(
//         <div 
//           style={{ 
//             top: `${tooltipPos.top}px`, 
//             left: `${tooltipPos.left}px`,
//             transform: 'translate(-100%, -50%)' 
//           }}
//           className="fixed z-[100000] w-max max-w-[450px] p-4 bg-[#1e293b] text-[#eceff4] border border-[#334155] rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.8)] pointer-events-none text-[13px] leading-relaxed whitespace-pre-wrap break-words"
//         >
//           {prompt.fullText}
//         </div>,
//         document.body
//       )}
//     </>
//   );
// };

// export default PromptItem;

// child working code
// import React, { useState, useRef, useEffect } from 'react'; 
// import { createPortal } from 'react-dom';

// const PromptItem = ({ prompt, isStarred, onToggleStar }) => { 
//   const [showTooltip, setShowTooltip] = useState(false);
//   const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  
//   const timerRef = useRef(null);
//   const closeTimerRef = useRef(null); 
//   const itemRef = useRef(null);
  
//   // NEW: A reference to the tooltip itself to protect it from the scroll-killer
//   const tooltipRef = useRef(null);

//   useEffect(() => {
//     return () => {
//       clearTimeout(timerRef.current);
//       clearTimeout(closeTimerRef.current);
//     };
//   }, []);

//   useEffect(() => {
//     const handleScroll = (e) => {
//       // FIX: If the scroll event originated INSIDE the tooltip, do nothing! Let it scroll.
//       if (tooltipRef.current && (e.target === tooltipRef.current || tooltipRef.current.contains(e.target))) {
//         return;
//       }
      
//       // Otherwise, if they scroll the main page, close the tooltip.
//       setShowTooltip(false);
//       clearTimeout(timerRef.current);
//       clearTimeout(closeTimerRef.current);
//     };
    
//     // The 'true' here means it catches all scrolls, which is why we needed the shield above!
//     window.addEventListener('scroll', handleScroll, true); 
//     return () => window.removeEventListener('scroll', handleScroll, true);
//   }, []);

//   const handleMouseEnter = () => {
//     clearTimeout(closeTimerRef.current); 
//     clearTimeout(timerRef.current);
    
//     timerRef.current = setTimeout(() => {
//       if (itemRef.current) {
//         const rect = itemRef.current.getBoundingClientRect();
//         setTooltipPos({ 
//           top: rect.top + (rect.height / 2), 
//           left: rect.left - 12 
//         });
//         setShowTooltip(true);
//       }
//     }, 350); 
//   };

//   const handleMouseLeave = () => {
//     clearTimeout(timerRef.current);
//     closeTimerRef.current = setTimeout(() => {
//       setShowTooltip(false);
//     }, 150);
//   };

//   const handleTooltipMouseEnter = () => {
//     clearTimeout(closeTimerRef.current);
//   };

//   const handleTooltipMouseLeave = () => {
//     closeTimerRef.current = setTimeout(() => {
//       setShowTooltip(false);
//     }, 150);
//   };

//   const handleClick = () => {
//     clearTimeout(timerRef.current);
//     clearTimeout(closeTimerRef.current);
//     setShowTooltip(false); 
    
//     try {
//       const element = document.querySelector(`[data-chat-nav-id="${prompt.id}"]`);
//       if (element) {
//         element.scrollIntoView({ behavior: 'smooth', block: 'center' });
//       }
//     } catch (err) {
//       console.error("Navigation click failed. Ensure the ID is valid.", err);
//     }
//   };

//   return (
//     <>
//       <li 
//         ref={itemRef}
//         onClick={handleClick}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//         className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg cursor-pointer hover:bg-[#2A2B32] transition-colors shadow-sm flex flex-col gap-1 relative"
//       >
//         <div className="flex justify-between items-center w-full">
//           <span className="text-xs text-blue-400 font-mono tracking-wide">[{prompt.timestamp}]</span>
          
//           <button
//             onClick={(e) => {
//               e.stopPropagation(); 
//               onToggleStar();
//             }}
//             title={isStarred ? "Remove from starred" : "Star this prompt"}
//             className={`text-[16px] leading-none transition-transform hover:scale-110 ${isStarred ? 'text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]' : 'text-slate-500 hover:text-slate-300'}`}
//           >
//             {isStarred ? '★' : '☆'}
//           </button>
//         </div>
        
//         <span className="text-[#eceff4] text-[13px] line-clamp-2 leading-relaxed">
//           {prompt.text}
//         </span>
//       </li>

//       {showTooltip && createPortal(
//         <div 
//           ref={tooltipRef}
//           onMouseEnter={handleTooltipMouseEnter}
//           onMouseLeave={handleTooltipMouseLeave}
//           style={{ 
//             top: `${tooltipPos.top}px`, 
//             left: `${tooltipPos.left}px`,
//             transform: 'translate(-100%, -50%)' 
//           }}
//           /* FIX: Upgraded Scrollbar CSS
//              - overflow-y-auto ensures it only appears if the prompt is actually tall
//              - The Webkit pseudo-elements force the browser to ALWAYS show the scrollbar thumb
//              - Added a nice thick gray pill-shape that matches your UI
//           */
//           className="fixed z-[100000] w-max max-w-[450px] max-h-[400px] overflow-y-auto overscroll-contain p-4 bg-[#1e293b] text-[#eceff4] border border-[#334155] rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.8)] text-[13px] leading-relaxed whitespace-pre-wrap break-words cursor-auto 
//           scrollbar-thin scrollbar-thumb-[#475569] scrollbar-track-transparent 
//           [&::-webkit-scrollbar]:w-[10px] 
//           [&::-webkit-scrollbar-track]:bg-transparent 
//           [&::-webkit-scrollbar-thumb]:bg-[#475569] 
//           [&::-webkit-scrollbar-thumb]:rounded-full 
//           [&::-webkit-scrollbar-thumb]:border-[2px] 
//           [&::-webkit-scrollbar-thumb]:border-solid 
//           [&::-webkit-scrollbar-thumb]:border-[#1e293b] 
//           hover:[&::-webkit-scrollbar-thumb]:bg-[#64748b]"
//         >
//           {prompt.fullText}
//         </div>,
//         document.body
//       )}
//     </>
//   );
// };

// export default PromptItem;

import React, { useState, useRef, useEffect } from 'react'; 
import { createPortal } from 'react-dom';

const PromptItem = ({ prompt, isStarred, onToggleStar }) => { 
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  
  const timerRef = useRef(null);
  const closeTimerRef = useRef(null); 
  const itemRef = useRef(null);
  const tooltipRef = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const handleScroll = (e) => {
      if (tooltipRef.current && (e.target === tooltipRef.current || tooltipRef.current.contains(e.target))) {
        return;
      }
      setShowTooltip(false);
      clearTimeout(timerRef.current);
      clearTimeout(closeTimerRef.current);
    };
    
    window.addEventListener('scroll', handleScroll, true); 
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, []);

  const handleMouseEnter = () => {
    clearTimeout(closeTimerRef.current); 
    clearTimeout(timerRef.current);
    
    timerRef.current = setTimeout(() => {
      if (itemRef.current) {
        const rect = itemRef.current.getBoundingClientRect();
        setTooltipPos({ 
          top: rect.top + (rect.height / 2), 
          left: rect.left - 12 
        });
        setShowTooltip(true);
      }
    }, 350); 
  };

  const handleMouseLeave = () => {
    clearTimeout(timerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setShowTooltip(false);
    }, 150);
  };

  const handleTooltipMouseEnter = () => {
    clearTimeout(closeTimerRef.current);
  };

  const handleTooltipMouseLeave = () => {
    closeTimerRef.current = setTimeout(() => {
      setShowTooltip(false);
    }, 150);
  };

  const handleClick = () => {
    clearTimeout(timerRef.current);
    clearTimeout(closeTimerRef.current);
    setShowTooltip(false); 
    
    try {
      const element = document.querySelector(`[data-chat-nav-id="${prompt.id}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch (err) {
      console.error("Navigation click failed. Ensure the ID is valid.", err);
    }
  };

  return (
    <>
      <li 
        ref={itemRef}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg cursor-pointer hover:bg-[#2A2B32] transition-colors shadow-sm flex flex-col gap-1 relative"
      >
        <div className="flex justify-between items-center w-full">
          <span className="text-xs text-blue-400 font-mono tracking-wide">[{prompt.timestamp}]</span>
          
          <button
            onClick={(e) => {
              e.stopPropagation(); 
              onToggleStar();
            }}
            title={isStarred ? "Remove from starred" : "Star this prompt"}
            className={`text-[16px] leading-none transition-transform hover:scale-110 ${isStarred ? 'text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {isStarred ? '★' : '☆'}
          </button>
        </div>
        
        <span className="text-[#eceff4] text-[13px] line-clamp-2 leading-relaxed">
          {prompt.text}
        </span>
      </li>

      {showTooltip && createPortal(
        <div 
          ref={tooltipRef}
          onMouseEnter={handleTooltipMouseEnter}
          onMouseLeave={handleTooltipMouseLeave}
          style={{ 
            top: `${tooltipPos.top}px`, 
            left: `${tooltipPos.left}px`,
            transform: 'translate(-100%, -50%)' 
          }}
          /* FIX: The Ultimate "Always Visible" Custom Scrollbar
            - Track is now #0f172a (very dark) to clearly carve out a visible scroll lane.
            - Thumb is now #94a3b8 (bright slate) so it catches the eye instantly without hovering.
            - pr-2 prevents the text from hugging the scrollbar too tightly.
          */
          className="fixed z-[100000] w-max max-w-[450px] max-h-[400px] overflow-y-auto overscroll-contain p-4 pr-2 bg-[#1e293b] text-[#eceff4] border border-[#334155] rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.8)] text-[13px] leading-relaxed whitespace-pre-wrap break-words cursor-auto 
          [&::-webkit-scrollbar]:w-[12px] 
          [&::-webkit-scrollbar-track]:bg-[#0f172a] 
          [&::-webkit-scrollbar-track]:rounded-r-lg 
          [&::-webkit-scrollbar-thumb]:bg-[#94a3b8] 
          hover:[&::-webkit-scrollbar-thumb]:bg-[#cbd5e1] 
          [&::-webkit-scrollbar-thumb]:rounded-full 
          [&::-webkit-scrollbar-thumb]:border-[3px] 
          [&::-webkit-scrollbar-thumb]:border-solid 
          [&::-webkit-scrollbar-thumb]:border-[#0f172a]"
        >
          {prompt.fullText}
        </div>,
        document.body
      )}
    </>
  );
};

export default PromptItem;