// Root code
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); // Default width is 288px (Tailwind w-72)
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
  
//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 

//   // --- 1. PROMPT EXTRACTION ---
//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
//       const extracted = Array.from(elements).map((el) => {
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const fullText = textEl.textContent || textEl.innerText || "User Prompt";
        
//         let id = el.getAttribute('data-chat-nav-id');
//         if (!id) {
//             id = `nav-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       });
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) return extracted;
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
//       if (shouldUpdate) extractPrompts();
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => observer.disconnect();
//   }, []);

//   // --- 2. DRAGGING & RESIZING ENGINE ---
//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); // Prevents triggering the move drag
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       // Logic for moving the entire sidebar
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       // Logic for resizing the width
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         // Set constraints: Minimum 200px wide, Maximum 800px wide
//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   // --- 3. RENDER UI ---
//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-99999 font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           {/* THE RESIZE HANDLE: Hidden overlay on the left edge */}
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <ul className="flex-1 space-y-3 p-3 overflow-y-auto pb-24">
//             {prompts.map((p) => (
//               <PromptItem key={p.id} prompt={p} />
//             ))}
//             {prompts.length === 0 && <p className="text-sm text-slate-400 text-center mt-4">No prompts found yet.</p>}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;

// Child code 1
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); // Default width is 288px (Tailwind w-72)
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
  
//   // NEW: State for Tabs and Persistent Stars
//   const [activeTab, setActiveTab] = useState('all'); // 'all' or 'starred'
//   const starKey = `nav-stars-${window.location.pathname}`;
//   const [starredIds, setStarredIds] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem(starKey) || '[]');
//     } catch (e) {
//       return [];
//     }
//   });

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 

//   // NEW: Function to toggle and save stars securely
//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       localStorage.setItem(starKey, JSON.stringify(next));
//       return next;
//     });
//   };

//   // --- 1. PROMPT EXTRACTION (Untouched) ---
//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
//       const extracted = Array.from(elements).map((el) => {
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const fullText = textEl.textContent || textEl.innerText || "User Prompt";
        
//         let id = el.getAttribute('data-chat-nav-id');
//         if (!id) {
//             id = `nav-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       });
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) return extracted;
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
//       if (shouldUpdate) extractPrompts();
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => observer.disconnect();
//   }, []);

//   // --- 2. DRAGGING & RESIZING ENGINE (Untouched) ---
//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); // Prevents triggering the move drag
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       // Logic for moving the entire sidebar
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       // Logic for resizing the width
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         // Set constraints: Minimum 200px wide, Maximum 800px wide
//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   // NEW: Logic to filter prompts based on the active tab
//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   // --- 3. RENDER UI ---
//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-99999 font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           {/* THE RESIZE HANDLE: Hidden overlay on the left edge */}
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           {/* NEW: Side-by-Side Tabs UI */}
//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           <ul className="flex-1 space-y-3 p-3 overflow-y-auto pb-24">
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;


// Child code 2
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); 
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
  
//   const [activeTab, setActiveTab] = useState('all'); 
  
//   // Create a highly specific storage key so stars don't bleed across different chats
//   const starKey = `nav-stars-${window.location.hostname}${window.location.pathname}`;
//   const [starredIds, setStarredIds] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem(starKey) || '[]');
//     } catch (e) {
//       return [];
//     }
//   });

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 

//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       localStorage.setItem(starKey, JSON.stringify(next));
//       return next;
//     });
//   };

//   // --- 1. PROMPT EXTRACTION ---
//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
//       const extracted = Array.from(elements).map((el, index) => {
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const fullText = textEl.textContent || textEl.innerText || "User Prompt";
        
//         let id = el.getAttribute('data-chat-nav-id');
//         if (!id) {
//             // FIX: Bulletproof ID generation. Strips ALL special characters to prevent navigation crashes.
//             const cleanText = fullText.replace(/[^a-zA-Z0-9]/g, '').substring(0, 25);
//             id = `nav-${index}-${cleanText}-${fullText.length}`;
//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       });
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) return extracted;
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
//       if (shouldUpdate) extractPrompts();
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => observer.disconnect();
//   }, []);

//   // --- 2. DRAGGING & RESIZING ENGINE ---
//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); 
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   // --- 3. RENDER UI ---
//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           <ul className="flex-1 space-y-3 p-3 overflow-y-auto pb-24">
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;

// child code 3
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); 
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
  
//   const [activeTab, setActiveTab] = useState('all'); 
  
//   // FIX: Dynamic URL Tracking States
//   const [currentPath, setCurrentPath] = useState(window.location.pathname);
//   const starKey = `nav-stars-${window.location.hostname}${currentPath}`;
  
//   const [starredIds, setStarredIds] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem(starKey) || '[]');
//     } catch (e) {
//       return [];
//     }
//   });

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 

//   // FIX: URL Tracker! 
//   // Gemini changes URLs dynamically without reloading the page. This catches the change instantly.
//   useEffect(() => {
//     const urlChecker = setInterval(() => {
//       if (window.location.pathname !== currentPath) {
//         const newPath = window.location.pathname;
//         setCurrentPath(newPath); // Update to the real chat URL
        
//         // Load the correct stars for this specific chat
//         const newStarKey = `nav-stars-${window.location.hostname}${newPath}`;
//         try {
//           setStarredIds(JSON.parse(localStorage.getItem(newStarKey) || '[]'));
//         } catch(e) {
//           setStarredIds([]);
//         }
//       }
//     }, 500); // Runs in the background, takes practically 0 CPU power

//     return () => clearInterval(urlChecker);
//   }, [currentPath]);

//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       localStorage.setItem(starKey, JSON.stringify(next));
//       return next;
//     });
//   };

//   // --- 1. PROMPT EXTRACTION ---
//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
//       const extracted = Array.from(elements).map((el, index) => {
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const fullText = textEl.textContent || textEl.innerText || "User Prompt";
        
//         let id = el.getAttribute('data-chat-nav-id');
//         if (!id) {
//             const cleanText = fullText.replace(/[^a-zA-Z0-9]/g, '').substring(0, 25);
//             id = `nav-${index}-${cleanText}-${fullText.length}`;
//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       });
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) return extracted;
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
//       if (shouldUpdate) extractPrompts();
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => observer.disconnect();
//   }, []); // Notice we left this dependency array alone so it doesn't break extraction

//   // --- 2. DRAGGING & RESIZING ENGINE ---
//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); 
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   // --- 3. RENDER UI ---
//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           <ul className="flex-1 space-y-3 p-3 overflow-y-auto pb-24">
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;













// child code 3
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); 
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeTab, setActiveTab] = useState('all'); 
  
//   const [currentPath, setCurrentPath] = useState(window.location.pathname);
//   const starKey = `nav-stars-${window.location.hostname}${currentPath}`;
  
//   const [starredIds, setStarredIds] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem(starKey) || '[]');
//     } catch (e) {
//       return [];
//     }
//   });

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 
//   const listRef = useRef(null);

//   // NEW UX STATES: Scroll position, unread count, and typing detection
//   const [isScrolledUp, setIsScrolledUp] = useState(false);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [isTyping, setIsTyping] = useState(false);
  
//   // Refs to keep track of state inside event listeners without causing stale closures
//   const isScrolledUpRef = useRef(false);
//   const typingTimeout = useRef(null);

//   // NEW UX: Listen to the webpage to detect when you are typing a prompt
//   useEffect(() => {
//     const handleInput = (e) => {
//       const target = e.target;
//       // Check if typing in a textarea or a contenteditable div (standard for AI chats)
//       if (target.tagName === 'TEXTAREA' || target.isContentEditable) {
//         if (target.value?.trim() || target.textContent?.trim()) {
//           setIsTyping(true);
//           clearTimeout(typingTimeout.current);
//           // Hide the typing indicator 1.5 seconds after you stop typing
//           typingTimeout.current = setTimeout(() => setIsTyping(false), 1500);
//         } else {
//           setIsTyping(false);
//         }
//       }
//     };

//     document.addEventListener('input', handleInput, true);
//     return () => {
//       document.removeEventListener('input', handleInput, true);
//       clearTimeout(typingTimeout.current);
//     };
//   }, []);

//   // NEW UX: Detect when the user scrolls the Navigator list
//   const handleListScroll = () => {
//     if (!listRef.current) return;
//     const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    
//     // If the distance to the bottom is more than 20px, we consider it "scrolled up"
//     const isUp = scrollHeight - scrollTop - clientHeight > 20;
//     setIsScrolledUp(isUp);
//     isScrolledUpRef.current = isUp;

//     // Reset unread count the moment they reach the bottom
//     if (!isUp) {
//       setUnreadCount(0);
//     }
//   };

//   // URL Tracker
//   useEffect(() => {
//     const urlChecker = setInterval(() => {
//       if (window.location.pathname !== currentPath) {
//         const newPath = window.location.pathname;
//         setCurrentPath(newPath); 
        
//         const newStarKey = `nav-stars-${window.location.hostname}${newPath}`;
//         try {
//           setStarredIds(JSON.parse(localStorage.getItem(newStarKey) || '[]'));
//         } catch(e) {
//           setStarredIds([]);
//         }
//       }
//     }, 500); 

