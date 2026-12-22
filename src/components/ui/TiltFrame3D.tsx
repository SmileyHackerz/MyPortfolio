import { useRef, type ReactNode } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

interface TiltFrame3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Physical 3D smoked-glass perspective card with spring tilt and specular glare tracking.
 * Measures an untransformed outer container so pointer tracking never feeds back into itself.
 */
export default function TiltFrame3D({
  children,
  className = '',
  maxTilt = 6,
}: TiltFrame3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(25);
  const glareOpacity = useMotionValue(0);

  const rotateX = useSpring(rawX, { stiffness: 190, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawY, { stiffness: 190, damping: 24, mass: 0.6 });
  const sGlareOpacity = useSpring(glareOpacity, { stiffness: 220, damping: 26 });

  const glareBg = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(186, 224, 255, 0.18), rgba(59, 130, 246, 0.05) 45%, transparent 72%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawY.set((px - 0.5) * maxTilt * 2);
    rawX.set(-(py - 0.5) * maxTilt * 2);
    glareX.set(px * 100);
    glareY.set(py * 100);
    glareOpacity.set(1);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
    glareOpacity.set(0);
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ perspective: 1100 }}
      className={className}
    >
      <motion.div
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative h-full w-full will-change-transform"
      >
        {children}
        {!reduce && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg, opacity: sGlareOpacity }}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        )}
      </motion.div>
    </div>
  );
}
