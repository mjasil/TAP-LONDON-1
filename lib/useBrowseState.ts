'use client';
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { usePathname } from 'next/navigation';
import { readBrowseValue, writeBrowseValue } from './browseMemory';

export function useBrowseState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>, boolean] {
  const pathname=usePathname();
  const [value,setValue]=useState(initial);
  const [ready,setReady]=useState(false);
  const initialRef=useRef(initial);
  useEffect(() => {
    setValue(readBrowseValue(pathname,key,initialRef.current));
    setReady(true);
  },[pathname,key]);
  useEffect(() => {
    if (ready) writeBrowseValue(pathname,key,value);
  },[pathname,key,value,ready]);
  return [value,setValue,ready];
}
