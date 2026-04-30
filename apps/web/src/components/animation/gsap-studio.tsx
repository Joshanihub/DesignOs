'use client';

import * as React from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';
import { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, TextPlugin);

interface AnimationPreset {
  name: string;
  description: string;
  animation: (element: HTMLElement, options?: any) => gsap.core.Tween;
}

interface GSAPStudioProps {
  className?: string;
  children?: React.ReactNode;
}

// Animation Presets
const animationPresets: AnimationPreset[] = [
  {
    name: 'Fade In',
    description: 'Element fades in from opacity 0',
    animation: (element) => gsap.fromTo(element, { opacity: 0 }, { opacity: 1, duration: 1 }),
  },
  {
    name: 'Slide In Left',
    description: 'Element slides in from the left',
    animation: (element) => gsap.fromTo(element, { x: -100, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8 }),
  },
  {
    name: 'Slide In Right',
    description: 'Element slides in from the right',
    animation: (element) => gsap.fromTo(element, { x: 100, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8 }),
  },
  {
    name: 'Scale In',
    description: 'Element scales up from 0',
    animation: (element) => gsap.fromTo(element, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(1.7)' }),
  },
  {
    name: 'Rotate In',
    description: 'Element rotates in from -180 degrees',
    animation: (element) => gsap.fromTo(element, { rotation: -180, opacity: 0 }, { rotation: 0, opacity: 1, duration: 1 }),
  },
  {
    name: 'Bounce In',
    description: 'Element bounces in',
    animation: (element) => gsap.fromTo(element, { y: -50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'bounce.out' }),
  },
  {
    name: 'Typewriter',
    description: 'Text appears with typewriter effect',
    animation: (element) => {
      const text = element.textContent || '';
      gsap.to(element, {
        duration: text.length * 0.05,
        text: text,
        ease: 'none',
      });
      return gsap.set(element, { text: '' });
    },
  },
  {
    name: 'Stagger Fade',
    description: 'Multiple elements fade in with stagger',
    animation: (element) => {
      const children = element.children;
      return gsap.fromTo(children, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 });
    },
  },
];

export const GSAPStudio: React.FC<GSAPStudioProps> = ({ className, children }) => {
  const [selectedPreset, setSelectedPreset] = useState<string>(animationPresets[0].name);
  const [duration, setDuration] = useState([1]);
  const [delay, setDelay] = useState([0]);
  const [isAnimating, setIsAnimating] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const currentPreset = animationPresets.find(p => p.name === selectedPreset) || animationPresets[0];

  const playAnimation = () => {
    if (!previewRef.current || isAnimating) return;

    setIsAnimating(true);
    
    // Kill any existing animations
    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    // Reset element state
    gsap.set(previewRef.current, { clearProps: 'all' });

    // Create new timeline
    const tl = gsap.timeline({
      onComplete: () => setIsAnimating(false),
    });

    // Add selected animation with custom duration and delay
    const tween = currentPreset.animation(previewRef.current, { duration: duration[0], delay: delay[0] });
    tl.add(tween);

    timelineRef.current = tl;
  };

  const resetAnimation = () => {
    if (timelineRef.current) {
      timelineRef.current.kill();
    }
    if (previewRef.current) {
      gsap.set(previewRef.current, { clearProps: 'all' });
    }
    setIsAnimating(false);
  };

  useEffect(() => {
    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, []);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Animation Studio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Animation Preset</label>
              <Select value={selectedPreset} onValueChange={setSelectedPreset}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {animationPresets.map((preset) => (
                    <SelectItem key={preset.name} value={preset.name}>
                      {preset.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{currentPreset.description}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Duration: {duration[0]}s</label>
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.1"
                value={duration[0]}
                onChange={(e) => setDuration([parseFloat(e.target.value)])}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Delay: {delay[0]}s</label>
              <input
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={delay[0]}
                onChange={(e) => setDelay([parseFloat(e.target.value)])}
                className="w-full"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={playAnimation} disabled={isAnimating}>
              {isAnimating ? 'Animating...' : 'Play Animation'}
            </Button>
            <Button variant="outline" onClick={resetAnimation}>
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview Area */}
      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="min-h-[200px] flex items-center justify-center bg-[var(--dark)] dark:bg-[var(--dark2)] rounded-lg p-8">
            <div
              ref={previewRef}
              className="text-2xl font-bold text-center"
              style={{ color: '#3b82f6' }}
            >
              {children || 'Animate Me!'}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-20 bg-[var(--dark2)] dark:bg-[var(--dark2)] rounded-lg relative overflow-hidden">
            <div className="absolute inset-0 flex items-center px-4">
              <div className="text-xs text-muted-foreground">
                {isAnimating ? 'Animation playing...' : 'Ready to animate'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Pre-built animation components
export const FadeInSection: React.FC<{ children: React.ReactNode; delay?: number }> = ({ 
  children, 
  delay = 0 
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    gsap.fromTo(element, 
      { opacity: 0, y: 30 }, 
      { 
        opacity: 1, 
        y: 0, 
        duration: 0.8, 
        delay,
        scrollTrigger: {
          trigger: element,
          start: 'top 80%',
          once: true,
        }
      }
    );
  }, [delay]);

  return <div ref={ref}>{children}</div>;
};

export const ScaleOnHover: React.FC<{ children: React.ReactNode; scale?: number }> = ({ 
  children, 
  scale = 1.05 
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleMouseEnter = () => {
      gsap.to(element, { scale, duration: 0.3, ease: 'power2.out' });
    };

    const handleMouseLeave = () => {
      gsap.to(element, { scale: 1, duration: 0.3, ease: 'power2.out' });
    };

    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [scale]);

  return <div ref={ref}>{children}</div>;
};

export const StaggeredList: React.FC<{ 
  children: React.ReactNode[]; 
  stagger?: number; 
  animation?: 'fadeIn' | 'slideIn' | 'scaleIn' 
}> = ({ 
  children, 
  stagger = 0.1, 
  animation = 'fadeIn' 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const items = container.children;

    const animations = {
      fadeIn: { opacity: 0, y: 20 },
      slideIn: { x: -50, opacity: 0 },
      scaleIn: { scale: 0, opacity: 0 },
    };

    gsap.fromTo(items, 
      animations[animation], 
      { 
        ...Object.keys(animations[animation]).reduce((acc, key) => {
          acc[key] = key === 'opacity' ? 1 : key === 'scale' ? 1 : 0;
          return acc;
        }, {} as any),
        duration: 0.6, 
        stagger,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: container,
          start: 'top 80%',
          once: true,
        }
      }
    );
  }, [stagger, animation]);

  return (
    <div ref={containerRef}>
      {children.map((child, index) => (
        <div key={index}>{child}</div>
      ))}
    </div>
  );
};

