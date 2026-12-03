'use client';
import { Children, isValidElement, type ReactNode, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function AnimatedResults({ children,className,style,busy=false }: { children: ReactNode; className?: string; style?: CSSProperties; busy?: boolean }) {
  const reduced=useReducedMotion();
  return <div ref={element => { if (element) element.inert=busy; }} className={`${className || ''}${busy ? ' tap-results-updating' : ''}`} style={style} aria-busy={busy || undefined}>
    {Children.toArray(children).map((child,index) => <motion.div key={isValidElement(child) ? child.key ?? index : index}
      className="tap-result-item" layout={reduced ? false : 'position'} initial={false}
      animate={{opacity:1,y:0}} transition={{duration:reduced ? 0 : .22,layout:{duration:reduced ? 0 : .22}}}>{child}</motion.div>)}
  </div>;
}