//     return () => clearInterval(urlChecker);
//   }, [currentPath]);

//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       localStorage.setItem(starKey, JSON.stringify(next));
//       return next;
//     });
//   };

//   // --- 1. PROMPT EXTRACTION ---
//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
//       const extracted = Array.from(elements).map((el, index) => {
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const fullText = textEl.textContent || textEl.innerText || "User Prompt";
        
//         let id = el.getAttribute('data-chat-nav-id');
//         if (!id) {
//             const cleanText = fullText.replace(/[^a-zA-Z0-9]/g, '').substring(0, 25);
//             id = `nav-${index}-${cleanText}-${fullText.length}`;
//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       });
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) {
//           // NEW UX: If new prompts were added, increase the badge count IF scrolled up
//           if (extracted.length > prev.length && isScrolledUpRef.current) {
//             const newItemsCount = extracted.length - prev.length;
//             setUnreadCount(c => c + newItemsCount);
//           }
//           return extracted;
//         }
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
//       if (shouldUpdate) extractPrompts();
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => observer.disconnect();
//   }, []); 

//   // NEW UX: Auto-scroll to the bottom when a new prompt is added (if you aren't scrolled up)
//   useEffect(() => {
//     if (!isScrolledUpRef.current && listRef.current) {
//       listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//     }
//   }, [prompts, isTyping]); // Also auto-scroll slightly when typing indicator appears

//   // --- 2. DRAGGING & RESIZING ENGINE ---
//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); 
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   // --- 3. RENDER UI ---
//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           {/* ADDED: handleListScroll to the ul so it can detect when you scroll up */}
//           <ul 
//             ref={listRef} 
//             onScroll={handleListScroll}
//             className="flex-1 space-y-3 p-3 overflow-y-auto pb-24 relative"
//           >
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}

//             {/* DYNAMIC UX: Typing Indicator only shows when actively typing */}
//             {isTyping && activeTab === 'all' && (
//               <li className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg shadow-sm w-max rounded-bl-sm mt-4 mb-2">
//                 <div className="flex gap-1.5 items-center p-1">
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.3s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.15s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite]"></div>
//                 </div>
//               </li>
//             )}
//           </ul>

//           {/* DYNAMIC UX: Floating Button ONLY renders when scrolled up! */}
//           {isScrolledUp && (
//             <div className="absolute bottom-6 right-6 z-[100000] group flex items-center gap-3">
//               <div className="bg-[#1e293b] text-[#eceff4] text-[13px] px-3 py-1.5 rounded border border-[#334155] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">
//                 Go to last message
//               </div>
              
//               <button 
//                 onClick={() => {
//                   if (listRef.current) {
//                     listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//                     setIsScrolledUp(false);
//                     setUnreadCount(0); // Reset count on click
//                   }
//                 }}
//                 className="relative w-11 h-11 bg-[#1e293b] hover:bg-[#334155] rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 cursor-pointer border border-[#334155]"
//               >
//                 {/* DYNAMIC UX: Badge ONLY shows if there is actually unread count! */}
//                 {unreadCount > 0 && (
//                   <div className="absolute -top-1 -right-1 bg-[#4ade80] text-[#0f172a] text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#0f172a] shadow-md">
//                     {unreadCount}
//                   </div>
//                 )}
                
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.5} stroke="#94a3b8" className="w-5 h-5 mt-0.5">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
//                 </svg>
//               </button>
//             </div>
//           )}

//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;


// child working code for gemini and gpt
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// // ADDED: The lightning-fast string hash function
// const generateHash = (str) => {
//   let hash = 0;
//   for (let i = 0; i < str.length; i++) {
//     const char = str.charCodeAt(i);
//     hash = ((hash << 5) - hash) + char;
//     hash = hash & hash; // Convert to 32bit integer
//   }
//   return Math.abs(hash).toString(36); 
// };

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); 
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeTab, setActiveTab] = useState('all'); 
  
//   const [currentPath, setCurrentPath] = useState(window.location.pathname);
//   const starKey = `nav-stars-${window.location.hostname}${currentPath}`;
  
//   const [starredIds, setStarredIds] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem(starKey) || '[]');
//     } catch (e) {
//       return [];
//     }
//   });

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 
//   const listRef = useRef(null);

//   // NEW UX STATES: Scroll position, unread count, and typing detection
//   const [isScrolledUp, setIsScrolledUp] = useState(false);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [isTyping, setIsTyping] = useState(false);
  
//   // Refs to keep track of state inside event listeners without causing stale closures
//   const isScrolledUpRef = useRef(false);
//   const typingTimeout = useRef(null);

//   // NEW UX: Listen to the webpage to detect when you are typing a prompt
//   useEffect(() => {
//     const handleInput = (e) => {
//       const target = e.target;
//       // Check if typing in a textarea or a contenteditable div (standard for AI chats)
//       if (target.tagName === 'TEXTAREA' || target.isContentEditable) {
//         if (target.value?.trim() || target.textContent?.trim()) {
//           setIsTyping(true);
//           clearTimeout(typingTimeout.current);
//           // Hide the typing indicator 1.5 seconds after you stop typing
//           typingTimeout.current = setTimeout(() => setIsTyping(false), 1500);
//         } else {
//           setIsTyping(false);
//         }
//       }
//     };

//     document.addEventListener('input', handleInput, true);
//     return () => {
//       document.removeEventListener('input', handleInput, true);
//       clearTimeout(typingTimeout.current);
//     };
//   }, []);

//   // NEW UX: Detect when the user scrolls the Navigator list
//   const handleListScroll = () => {
//     if (!listRef.current) return;
//     const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    
//     // If the distance to the bottom is more than 20px, we consider it "scrolled up"
//     const isUp = scrollHeight - scrollTop - clientHeight > 20;
//     setIsScrolledUp(isUp);
//     isScrolledUpRef.current = isUp;

//     // Reset unread count the moment they reach the bottom
//     if (!isUp) {
//       setUnreadCount(0);
//     }
//   };

//   // URL Tracker
//   useEffect(() => {
//     const urlChecker = setInterval(() => {
//       if (window.location.pathname !== currentPath) {
//         const newPath = window.location.pathname;
//         setCurrentPath(newPath); 
        
//         const newStarKey = `nav-stars-${window.location.hostname}${newPath}`;
//         try {
//           setStarredIds(JSON.parse(localStorage.getItem(newStarKey) || '[]'));
//         } catch(e) {
//           setStarredIds([]);
//         }
//       }
//     }, 500); 

//     return () => clearInterval(urlChecker);
//   }, [currentPath]);

//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       localStorage.setItem(starKey, JSON.stringify(next));
//       return next;
//     });
//   };

//   // --- 1. PROMPT EXTRACTION ---
//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
//       const extracted = Array.from(elements).map((el) => { // Removed index parameter here
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const fullText = textEl.textContent || textEl.innerText || "User Prompt";
        
//         let id = el.getAttribute('data-chat-nav-id');
//         if (!id) {
//             // UPDATED: Using the string hash to guarantee unique, persistent IDs
//             const textHash = generateHash(fullText);
//             id = `nav-${textHash}-${fullText.length}`;
//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       });
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) {
//           // NEW UX: If new prompts were added, increase the badge count IF scrolled up
//           if (extracted.length > prev.length && isScrolledUpRef.current) {
//             const newItemsCount = extracted.length - prev.length;
//             setUnreadCount(c => c + newItemsCount);
//           }
//           return extracted;
//         }
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
//       if (shouldUpdate) extractPrompts();
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => observer.disconnect();
//   }, []); 

//   // NEW UX: Auto-scroll to the bottom when a new prompt is added (if you aren't scrolled up)
//   useEffect(() => {
//     if (!isScrolledUpRef.current && listRef.current) {
//       listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//     }
//   }, [prompts, isTyping]); // Also auto-scroll slightly when typing indicator appears

//   // --- 2. DRAGGING & RESIZING ENGINE ---
//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); 
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   // --- 3. RENDER UI ---
//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           {/* ADDED: handleListScroll to the ul so it can detect when you scroll up */}
//           <ul 
//             ref={listRef} 
//             onScroll={handleListScroll}
//             className="flex-1 space-y-3 p-3 overflow-y-auto pb-24 relative"
//           >
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}

//             {/* DYNAMIC UX: Typing Indicator only shows when actively typing */}
//             {isTyping && activeTab === 'all' && (
//               <li className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg shadow-sm w-max rounded-bl-sm mt-4 mb-2">
//                 <div className="flex gap-1.5 items-center p-1">
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.3s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.15s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite]"></div>
//                 </div>
//               </li>
//             )}
//           </ul>

//           {/* DYNAMIC UX: Floating Button ONLY renders when scrolled up! */}
//           {isScrolledUp && (
//             <div className="absolute bottom-6 right-6 z-[100000] group flex items-center gap-3">
//               <div className="bg-[#1e293b] text-[#eceff4] text-[13px] px-3 py-1.5 rounded border border-[#334155] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">
//                 Go to last message
//               </div>
              
