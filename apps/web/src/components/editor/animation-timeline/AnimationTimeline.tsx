'use client';

import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, Plus, Trash2, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AnimationKeyframe {
  id: string;
  time: number;
  properties: Record<string, any>;
  easing: string;
  label?: string;
}

interface AnimationTrack {
  id: string;
  elementId: string;
  elementName: string;
  keyframes: AnimationKeyframe[];
  color: string;
  visible: boolean;
  locked: boolean;
}

interface AnimationTimelineProps {
  tracks: AnimationTrack[];
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onTimeChange: (time: number) => void;
  onTrackAdd: (elementId: string, elementName: string) => void;
  onTrackRemove: (trackId: string) => void;
  onKeyframeAdd: (trackId: string, time: number, properties: Record<string, any>) => void;
  onKeyframeRemove: (trackId: string, keyframeId: string) => void;
  onKeyframeUpdate: (trackId: string, keyframeId: string, properties: Record<string, any>) => void;
}

export const AnimationTimeline: React.FC<AnimationTimelineProps> = ({
  tracks,
  currentTime,
  duration,
  isPlaying,
  onPlay,
  onPause,
  onTimeChange,
  onTrackAdd,
  onTrackRemove,
  onKeyframeAdd,
  onKeyframeRemove,
  onKeyframeUpdate,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const [selectedKeyframe, setSelectedKeyframe] = useState<{ trackId: string; keyframeId: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);

  const formatTime = (time: number) => {
    const seconds = Math.floor(time);
    const milliseconds = Math.floor((time - seconds) * 100);
    return `${seconds}.${milliseconds.toString().padStart(2, '0')}s`;
  };

  const handleTimelineClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current || isDragging) return;
    
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const newTime = (x / rect.width) * duration;
    onTimeChange(Math.max(0, Math.min(duration, newTime)));
  }, [duration, onTimeChange, isDragging]);

  const handleTimeSliderChange = useCallback((value: number[]) => {
    onTimeChange(value[0]);
  }, [onTimeChange]);

  const handleKeyframeDrag = useCallback((e: React.MouseEvent, trackId: string, keyframeId: string) => {
    e.stopPropagation();
    if (!timelineRef.current) return;

    const startX = e.clientX;
    const startKeyframe = tracks.find(t => t.id === trackId)?.keyframes.find(k => k.id === keyframeId);
    if (!startKeyframe) return;

    const startTime = startKeyframe.time;
    setIsDragging(true);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!timelineRef.current) return;
      
      const rect = timelineRef.current.getBoundingClientRect();
      const deltaX = moveEvent.clientX - startX;
      const deltaTime = (deltaX / rect.width) * duration;
      const newTime = Math.max(0, Math.min(duration, startTime + deltaTime));
      
      onKeyframeUpdate(trackId, keyframeId, { time: newTime });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [tracks, duration, onKeyframeUpdate]);

  const jumpToStart = () => onTimeChange(0);
  const jumpToEnd = () => onTimeChange(duration);

  return (
    <Card className="bg-[var(--dark)] border-[var(--border)] p-4">
      {/* Header Controls */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={jumpToStart}
            className="border-[var(--border)] hover:bg-[var(--gold)]/10"
          >
            <SkipBack className="w-4 h-4" />
          </Button>
          
          <Button
            size="sm"
            onClick={isPlaying ? onPause : onPlay}
            className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-black"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          
          <Button
            size="sm"
            variant="outline"
            onClick={jumpToEnd}
            className="border-[var(--border)] hover:bg-[var(--gold)]/10"
          >
            <SkipForward className="w-4 h-4" />
          </Button>
          
          <div className="flex items-center gap-2 ml-4">
            <span className="text-sm text-[var(--text-muted)]">Time:</span>
            <span className="text-sm font-mono text-[var(--text)]">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-[var(--gold)] text-[var(--gold)]">
            {tracks.length} tracks
          </Badge>
          <Button
            size="sm"
            variant="outline"
            className="border-[var(--border)] hover:bg-[var(--gold)]/10"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Time Slider */}
      <div className="mb-4">
        <Slider
          value={[currentTime]}
          max={duration}
          step={0.01}
          onValueChange={handleTimeSliderChange}
          className="w-full"
        />
      </div>

      {/* Timeline Tracks */}
      <div className="space-y-2">
        {/* Timeline Header */}
        <div className="flex items-center h-8 mb-2">
          <div className="w-48 text-sm text-[var(--text-muted)]">Element</div>
          <div className="flex-1 relative">
            {/* Time markers */}
            <div className="absolute inset-0 flex items-center">
              {[0, 0.25, 0.5, 0.75, 1].map(marker => (
                <div
                  key={marker}
                  className="absolute text-xs text-[var(--text-muted)]"
                  style={{ left: `${marker * 100}%` }}
                >
                  {formatTime(duration * marker)}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tracks */}
        <AnimatePresence>
          {tracks.map((track) => (
            <motion.div
              key={track.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex items-center h-12 group ${
                selectedTrack === track.id ? 'bg-[var(--gold)]/5' : ''
              }`}
              onClick={() => setSelectedTrack(track.id)}
            >
              {/* Track Info */}
              <div className="w-48 flex items-center gap-2 px-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: track.color }}
                />
                <span className="text-sm text-[var(--text)] truncate">
                  {track.elementName}
                </span>
                <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 hover:bg-[var(--gold)]/20"
                  >
                    {track.locked ? '🔒' : '🔓'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 hover:bg-red-500/20"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTrackRemove(track.id);
                    }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>

              {/* Timeline Track */}
              <div
                ref={timelineRef}
                className="flex-1 relative h-full bg-[var(--dark2)] rounded cursor-pointer"
                onClick={handleTimelineClick}
              >
                {/* Track Background */}
                <div
                  className="absolute inset-y-0 left-0 right-0 rounded opacity-30"
                  style={{ backgroundColor: track.color }}
                />

                {/* Keyframes */}
                {track.keyframes.map((keyframe) => (
                  <motion.div
                    key={keyframe.id}
                    className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full cursor-move border-2 ${
                      selectedKeyframe?.trackId === track.id && selectedKeyframe?.keyframeId === keyframe.id
                        ? 'border-white scale-125'
                        : 'border-white/50'
                    }`}
                    style={{
                      backgroundColor: track.color,
                      left: `${(keyframe.time / duration) * 100}%`,
                    }}
                    whileHover={{ scale: 1.2 }}
                    onMouseDown={(e) => handleKeyframeDrag(e, track.id, keyframe.id)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedKeyframe({ trackId: track.id, keyframeId: keyframe.id });
                    }}
                  >
                    {keyframe.label && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-[var(--text)] whitespace-nowrap">
                        {keyframe.label}
                      </div>
                    )}
                  </motion.div>
                ))}

                {/* Playhead */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-red-500 pointer-events-none"
                  style={{ left: `${(currentTime / duration) * 100}%` }}
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty State */}
        {tracks.length === 0 && (
          <div className="text-center py-8 text-[var(--text-muted)]">
            <p>No animation tracks yet</p>
            <p className="text-sm mt-2">Select elements and add them to the timeline to create animations</p>
          </div>
        )}
      </div>

      {/* Keyframe Properties Panel */}
      <AnimatePresence>
        {selectedKeyframe && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-4 bg-[var(--dark2)] rounded-lg"
          >
            <h4 className="text-sm font-medium text-[var(--text)] mb-2">Keyframe Properties</h4>
            {/* Keyframe property controls would go here */}
            <div className="text-xs text-[var(--text-muted)]">
              Keyframe editor coming soon...
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};
