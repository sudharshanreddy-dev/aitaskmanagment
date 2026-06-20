import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export function AnimatedCounter({ value, duration = 1 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const spring = useSpring(0, { duration: duration * 1000 });
  const rounded = useTransform(spring, (v: number) => Math.round(v));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useEffect(() => {
    const unsubscribe = rounded.on('change', (v: number) => {
      setDisplayValue(v);
    });
    return () => unsubscribe();
  }, [rounded]);

  return <motion.span>{displayValue}</motion.span>;
}