//               <button 
//                 onClick={() => {
//                   if (listRef.current) {
//                     listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//                     setIsScrolledUp(false);
//                     setUnreadCount(0); // Reset count on click
//                   }
//                 }}
//                 className="relative w-11 h-11 bg-[#1e293b] hover:bg-[#334155] rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 cursor-pointer border border-[#334155]"
//               >
//                 {/* DYNAMIC UX: Badge ONLY shows if there is actually unread count! */}
//                 {unreadCount > 0 && (
//                   <div className="absolute -top-1 -right-1 bg-[#4ade80] text-[#0f172a] text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#0f172a] shadow-md">
//                     {unreadCount}
//                   </div>
//                 )}
                
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.5} stroke="#94a3b8" className="w-5 h-5 mt-0.5">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
//                 </svg>
//               </button>
//             </div>
//           )}

//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar; 


// latest working code
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// // The lightning-fast string hash function
// const generateHash = (str) => {
//   let hash = 0;
//   for (let i = 0; i < str.length; i++) {
//     const char = str.charCodeAt(i);
//     hash = ((hash << 5) - hash) + char;
//     hash = hash & hash; // Convert to 32bit integer
//   }
//   return Math.abs(hash).toString(36); 
// };

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); 
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeTab, setActiveTab] = useState('all'); 
  
//   const [currentPath, setCurrentPath] = useState(window.location.pathname);
  
//   // Start empty, we load this securely from Chrome Storage
//   const [starredIds, setStarredIds] = useState([]);

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 
//   const listRef = useRef(null);

//   const [isScrolledUp, setIsScrolledUp] = useState(false);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [isTyping, setIsTyping] = useState(false);
  
//   const isScrolledUpRef = useRef(false);
//   const typingTimeout = useRef(null);

//   // Load Stars securely on mount and path change
//   useEffect(() => {
//     const loadStars = (path) => {
//       const starKey = `nav-stars-${window.location.hostname}${path}`;
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.get([starKey], (result) => {
//           setStarredIds(result[starKey] || []);
//         });
//       } else {
//         try { setStarredIds(JSON.parse(localStorage.getItem(starKey) || '[]')); } catch(e) {}
//       }
//     };

//     loadStars(currentPath);

//     const urlChecker = setInterval(() => {
//       if (window.location.pathname !== currentPath) {
//         const newPath = window.location.pathname;
//         setCurrentPath(newPath); 
//         loadStars(newPath);
//       }
//     }, 500); 

//     return () => clearInterval(urlChecker);
//   }, [currentPath]);

//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       const starKey = `nav-stars-${window.location.hostname}${currentPath}`;
      
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.set({ [starKey]: next });
//       } else {
//         localStorage.setItem(starKey, JSON.stringify(next));
//       }
//       return next;
//     });
//   };

//   useEffect(() => {
//     const handleInput = (e) => {
//       const target = e.target;
//       if (target.tagName === 'TEXTAREA' || target.isContentEditable) {
//         if (target.value?.trim() || target.textContent?.trim()) {
//           setIsTyping(true);
//           clearTimeout(typingTimeout.current);
//           typingTimeout.current = setTimeout(() => setIsTyping(false), 1500);
//         } else {
//           setIsTyping(false);
//         }
//       }
//     };

//     document.addEventListener('input', handleInput, true);
//     return () => {
//       document.removeEventListener('input', handleInput, true);
//       clearTimeout(typingTimeout.current);
//     };
//   }, []);

//   const handleListScroll = () => {
//     if (!listRef.current) return;
    
//     // FIX: Protect the badge! Don't run scroll math if we are on the shorter Starred tab
//     if (activeTab !== 'all') return;

//     const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    
//     const isUp = scrollHeight - scrollTop - clientHeight > 20;
//     setIsScrolledUp(isUp);
//     isScrolledUpRef.current = isUp;

//     if (!isUp) {
//       setUnreadCount(0);
//     }
//   };

//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
//       const extracted = Array.from(elements).map((el) => { 
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const rawText = textEl.textContent || textEl.innerText || "";
        
//         // FIX: Strip invisible AI characters and remove the "User Prompt" fallback
//         const fullText = rawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
        
//         // FIX: Kill Ghost Blocks immediately
//         if (!fullText) return null;
        
//         let id = el.getAttribute('data-chat-nav-id');
//         if (!id) {
//             const textHash = generateHash(fullText);
//             id = `nav-${textHash}-${fullText.length}`;
//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       }).filter(Boolean); // Filters out the 'null' empty blocks
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) {
//           if (extracted.length > prev.length && isScrolledUpRef.current) {
//             const newItemsCount = extracted.length - prev.length;
//             setUnreadCount(c => c + newItemsCount);
//           }
//           return extracted;
//         }
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
//       if (shouldUpdate) extractPrompts();
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => observer.disconnect();
//   }, []); 

//   useEffect(() => {
//     if (!isScrolledUpRef.current && listRef.current) {
//       listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//     }
//   }, [prompts, isTyping]); 

//   // --- 2. DRAGGING & RESIZING ENGINE ---
//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); 
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   // --- 3. RENDER UI ---
//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           <ul 
//             ref={listRef} 
//             onScroll={handleListScroll}
//             className="flex-1 space-y-3 p-3 overflow-y-auto pb-24 relative"
//           >
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}

//             {isTyping && activeTab === 'all' && (
//               <li className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg shadow-sm w-max rounded-bl-sm mt-4 mb-2">
//                 <div className="flex gap-1.5 items-center p-1">
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.3s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.15s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite]"></div>
//                 </div>
//               </li>
//             )}
//           </ul>

//           {isScrolledUp && (
//             <div className="absolute bottom-6 right-6 z-[100000] group flex items-center gap-3">
//               <div className="bg-[#1e293b] text-[#eceff4] text-[13px] px-3 py-1.5 rounded border border-[#334155] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">
//                 Go to last prompt
//               </div>
              
//               <button 
//                 onClick={() => {
//                   if (listRef.current) {
//                     listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//                     setIsScrolledUp(false);
//                     setUnreadCount(0); 
//                   }
//                 }}
//                 className="relative w-11 h-11 bg-[#1e293b] hover:bg-[#334155] rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 cursor-pointer border border-[#334155]"
//               >
//                 {unreadCount > 0 && (
//                   <div className="absolute -top-1 -right-1 bg-[#4ade80] text-[#0f172a] text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#0f172a] shadow-md">
//                     {unreadCount}
//                   </div>
//                 )}
                
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.5} stroke="#94a3b8" className="w-5 h-5 mt-0.5">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
//                 </svg>
//               </button>
//             </div>
//           )}

//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;


// latest Working code
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// // The lightning-fast string hash function
// const generateHash = (str) => {
//   let hash = 0;
//   for (let i = 0; i < str.length; i++) {
//     const char = str.charCodeAt(i);
//     hash = ((hash << 5) - hash) + char;
//     hash = hash & hash; // Convert to 32bit integer
//   }
//   return Math.abs(hash).toString(36); 
// };

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); 
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeTab, setActiveTab] = useState('all'); 
  
//   const [currentPath, setCurrentPath] = useState(window.location.pathname);
  
//   const [starredIds, setStarredIds] = useState([]);

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 
//   const listRef = useRef(null);

//   const [isScrolledUp, setIsScrolledUp] = useState(false);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [isTyping, setIsTyping] = useState(false);
  
//   const isScrolledUpRef = useRef(false);
//   const typingTimeout = useRef(null);

