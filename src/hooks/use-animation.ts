"use client";

import { useEffect, useRef, useState, useCallback } from "react";

// ─── Animation Hooks ──────────────────────────────────────────

export function useAnimatedNumber(
  target: number,
  duration: number = 500
): number {
  const [current, setCurrent] = useState(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const startValue = current;
    const startTime = performance.now();

    function animate(time: number) {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic

      setCurrent(startValue + (target - startValue) * eased);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    }

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration]);

  return Math.round(current);
}

export function useSequentialAnimation(
  items: unknown[],
  interval: number = 100
): number {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (items.length === 0) return;

    const timer = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= items.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [items.length, interval]);

  return visibleCount;
}

// ─── Particle Effect Hook ─────────────────────────────────────

interface ParticleConfig {
  count: number;
  colors: string[];
  spread: number;
  lifetime: number;
}

export function useParticleEffect(
  containerRef: React.RefObject<HTMLElement | null>,
  trigger: boolean,
  config: ParticleConfig = { count: 20, colors: ["#FFD700", "#FF6B6B", "#4ECDC4"], spread: 100, lifetime: 1000 }
) {
  useEffect(() => {
    if (!trigger || !containerRef.current) return;

    const container = containerRef.current;
    const particles: HTMLDivElement[] = [];

    for (let i = 0; i < config.count; i++) {
      const particle = document.createElement("div");
      particle.style.cssText = `
        position: absolute;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: ${config.colors[Math.floor(Math.random() * config.colors.length)]};
        pointer-events: none;
        box-shadow: 0 0 6px currentColor;
        transition: all ${config.lifetime}ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
        opacity: 1;
      `;

      particle.style.left = "50%";
      particle.style.top = "50%";
      container.appendChild(particle);
      particles.push(particle);

      // Animate
      requestAnimationFrame(() => {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * config.spread;
        particle.style.transform = `translate(
          ${Math.cos(angle) * distance}px,
          ${Math.sin(angle) * distance}px
        ) scale(0)`;
        particle.style.opacity = "0";
      });
    }

    const timer = setTimeout(() => {
      particles.forEach((p) => p.remove());
    }, config.lifetime);

    return () => {
      clearTimeout(timer);
      particles.forEach((p) => p.remove());
    };
  }, [trigger, containerRef, config]);
}

export function useGlowEffect(
  ref: React.RefObject<HTMLElement | null>,
  color: string = "rgba(99,102,241,0.5)",
  intensity: number = 1
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.style.boxShadow = `0 0 ${10 * intensity}px ${color}`;

    const animate = () => {
      const pulse = Math.sin(Date.now() / 1000) * 0.3 + 0.7;
      el.style.boxShadow = `0 0 ${10 * intensity * pulse}px ${color}`;
      animationRef.current = requestAnimationFrame(animate);
    };

    const animationRef = { current: requestAnimationFrame(animate) };

    return () => cancelAnimationFrame(animationRef.current);
  }, [ref, color, intensity]);
}

// ─── Typewriter Effect ───────────────────────────────────────

export function useTypewriter(
  text: string,
  speed: number = 50,
  enabled: boolean = true
): string {
  const [displayed, setDisplayed] = useState("");
  const indexRef = useRef(0);

  useEffect(() => {
    if (!enabled) {
      setDisplayed(text);
      return;
    }

    setDisplayed("");
    indexRef.current = 0;

    const interval = setInterval(() => {
      if (indexRef.current < text.length) {
        setDisplayed(text.slice(0, indexRef.current + 1));
        indexRef.current++;
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, enabled]);

  return displayed;
}

// ─── Screen Shake Hook ───────────────────────────────────────

export function useScreenShake(
  intensity: number = 5,
  duration: number = 300
) {
  const [shaking, setShaking] = useState(false);

  const shake = useCallback(() => {
    setShaking(true);
    const original = document.body.style.transform;
    let count = 0;
    const interval = setInterval(() => {
      const x = (Math.random() - 0.5) * intensity;
      const y = (Math.random() - 0.5) * intensity;
      document.body.style.transform = `translate(${x}px, ${y}px)`;
      count += 50;
      if (count >= duration) {
        clearInterval(interval);
        document.body.style.transform = original;
        setShaking(false);
      }
    }, 50);
  }, [intensity, duration]);

  return { shaking, shake };
}