//   useEffect(() => {
//     const loadStars = (path) => {
//       const starKey = `nav-stars-${window.location.hostname}${path}`;
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.get([starKey], (result) => {
//           setStarredIds(result[starKey] || []);
//         });
//       } else {
//         try { setStarredIds(JSON.parse(localStorage.getItem(starKey) || '[]')); } catch(e) {}
//       }
//     };

//     loadStars(currentPath);

//     const urlChecker = setInterval(() => {
//       if (window.location.pathname !== currentPath) {
//         const newPath = window.location.pathname;
//         setCurrentPath(newPath); 
//         loadStars(newPath);
//       }
//     }, 500); 

//     return () => clearInterval(urlChecker);
//   }, [currentPath]);

//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       const starKey = `nav-stars-${window.location.hostname}${currentPath}`;
      
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.set({ [starKey]: next });
//       } else {
//         localStorage.setItem(starKey, JSON.stringify(next));
//       }
//       return next;
//     });
//   };

//   useEffect(() => {
//     const handleInput = (e) => {
//       const target = e.target;
//       if (target.tagName === 'TEXTAREA' || target.isContentEditable) {
//         if (target.value?.trim() || target.textContent?.trim()) {
//           setIsTyping(true);
//           clearTimeout(typingTimeout.current);
//           typingTimeout.current = setTimeout(() => setIsTyping(false), 1500);
//         } else {
//           setIsTyping(false);
//         }
//       }
//     };

//     document.addEventListener('input', handleInput, true);
//     return () => {
//       document.removeEventListener('input', handleInput, true);
//       clearTimeout(typingTimeout.current);
//     };
//   }, []);

//   const handleListScroll = () => {
//     if (!listRef.current) return;
//     if (activeTab !== 'all') return;

//     const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    
//     const isUp = scrollHeight - scrollTop - clientHeight > 20;
//     setIsScrolledUp(isUp);
//     isScrolledUpRef.current = isUp;

//     if (!isUp) {
//       setUnreadCount(0);
//     }
//   };

//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
      
//       const extracted = Array.from(elements).map((el) => { 
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const rawText = textEl.textContent || textEl.innerText || "";
        
//         const fullText = rawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
//         if (!fullText) return null;
        
//         let id = el.getAttribute('data-chat-nav-id');
        
//         if (!id) {
//             // ==========================================
//             // PHASE 1: THE NATIVE HIJACK (The Golden Path)
//             // ==========================================
//             let nativeId = null;

//             // Target 1: ChatGPT
//             const gptWrapper = el.closest('[data-message-id]');
//             if (gptWrapper) nativeId = gptWrapper.getAttribute('data-message-id');

//             // Target 2: Gemini
//             if (!nativeId) {
//                 const geminiWrapper = el.closest('.conversation-container[id]');
//                 if (geminiWrapper) nativeId = geminiWrapper.getAttribute('id');
//             }

//             // Target 3: Claude / Generic Catch-all
//             if (!nativeId) {
//                 const claudeWrapper = el.closest('[data-uuid], [data-message-uuid]');
//                 if (claudeWrapper) {
//                     nativeId = claudeWrapper.getAttribute('data-message-uuid') || claudeWrapper.getAttribute('data-uuid');
//                 }
//             }

//             if (nativeId) {
//                 // Golden Path Success!
//                 id = `nav-${nativeId}`;
//             } else {
//                 // ==========================================
//                 // PHASE 2: THE SAFETY NET (AI-Context Fallback)
//                 // ==========================================
//                 let aiContext = "WAITING_FOR_AI";
                
//                 // Climb up to the main wrapper of this specific turn
//                 const turnWrapper = el.closest('article, .conversation-container, [data-testid*="turn"], .group, .flex-col');
                
//                 // If we found the wrapper, look at the very next block (the AI's response)
//                 if (turnWrapper && turnWrapper.nextElementSibling) {
//                     const aiRawText = turnWrapper.nextElementSibling.textContent || turnWrapper.nextElementSibling.innerText || "";
//                     const aiCleanText = aiRawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
                    
//                     // Grab up to the first 200 characters of the AI's answer
//                     if (aiCleanText.length > 0) {
//                         aiContext = aiCleanText.substring(0, 200);
//                     }
//                 }

//                 // Hash the Prompt + The AI's 200-character response
//                 const combinedContext = `${fullText}|||${aiContext}`;
//                 const textHash = generateHash(combinedContext);
//                 id = `nav-${textHash}-${fullText.length}`;
//             }

//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       }).filter(Boolean); 
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) {
//           if (extracted.length > prev.length && isScrolledUpRef.current) {
//             const newItemsCount = extracted.length - prev.length;
//             setUnreadCount(c => c + newItemsCount);
//           }
//           return extracted;
//         }
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
//       if (shouldUpdate) extractPrompts();
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => observer.disconnect();
//   }, []); 

//   useEffect(() => {
//     if (!isScrolledUpRef.current && listRef.current) {
//       listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//     }
//   }, [prompts, isTyping]); 

//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); 
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           <ul 
//             ref={listRef} 
//             onScroll={handleListScroll}
//             className="flex-1 space-y-3 p-3 overflow-y-auto pb-24 relative"
//           >
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}

//             {isTyping && activeTab === 'all' && (
//               <li className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg shadow-sm w-max rounded-bl-sm mt-4 mb-2">
//                 <div className="flex gap-1.5 items-center p-1">
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.3s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.15s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite]"></div>
//                 </div>
//               </li>
//             )}
//           </ul>

//           {isScrolledUp && (
//             <div className="absolute bottom-6 right-6 z-[100000] group flex items-center gap-3">
//               <div className="bg-[#1e293b] text-[#eceff4] text-[13px] px-3 py-1.5 rounded border border-[#334155] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">
//                 Go to last prompt
//               </div>
              
//               <button 
//                 onClick={() => {
//                   if (listRef.current) {
//                     listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//                     setIsScrolledUp(false);
//                     setUnreadCount(0); 
//                   }
//                 }}
//                 className="relative w-11 h-11 bg-[#1e293b] hover:bg-[#334155] rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 cursor-pointer border border-[#334155]"
//               >
//                 {unreadCount > 0 && (
//                   <div className="absolute -top-1 -right-1 bg-[#4ade80] text-[#0f172a] text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#0f172a] shadow-md">
//                     {unreadCount}
//                   </div>
//                 )}
                
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.5} stroke="#94a3b8" className="w-5 h-5 mt-0.5">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
//                 </svg>
//               </button>
//             </div>
//           )}

//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;


// Final working code
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// // The lightning-fast string hash function
// const generateHash = (str) => {
//   let hash = 0;
//   for (let i = 0; i < str.length; i++) {
//     const char = str.charCodeAt(i);
//     hash = ((hash << 5) - hash) + char;
//     hash = hash & hash; // Convert to 32bit integer
//   }
//   return Math.abs(hash).toString(36); 
// };

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); 
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeTab, setActiveTab] = useState('all'); 
  
//   const [currentPath, setCurrentPath] = useState(window.location.pathname);
  
//   const [starredIds, setStarredIds] = useState([]);

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 
//   const listRef = useRef(null);

//   const [isScrolledUp, setIsScrolledUp] = useState(false);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [isTyping, setIsTyping] = useState(false);
  
//   const isScrolledUpRef = useRef(false);
//   const typingTimeout = useRef(null);

//   useEffect(() => {
//     const loadStars = (path) => {
//       const starKey = `nav-stars-${window.location.hostname}${path}`;
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.get([starKey], (result) => {
//           setStarredIds(result[starKey] || []);
//         });
//       } else {
//         try { setStarredIds(JSON.parse(localStorage.getItem(starKey) || '[]')); } catch(e) {}
//       }
//     };

//     loadStars(currentPath);

//     const urlChecker = setInterval(() => {
//       if (window.location.pathname !== currentPath) {
//         const newPath = window.location.pathname;
//         setCurrentPath(newPath); 
//         loadStars(newPath);
//       }
//     }, 500); 

//     return () => clearInterval(urlChecker);
//   }, [currentPath]);

//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       const starKey = `nav-stars-${window.location.hostname}${currentPath}`;
      
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.set({ [starKey]: next });
//       } else {
//         localStorage.setItem(starKey, JSON.stringify(next));
//       }
//       return next;
//     });
//   };

//   useEffect(() => {
//     const handleInput = (e) => {
//       const target = e.target;
//       if (target.tagName === 'TEXTAREA' || target.isContentEditable) {
//         if (target.value?.trim() || target.textContent?.trim()) {
//           setIsTyping(true);
//           clearTimeout(typingTimeout.current);
//           typingTimeout.current = setTimeout(() => setIsTyping(false), 1500);
//         } else {
//           setIsTyping(false);
//         }
//       }
//     };

//     document.addEventListener('input', handleInput, true);
//     return () => {
//       document.removeEventListener('input', handleInput, true);
//       clearTimeout(typingTimeout.current);
//     };
//   }, []);

//   const handleListScroll = () => {
//     if (!listRef.current) return;
//     if (activeTab !== 'all') return;

//     const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    
//     const isUp = scrollHeight - scrollTop - clientHeight > 20;
//     setIsScrolledUp(isUp);
//     isScrolledUpRef.current = isUp;

//     if (!isUp) {
//       setUnreadCount(0);
//     }
//   };

//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
      
//       const extracted = Array.from(elements).map((el) => { 
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const rawText = textEl.textContent || textEl.innerText || "";
        
//         const fullText = rawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
//         if (!fullText) return null;
        
//         let id = el.getAttribute('data-chat-nav-id');
        
//         if (!id) {
//             // ==========================================
//             // PHASE 1: THE NATIVE HIJACK (The Golden Path)
//             // ==========================================
//             let nativeId = null;

//             // Target 1: ChatGPT
//             const gptWrapper = el.closest('[data-message-id]');
//             if (gptWrapper) nativeId = gptWrapper.getAttribute('data-message-id');

//             // Target 2: Gemini
//             if (!nativeId) {
//                 const geminiWrapper = el.closest('.conversation-container[id]');
//                 if (geminiWrapper) nativeId = geminiWrapper.getAttribute('id');
//             }

//             // Target 3: Claude / Generic Catch-all
//             if (!nativeId) {
//                 const claudeWrapper = el.closest('[data-uuid], [data-message-uuid]');
//                 if (claudeWrapper) {
//                     nativeId = claudeWrapper.getAttribute('data-message-uuid') || claudeWrapper.getAttribute('data-uuid');
//                 }
//             }

//             if (nativeId) {
//                 // Golden Path Success!
//                 id = `nav-${nativeId}`;
//             } else {
//                 // ==========================================
//                 // PHASE 2: THE SAFETY NET (AI-Context Fallback)
//                 // ==========================================
//                 let aiContext = "WAITING_FOR_AI";
                
//                 // Climb up to the main wrapper of this specific turn
//                 const turnWrapper = el.closest('article, .conversation-container, [data-testid*="turn"], .group, .flex-col');
                
//                 // If we found the wrapper, look at the very next block (the AI's response)
//                 if (turnWrapper && turnWrapper.nextElementSibling) {
//                     const aiRawText = turnWrapper.nextElementSibling.textContent || turnWrapper.nextElementSibling.innerText || "";
//                     const aiCleanText = aiRawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
                    
//                     // Grab up to the first 200 characters of the AI's answer
//                     if (aiCleanText.length > 0) {
//                         aiContext = aiCleanText.substring(0, 200);
//                     }
//                 }

//                 // Hash the Prompt + The AI's 200-character response
//                 const combinedContext = `${fullText}|||${aiContext}`;
//                 const textHash = generateHash(combinedContext);
//                 id = `nav-${textHash}-${fullText.length}`;
//             }

//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       }).filter(Boolean); 
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) {
//           if (extracted.length > prev.length && isScrolledUpRef.current) {
//             const newItemsCount = extracted.length - prev.length;
//             setUnreadCount(c => c + newItemsCount);
//           }
//           return extracted;
//         }
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     // THE OPTIMIZATION: Debouncing the MutationObserver
//     let debounceTimer = null;

//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
      
//       // If a change happened, clear the old timer and start a new 300ms countdown
//       if (shouldUpdate) {
//         clearTimeout(debounceTimer);
//         debounceTimer = setTimeout(() => {
//           extractPrompts();
//         }, 300); // 300ms chill pill
//       }
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     // Clean up the timer when the component unmounts
//     return () => {
//       observer.disconnect();
//       clearTimeout(debounceTimer);
//     };
//   }, []); 

//   useEffect(() => {
//     if (!isScrolledUpRef.current && listRef.current) {
//       listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//     }
//   }, [prompts, isTyping]); 

//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); 
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           <ul 
//             ref={listRef} 
//             onScroll={handleListScroll}
//             className="flex-1 space-y-3 p-3 overflow-y-auto pb-24 relative"
//           >
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}

//             {isTyping && activeTab === 'all' && (
//               <li className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg shadow-sm w-max rounded-bl-sm mt-4 mb-2">
//                 <div className="flex gap-1.5 items-center p-1">
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.3s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.15s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite]"></div>
//                 </div>
//               </li>
//             )}
//           </ul>

//           {isScrolledUp && (
//             <div className="absolute bottom-6 right-6 z-[100000] group flex items-center gap-3">
//               <div className="bg-[#1e293b] text-[#eceff4] text-[13px] px-3 py-1.5 rounded border border-[#334155] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">
//                 Go to last prompt
//               </div>
              
//               <button 
//                 onClick={() => {
//                   if (listRef.current) {
//                     listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//                     setIsScrolledUp(false);
//                     setUnreadCount(0); 
//                   }
//                 }}
//                 className="relative w-11 h-11 bg-[#1e293b] hover:bg-[#334155] rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 cursor-pointer border border-[#334155]"
//               >
//                 {unreadCount > 0 && (
//                   <div className="absolute -top-1 -right-1 bg-[#4ade80] text-[#0f172a] text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#0f172a] shadow-md">
//                     {unreadCount}
//                   </div>
//                 )}
                
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.5} stroke="#94a3b8" className="w-5 h-5 mt-0.5">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
//                 </svg>
//               </button>
//             </div>
//           )}

//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;

// latest working code
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// // The lightning-fast string hash function
// const generateHash = (str) => {
//   let hash = 0;
//   for (let i = 0; i < str.length; i++) {
//     const char = str.charCodeAt(i);
//     hash = ((hash << 5) - hash) + char;
//     hash = hash & hash; // Convert to 32bit integer
//   }
//   return Math.abs(hash).toString(36); 
// };

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); 
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeTab, setActiveTab] = useState('all'); 
  
//   const [currentPath, setCurrentPath] = useState(window.location.pathname);
  
//   const [starredIds, setStarredIds] = useState([]);

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 
//   const listRef = useRef(null);

//   const [isScrolledUp, setIsScrolledUp] = useState(false);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [isTyping, setIsTyping] = useState(false);
  
//   const isScrolledUpRef = useRef(false);
//   const typingTimeout = useRef(null);

//   useEffect(() => {
//     const loadStars = (path) => {
//       const starKey = `nav-stars-${window.location.hostname}${path}`;
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.get([starKey], (result) => {
//           setStarredIds(result[starKey] || []);
//         });
//       } else {
//         try { setStarredIds(JSON.parse(localStorage.getItem(starKey) || '[]')); } catch(e) {}
//       }
//     };

//     loadStars(currentPath);

//     const urlChecker = setInterval(() => {
//       if (window.location.pathname !== currentPath) {
//         const newPath = window.location.pathname;
//         setCurrentPath(newPath); 
//         loadStars(newPath);
//       }
//     }, 500); 

//     return () => clearInterval(urlChecker);
//   }, [currentPath]);

//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       const starKey = `nav-stars-${window.location.hostname}${currentPath}`;
      
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.set({ [starKey]: next });
//       } else {
//         localStorage.setItem(starKey, JSON.stringify(next));
//       }
//       return next;
//     });
//   };

//   useEffect(() => {
//     const handleInput = (e) => {
//       const target = e.target;
//       if (target.tagName === 'TEXTAREA' || target.isContentEditable) {
//         if (target.value?.trim() || target.textContent?.trim()) {
//           setIsTyping(true);
//           clearTimeout(typingTimeout.current);
//           typingTimeout.current = setTimeout(() => setIsTyping(false), 1500);
//         } else {
//           setIsTyping(false);
//         }
//       }
//     };

//     document.addEventListener('input', handleInput, true);
//     return () => {
//       document.removeEventListener('input', handleInput, true);
//       clearTimeout(typingTimeout.current);
//     };
//   }, []);

//   const handleListScroll = () => {
//     if (!listRef.current) return;
//     if (activeTab !== 'all') return;

//     const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    
//     const isUp = scrollHeight - scrollTop - clientHeight > 20;
//     setIsScrolledUp(isUp);
//     isScrolledUpRef.current = isUp;

//     if (!isUp) {
//       setUnreadCount(0);
//     }
//   };

//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
      
//       const extracted = Array.from(elements).map((el) => { 
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const rawText = textEl.textContent || textEl.innerText || "";
        
//         const fullText = rawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
//         if (!fullText) return null;
        
//         let id = el.getAttribute('data-chat-nav-id');
        
//         if (!id) {
//             // ==========================================
//             // PHASE 1: THE NATIVE HIJACK (The Golden Path)
//             // ==========================================
//             let nativeId = null;

//             // Target 1: ChatGPT
//             const gptWrapper = el.closest('[data-message-id]');
//             if (gptWrapper) nativeId = gptWrapper.getAttribute('data-message-id');

//             // Target 2: Gemini
//             if (!nativeId) {
//                 const geminiWrapper = el.closest('.conversation-container[id]');
//                 if (geminiWrapper) nativeId = geminiWrapper.getAttribute('id');
//             }

//             // Target 3: Claude / Generic Catch-all
//             if (!nativeId) {
//                 const claudeWrapper = el.closest('[data-uuid], [data-message-uuid]');
//                 if (claudeWrapper) {
//                     nativeId = claudeWrapper.getAttribute('data-message-uuid') || claudeWrapper.getAttribute('data-uuid');
//                 }
//             }

//             if (nativeId) {
//                 // Golden Path Success!
//                 id = `nav-${nativeId}`;
//             } else {
//                 // ==========================================
//                 // PHASE 2: THE SAFETY NET (AI-Context Fallback)
//                 // ==========================================
//                 let aiContext = "WAITING_FOR_AI";
                
//                 // Climb up to the main wrapper of this specific turn
//                 const turnWrapper = el.closest('article, .conversation-container, [data-testid*="turn"], .group, .flex-col');
                
//                 // If we found the wrapper, look at the very next block (the AI's response)
//                 if (turnWrapper && turnWrapper.nextElementSibling) {
//                     const aiRawText = turnWrapper.nextElementSibling.textContent || turnWrapper.nextElementSibling.innerText || "";
//                     const aiCleanText = aiRawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
                    
//                     // Grab up to the first 200 characters of the AI's answer
//                     if (aiCleanText.length > 0) {
//                         aiContext = aiCleanText.substring(0, 200);
//                     }
//                 }

//                 // Hash the Prompt + The AI's 200-character response
//                 const combinedContext = `${fullText}|||${aiContext}`;
//                 const textHash = generateHash(combinedContext);
//                 id = `nav-${textHash}-${fullText.length}`;
//             }

//             el.setAttribute('data-chat-nav-id', id);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       }).filter(Boolean); 
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) {
//           if (extracted.length > prev.length && isScrolledUpRef.current) {
//             const newItemsCount = extracted.length - prev.length;
//             setUnreadCount(c => c + newItemsCount);
//           }
//           return extracted;
//         }
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     // THE OPTIMIZATION: requestAnimationFrame batching
//     let rafId = null;

//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
      
//       if (shouldUpdate) {
//         // Cancel the previous frame request if the DOM mutated again
//         if (rafId) cancelAnimationFrame(rafId);
        
//         // Schedule the update for the next browser paint cycle
//         rafId = requestAnimationFrame(() => {
//           extractPrompts();
//         });
//       }
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => {
//       observer.disconnect();
//       if (rafId) cancelAnimationFrame(rafId);
//     };
//   }, []); 

//   useEffect(() => {
//     if (!isScrolledUpRef.current && listRef.current) {
//       listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//     }
//   }, [prompts, isTyping]); 

//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); 
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           <ul 
//             ref={listRef} 
//             onScroll={handleListScroll}
//             className="flex-1 space-y-3 p-3 overflow-y-auto pb-24 relative"
//           >
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}

//             {isTyping && activeTab === 'all' && (
//               <li className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg shadow-sm w-max rounded-bl-sm mt-4 mb-2">
//                 <div className="flex gap-1.5 items-center p-1">
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.3s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.15s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite]"></div>
//                 </div>
//               </li>
//             )}
//           </ul>

//           {isScrolledUp && (
//             <div className="absolute bottom-6 right-6 z-[100000] group flex items-center gap-3">
//               <div className="bg-[#1e293b] text-[#eceff4] text-[13px] px-3 py-1.5 rounded border border-[#334155] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">
//                 Go to last prompt
//               </div>
              
//               <button 
//                 onClick={() => {
//                   if (listRef.current) {
//                     listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//                     setIsScrolledUp(false);
//                     setUnreadCount(0); 
//                   }
//                 }}
//                 className="relative w-11 h-11 bg-[#1e293b] hover:bg-[#334155] rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 cursor-pointer border border-[#334155]"
//               >
//                 {unreadCount > 0 && (
//                   <div className="absolute -top-1 -right-1 bg-[#4ade80] text-[#0f172a] text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#0f172a] shadow-md">
//                     {unreadCount}
//                   </div>
//                 )}
                
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.5} stroke="#94a3b8" className="w-5 h-5 mt-0.5">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
//                 </svg>
//               </button>
//             </div>
//           )}

//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;


// Latest working code
// import React, { useState, useEffect, useRef } from 'react';
// import PromptItem from './PromptItem';
// import { getSelectors } from '../../utils/domSelector'; 

// // The lightning-fast string hash function
// const generateHash = (str) => {
//   let hash = 0;
//   for (let i = 0; i < str.length; i++) {
//     const char = str.charCodeAt(i);
//     hash = ((hash << 5) - hash) + char;
//     hash = hash & hash; // Convert to 32bit integer
//   }
//   return Math.abs(hash).toString(36); 
// };

// const Sidebar = () => {
//   const [prompts, setPrompts] = useState([]);
//   const [isOpen, setIsOpen] = useState(true);
//   const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
//   const [width, setWidth] = useState(288); 
  
//   const [isDragging, setIsDragging] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeTab, setActiveTab] = useState('all'); 
  
//   const [currentPath, setCurrentPath] = useState(window.location.pathname);
  
//   const [starredIds, setStarredIds] = useState([]);

//   const dragRef = useRef(null);
//   const resizeRef = useRef(null);
//   const timestampCache = useRef({}); 
//   const listRef = useRef(null);

//   const [isScrolledUp, setIsScrolledUp] = useState(false);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [isTyping, setIsTyping] = useState(false);
  
//   const isScrolledUpRef = useRef(false);
//   const typingTimeout = useRef(null);

//   useEffect(() => {
//     const loadStars = (path) => {
//       const starKey = `nav-stars-${window.location.hostname}${path}`;
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.get([starKey], (result) => {
//           setStarredIds(result[starKey] || []);
//         });
//       } else {
//         try { setStarredIds(JSON.parse(localStorage.getItem(starKey) || '[]')); } catch(e) {}
//       }
//     };

//     loadStars(currentPath);

//     const urlChecker = setInterval(() => {
//       if (window.location.pathname !== currentPath) {
//         const newPath = window.location.pathname;
//         setCurrentPath(newPath); 
//         loadStars(newPath);
//       }
//     }, 500); 

//     return () => clearInterval(urlChecker);
//   }, [currentPath]);

//   const toggleStar = (id) => {
//     setStarredIds(prev => {
//       const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
//       const starKey = `nav-stars-${window.location.hostname}${currentPath}`;
      
//       if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
//         chrome.storage.local.set({ [starKey]: next });
//       } else {
//         localStorage.setItem(starKey, JSON.stringify(next));
//       }
//       return next;
//     });
//   };

//   useEffect(() => {
//     const handleInput = (e) => {
//       const target = e.target;
//       if (target.tagName === 'TEXTAREA' || target.isContentEditable) {
//         if (target.value?.trim() || target.textContent?.trim()) {
//           setIsTyping(true);
//           clearTimeout(typingTimeout.current);
//           typingTimeout.current = setTimeout(() => setIsTyping(false), 1500);
//         } else {
//           setIsTyping(false);
//         }
//       }
//     };

//     document.addEventListener('input', handleInput, true);
//     return () => {
//       document.removeEventListener('input', handleInput, true);
//       clearTimeout(typingTimeout.current);
//     };
//   }, []);

//   const handleListScroll = () => {
//     if (!listRef.current) return;
//     if (activeTab !== 'all') return;

//     const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    
//     const isUp = scrollHeight - scrollTop - clientHeight > 20;
//     setIsScrolledUp(isUp);
//     isScrolledUpRef.current = isUp;

//     if (!isUp) {
//       setUnreadCount(0);
//     }
//   };

//   useEffect(() => {
//     const hostname = window.location.hostname;
//     const selectors = getSelectors(hostname);
//     if (!selectors) return;

//     const extractPrompts = () => {
//       const elements = document.querySelectorAll(selectors.promptContainer);
      
//       const extracted = Array.from(elements).map((el) => { 
//         // ==========================================
//         // OPTIMIZATION #4: The DOM Cache (Bypass Layout Thrashing)
//         // ==========================================
//         let id = el.getAttribute('data-chat-nav-id');
//         let cachedText = el.getAttribute('data-nav-text');

//         // If we already processed this prompt, DO NOT touch the DOM's text content. 
//         // Just return the cached strings instantly.
//         if (id && cachedText) {
//             return {
//                 id,
//                 text: cachedText,
//                 fullText: cachedText,
//                 timestamp: timestampCache.current[id]
//             };
//         }

//         // If it's a new prompt, do the heavy extraction...
//         const textEl = el.querySelector(selectors.textSelector) || el;
//         const rawText = textEl.textContent || textEl.innerText || "";
        
//         const fullText = rawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
//         if (!fullText) return null;
        
//         if (!id) {
//             // PHASE 1: THE NATIVE HIJACK 
//             let nativeId = null;

//             const gptWrapper = el.closest('[data-message-id]');
//             if (gptWrapper) nativeId = gptWrapper.getAttribute('data-message-id');

//             if (!nativeId) {
//                 const geminiWrapper = el.closest('.conversation-container[id]');
//                 if (geminiWrapper) nativeId = geminiWrapper.getAttribute('id');
//             }

//             if (!nativeId) {
//                 const claudeWrapper = el.closest('[data-uuid], [data-message-uuid]');
//                 if (claudeWrapper) {
//                     nativeId = claudeWrapper.getAttribute('data-message-uuid') || claudeWrapper.getAttribute('data-uuid');
//                 }
//             }

//             if (nativeId) {
//                 id = `nav-${nativeId}`;
//             } else {
//                 // PHASE 2: THE SAFETY NET
//                 let aiContext = "WAITING_FOR_AI";
                
//                 const turnWrapper = el.closest('article, .conversation-container, [data-testid*="turn"], .group, .flex-col');
                
//                 if (turnWrapper && turnWrapper.nextElementSibling) {
//                     const aiRawText = turnWrapper.nextElementSibling.textContent || turnWrapper.nextElementSibling.innerText || "";
//                     const aiCleanText = aiRawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
                    
//                     if (aiCleanText.length > 0) {
//                         aiContext = aiCleanText.substring(0, 200);
//                     }
//                 }

//                 const combinedContext = `${fullText}|||${aiContext}`;
//                 const textHash = generateHash(combinedContext);
//                 id = `nav-${textHash}-${fullText.length}`;
//             }

//             // Lock in the ID and lock in the Cached Text!
//             el.setAttribute('data-chat-nav-id', id);
//             el.setAttribute('data-nav-text', fullText);
//         }

//         if (!timestampCache.current[id]) {
//             timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
//         }

//         return { 
//           id, 
//           text: fullText, 
//           fullText: fullText, 
//           timestamp: timestampCache.current[id] 
//         };
//       }).filter(Boolean); 
      
//       setPrompts(prev => {
//         if (prev.length !== extracted.length) {
//           if (extracted.length > prev.length && isScrolledUpRef.current) {
//             const newItemsCount = extracted.length - prev.length;
//             setUnreadCount(c => c + newItemsCount);
//           }
//           return extracted;
//         }
//         const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
//         return isChanged ? extracted : prev;
//       });
//     };

//     extractPrompts();
    
//     // Smooth requestAnimationFrame implementation
//     let rafId = null;

//     const observer = new MutationObserver((mutations) => {
//       let shouldUpdate = false;
//       for (let m of mutations) {
//         if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
//            shouldUpdate = true;
//            break;
//         }
//       }
      
//       if (shouldUpdate) {
//         if (rafId) cancelAnimationFrame(rafId);
//         rafId = requestAnimationFrame(() => {
//           extractPrompts();
//         });
//       }
//     });
    
//     observer.observe(document.body, { childList: true, subtree: true, characterData: true });

//     return () => {
//       observer.disconnect();
//       if (rafId) cancelAnimationFrame(rafId);
//     };
//   }, []); 

//   useEffect(() => {
//     if (!isScrolledUpRef.current && listRef.current) {
//       listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//     }
//   }, [prompts, isTyping]); 

//   const handleDragMouseDown = (e) => {
//     setIsDragging(true);
//     dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
//   };

//   const handleResizeMouseDown = (e) => {
//     e.stopPropagation(); 
//     e.preventDefault();
//     setIsResizing(true);
//     resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
//   };

//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       if (isDragging && dragRef.current) {
//         const dx = e.clientX - dragRef.current.startX;
//         const dy = e.clientY - dragRef.current.startY;
//         let newX = dragRef.current.startPosX + dx;
//         let newY = dragRef.current.startPosY + dy;

//         const elementWidth = isOpen ? width : 56;
//         const elementHeight = isOpen ? window.innerHeight : 56;
        
//         newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
//         newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

//         setPos({ x: newX, y: newY });
//       } 
//       else if (isResizing && resizeRef.current) {
//         const dx = e.clientX - resizeRef.current.startX;
//         let newWidth = resizeRef.current.startWidth - dx;
//         let newPosX = resizeRef.current.startPosX + dx;

//         if (newWidth < 200) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
//           newWidth = 200;
//         } else if (newWidth > 800) {
//           newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
//           newWidth = 800;
//         }

//         setWidth(newWidth);
//         setPos(prev => ({ ...prev, x: newPosX }));
//       }
//     };

//     const handleMouseUp = (e) => {
//       if (isDragging) {
//         setIsDragging(false);
//         const dx = Math.abs(e.clientX - dragRef.current.startX);
//         const dy = Math.abs(e.clientY - dragRef.current.startY);
//         if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
//       }
//       if (isResizing) {
//         setIsResizing(false);
//       }
//     };

//     if (isDragging || isResizing) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//     }
//     return () => {
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('mouseup', handleMouseUp);
//     };
//   }, [isDragging, isResizing, isOpen, width]);

//   const displayedPrompts = activeTab === 'starred' 
//     ? prompts.filter(p => starredIds.includes(p.id)) 
//     : prompts;

//   return (
//     <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
//       {!isOpen && (
//         <div 
//           onMouseDown={handleDragMouseDown}
//           className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
//           title="Drag to move, click to open"
//         >
//           <span className="text-2xl text-blue-400 select-none">🧭</span>
//         </div>
//       )}

//       {isOpen && (
//         <div 
//           style={{ width: `${width}px` }} 
//           className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
//         >
//           <div 
//             onMouseDown={handleResizeMouseDown}
//             className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
//             title="Drag to resize width"
//           />

//           <div 
//             onMouseDown={handleDragMouseDown}
//             className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
//           >
//             <div className="flex items-center gap-2">
//               <span className="text-blue-400">⛵</span>
//               <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
//             </div>
//             <button 
//               onClick={() => setIsOpen(false)} 
//               className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
//             >✕</button>
//           </div>

//           <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
//             <button 
//               onClick={() => setActiveTab('all')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               All Prompts
//             </button>
//             <button 
//               onClick={() => setActiveTab('starred')}
//               className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
//             >
//               ★ Starred
//             </button>
//           </div>

//           <ul 
//             ref={listRef} 
//             onScroll={handleListScroll}
//             className="flex-1 space-y-3 p-3 overflow-y-auto pb-24 relative"
//           >
//             {displayedPrompts.map((p) => (
//               <PromptItem 
//                 key={p.id} 
//                 prompt={p} 
//                 isStarred={starredIds.includes(p.id)} 
//                 onToggleStar={() => toggleStar(p.id)} 
//               />
//             ))}
//             {displayedPrompts.length === 0 && (
//               <p className="text-sm text-slate-400 text-center mt-6 px-4">
//                 {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
//               </p>
//             )}

//             {isTyping && activeTab === 'all' && (
//               <li className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg shadow-sm w-max rounded-bl-sm mt-4 mb-2">
//                 <div className="flex gap-1.5 items-center p-1">
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.3s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.15s]"></div>
//                   <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite]"></div>
//                 </div>
//               </li>
//             )}
//           </ul>

//           {isScrolledUp && (
//             <div className="absolute bottom-6 right-6 z-[100000] group flex items-center gap-3">
//               <div className="bg-[#1e293b] text-[#eceff4] text-[13px] px-3 py-1.5 rounded border border-[#334155] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">
//                 Go to last prompt
//               </div>
              
//               <button 
//                 onClick={() => {
//                   if (listRef.current) {
//                     listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
//                     setIsScrolledUp(false);
//                     setUnreadCount(0); 
//                   }
//                 }}
//                 className="relative w-11 h-11 bg-[#1e293b] hover:bg-[#334155] rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 cursor-pointer border border-[#334155]"
//               >
//                 {unreadCount > 0 && (
//                   <div className="absolute -top-1 -right-1 bg-[#4ade80] text-[#0f172a] text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#0f172a] shadow-md">
//                     {unreadCount}
//                   </div>
//                 )}
                
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.5} stroke="#94a3b8" className="w-5 h-5 mt-0.5">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
//                 </svg>
//               </button>
//             </div>
//           )}

//         </div>
//       )}
//     </div>
//   );
// };

// export default Sidebar;



import React, { useState, useEffect, useRef } from 'react';
import PromptItem from './PromptItem';
import { getSelectors } from '../../utils/domSelector'; 

// The lightning-fast string hash function
const generateHash = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36); 
};

const Sidebar = () => {
  const [prompts, setPrompts] = useState([]);
  const [isOpen, setIsOpen] = useState(true);
  const [pos, setPos] = useState({ x: window.innerWidth - 300, y: 0 });
  const [width, setWidth] = useState(288); 
  
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); 
  
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  
  const [starredIds, setStarredIds] = useState([]);

  const dragRef = useRef(null);
  const resizeRef = useRef(null);
  const timestampCache = useRef({}); 
  const listRef = useRef(null);

  const [isScrolledUp, setIsScrolledUp] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  
  const isScrolledUpRef = useRef(false);
  const typingTimeout = useRef(null);

  useEffect(() => {
    const loadStars = (path) => {
      const starKey = `nav-stars-${window.location.hostname}${path}`;
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get([starKey], (result) => {
          setStarredIds(result[starKey] || []);
        });
      } else {
        try { setStarredIds(JSON.parse(localStorage.getItem(starKey) || '[]')); } catch(e) {}
      }
    };

    loadStars(currentPath);

    const urlChecker = setInterval(() => {
      if (window.location.pathname !== currentPath) {
        const newPath = window.location.pathname;
        setCurrentPath(newPath); 
        loadStars(newPath);
      }
    }, 500); 

    return () => clearInterval(urlChecker);
  }, [currentPath]);

  const toggleStar = (id) => {
    setStarredIds(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      const starKey = `nav-stars-${window.location.hostname}${currentPath}`;
      
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [starKey]: next });
      } else {
        localStorage.setItem(starKey, JSON.stringify(next));
      }
      return next;
    });
  };

  useEffect(() => {
    const handleInput = (e) => {
      const target = e.target;
      if (target.tagName === 'TEXTAREA' || target.isContentEditable) {
        if (target.value?.trim() || target.textContent?.trim()) {
          setIsTyping(true);
          clearTimeout(typingTimeout.current);
          typingTimeout.current = setTimeout(() => setIsTyping(false), 1500);
        } else {
          setIsTyping(false);
        }
      }
    };

    document.addEventListener('input', handleInput, true);
    return () => {
      document.removeEventListener('input', handleInput, true);
      clearTimeout(typingTimeout.current);
    };
  }, []);

  const handleListScroll = () => {
    if (!listRef.current) return;
    if (activeTab !== 'all') return;

    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    
    const isUp = scrollHeight - scrollTop - clientHeight > 20;
    setIsScrolledUp(isUp);
    isScrolledUpRef.current = isUp;

    if (!isUp) {
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    const hostname = window.location.hostname;
    const selectors = getSelectors(hostname);
    if (!selectors) return;

    const extractPrompts = () => {
      const elements = document.querySelectorAll(selectors.promptContainer);
      
      const extracted = Array.from(elements).map((el) => { 
        // ==========================================
        // OPTIMIZATION #4: The DOM Cache (Bypass Layout Thrashing)
        // ==========================================
        let id = el.getAttribute('data-chat-nav-id');
        let cachedText = el.getAttribute('data-nav-text');

        // If we already processed this prompt, DO NOT touch the DOM's text content. 
        // Just return the cached strings instantly.
        if (id && cachedText) {
            return {
                id,
                text: cachedText,
                fullText: cachedText,
                timestamp: timestampCache.current[id]
            };
        }

        // If it's a new prompt, do the heavy extraction...
        const textEl = el.querySelector(selectors.textSelector) || el;
        const rawText = textEl.textContent || textEl.innerText || "";
        
        const fullText = rawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
        if (!fullText) return null;
        
        if (!id) {
            // PHASE 1: THE NATIVE HIJACK 
            let nativeId = null;

            const gptWrapper = el.closest('[data-message-id]');
            if (gptWrapper) nativeId = gptWrapper.getAttribute('data-message-id');

            if (!nativeId) {
                const geminiWrapper = el.closest('.conversation-container[id]');
                if (geminiWrapper) nativeId = geminiWrapper.getAttribute('id');
            }

            if (!nativeId) {
                const claudeWrapper = el.closest('[data-uuid], [data-message-uuid]');
                if (claudeWrapper) {
                    nativeId = claudeWrapper.getAttribute('data-message-uuid') || claudeWrapper.getAttribute('data-uuid');
                }
            }

            if (nativeId) {
                id = `nav-${nativeId}`;
            } else {
                // PHASE 2: THE SAFETY NET
                let aiContext = "WAITING_FOR_AI";
                
                const turnWrapper = el.closest('article, .conversation-container, [data-testid*="turn"], .group, .flex-col');
                
                if (turnWrapper && turnWrapper.nextElementSibling) {
                    const aiRawText = turnWrapper.nextElementSibling.textContent || turnWrapper.nextElementSibling.innerText || "";
                    const aiCleanText = aiRawText.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
                    
                    if (aiCleanText.length > 0) {
                        aiContext = aiCleanText.substring(0, 200);
                    }
                }

                const combinedContext = `${fullText}|||${aiContext}`;
                const textHash = generateHash(combinedContext);
                id = `nav-${textHash}-${fullText.length}`;
            }

            // Lock in the ID and lock in the Cached Text!
            el.setAttribute('data-chat-nav-id', id);
            el.setAttribute('data-nav-text', fullText);
        }

        if (!timestampCache.current[id]) {
            timestampCache.current[id] = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        }

        return { 
          id, 
          text: fullText, 
          fullText: fullText, 
          timestamp: timestampCache.current[id] 
        };
      }).filter(Boolean); 
      
      setPrompts(prev => {
        if (prev.length !== extracted.length) {
          if (extracted.length > prev.length && isScrolledUpRef.current) {
            const newItemsCount = extracted.length - prev.length;
            setUnreadCount(c => c + newItemsCount);
          }
          return extracted;
        }
        const isChanged = prev.some((p, i) => p.id !== extracted[i].id || p.text !== extracted[i].text);
        return isChanged ? extracted : prev;
      });
    };

    extractPrompts();
    
    // ==========================================
    // NEW OPTIMIZATION: Throttled UI Updates
    // ==========================================
    let throttleTimeout = null;

    const observer = new MutationObserver((mutations) => {
      let shouldUpdate = false;
      for (let m of mutations) {
        if (!document.getElementById('ai-chat-navigator-root')?.contains(m.target)) {
           shouldUpdate = true;
           break;
        }
      }
      
      if (shouldUpdate && !throttleTimeout) {
        // Throttle to max ~2.5 updates per second
        throttleTimeout = setTimeout(() => {
          extractPrompts();
          throttleTimeout = null;
        }, 400); 
      }
    });
    
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    return () => {
      observer.disconnect();
      if (throttleTimeout) clearTimeout(throttleTimeout);
    };
  }, []); 

  useEffect(() => {
    if (!isScrolledUpRef.current && listRef.current) {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [prompts, isTyping]); 

  const handleDragMouseDown = (e) => {
    setIsDragging(true);
    dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
  };

  const handleResizeMouseDown = (e) => {
    e.stopPropagation(); 
    e.preventDefault();
    setIsResizing(true);
    resizeRef.current = { startX: e.clientX, startWidth: width, startPosX: pos.x };
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging && dragRef.current) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        let newX = dragRef.current.startPosX + dx;
        let newY = dragRef.current.startPosY + dy;

        const elementWidth = isOpen ? width : 56;
        const elementHeight = isOpen ? window.innerHeight : 56;
        
        newX = Math.max(0, Math.min(newX, window.innerWidth - elementWidth));
        newY = Math.max(0, Math.min(newY, window.innerHeight - elementHeight));

        setPos({ x: newX, y: newY });
      } 
      else if (isResizing && resizeRef.current) {
        const dx = e.clientX - resizeRef.current.startX;
        let newWidth = resizeRef.current.startWidth - dx;
        let newPosX = resizeRef.current.startPosX + dx;

        if (newWidth < 200) {
          newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 200);
          newWidth = 200;
        } else if (newWidth > 800) {
          newPosX = resizeRef.current.startPosX + (resizeRef.current.startWidth - 800);
          newWidth = 800;
        }

        setWidth(newWidth);
        setPos(prev => ({ ...prev, x: newPosX }));
      }
    };

    const handleMouseUp = (e) => {
      if (isDragging) {
        setIsDragging(false);
        const dx = Math.abs(e.clientX - dragRef.current.startX);
        const dy = Math.abs(e.clientY - dragRef.current.startY);
        if (!isOpen && dx < 3 && dy < 3) setIsOpen(true);
      }
      if (isResizing) {
        setIsResizing(false);
      }
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, isOpen, width]);

  const displayedPrompts = activeTab === 'starred' 
    ? prompts.filter(p => starredIds.includes(p.id)) 
    : prompts;

  return (
    <div style={{ left: pos.x, top: pos.y }} className="fixed z-[99999] font-sans">
      
      {!isOpen && (
        <div 
          onMouseDown={handleDragMouseDown}
          className="w-14 h-14 bg-[#1e293b] border-2 border-[#334155] hover:border-blue-500 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-colors"
          title="Drag to move, click to open"
        >
          <span className="text-2xl text-blue-400 select-none">🧭</span>
        </div>
      )}

      {isOpen && (
        <div 
          style={{ width: `${width}px` }} 
          className="flex flex-col h-screen bg-[#0f172a]/95 backdrop-blur-md text-white border border-[#334155] shadow-2xl overflow-visible relative"
        >
          <div 
            onMouseDown={handleResizeMouseDown}
            className="absolute -left-0.5 top-0 bottom-0 w-3 cursor-col-resize z-50 hover:bg-blue-500/30 transition-colors"
            title="Drag to resize width"
          />

          <div 
            onMouseDown={handleDragMouseDown}
            className="flex items-center justify-between p-4 border-b border-[#334155] bg-[#1e293b]/90 cursor-grab active:cursor-grabbing select-none"
          >
            <div className="flex items-center gap-2">
              <span className="text-blue-400">⛵</span>
              <h2 className="text-lg font-bold tracking-wide truncate">Navigator</h2>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="text-slate-400 hover:text-white transition-colors cursor-pointer text-xl leading-none p-1 shrink-0"
            >✕</button>
          </div>

          <div className="flex border-b border-[#334155] bg-[#1e293b]/60 shrink-0">
            <button 
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors ${activeTab === 'all' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
            >
              All Prompts
            </button>
            <button 
              onClick={() => setActiveTab('starred')}
              className={`flex-1 py-2.5 text-xs font-semibold tracking-wider transition-colors flex items-center justify-center gap-1 ${activeTab === 'starred' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-slate-400 hover:text-slate-200 hover:bg-[#334155]/30'}`}
            >
              ★ Starred
            </button>
          </div>

          <ul 
            ref={listRef} 
            onScroll={handleListScroll}
            className="flex-1 space-y-3 p-3 overflow-y-auto pb-24 relative"
          >
            {displayedPrompts.map((p) => (
              <PromptItem 
                key={p.id} 
                prompt={p} 
                isStarred={starredIds.includes(p.id)} 
                onToggleStar={() => toggleStar(p.id)} 
              />
            ))}
            {displayedPrompts.length === 0 && (
              <p className="text-sm text-slate-400 text-center mt-6 px-4">
                {activeTab === 'starred' ? 'No starred prompts yet. Click the star icon on any prompt to save it here!' : 'No prompts found yet.'}
              </p>
            )}

            {isTyping && activeTab === 'all' && (
              <li className="p-3 pb-2 bg-[#1e293b] border border-[#334155] rounded-lg shadow-sm w-max rounded-bl-sm mt-4 mb-2">
                <div className="flex gap-1.5 items-center p-1">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite] [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-[bounce_1s_infinite]"></div>
                </div>
              </li>
            )}
          </ul>

          {isScrolledUp && (
            <div className="absolute bottom-6 right-6 z-[100000] group flex items-center gap-3">
              <div className="bg-[#1e293b] text-[#eceff4] text-[13px] px-3 py-1.5 rounded border border-[#334155] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">
                Go to last prompt
              </div>
              
              <button 
                onClick={() => {
                  if (listRef.current) {
                    listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
                    setIsScrolledUp(false);
                    setUnreadCount(0); 
                  }
                }}
                className="relative w-11 h-11 bg-[#1e293b] hover:bg-[#334155] rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 cursor-pointer border border-[#334155]"
              >
                {unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 bg-[#4ade80] text-[#0f172a] text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#0f172a] shadow-md">
                    {unreadCount}
                  </div>
                )}
                
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.5} stroke="#94a3b8" className="w-5 h-5 mt-0.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default Sidebar;