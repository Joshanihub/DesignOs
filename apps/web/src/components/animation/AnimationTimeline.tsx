"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { 
  Play, 
  Pause, 
  Square, 
  SkipBack, 
  SkipForward,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Download,
  Settings,
  Zap,
  MousePointer,
  Scroll
} from 'lucide-react'
import { useAnimationTimeline, AnimationTimeline as AnimationTimelineType, AnimationTrack, AnimationKeyframe, AnimationType } from '@/lib/animation-timeline'
import { useScreenReader } from '@/hooks/use-accessibility'

interface AnimationTimelineProps {
  elements: Array<{ id: string; name: string; type: string }>
  onTimelineUpdate?: (timeline: AnimationTimelineType) => void
  className?: string
}

export function AnimationTimeline({ 
  elements, 
  onTimelineUpdate,
  className = ""
}: AnimationTimelineProps) {
  const { announce } = useScreenReader()
  const timelineRef = useRef<HTMLDivElement>(null)
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null)
  const [selectedKeyframe, setSelectedKeyframe] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [duration, setDuration] = useState(5000)

  const {
    createTimeline,
    play,
    pause,
    stop,
    seek,
    addTrack,
    addKeyframe,
    exportAsGSAP,
    exportAsCSS,
    currentTimeline,
    isPlaying,
    currentTime
  } = useAnimationTimeline()

  // Initialize timeline
  useEffect(() => {
    if (!currentTimeline) {
      const timeline = createTimeline('Main Timeline', duration)
      if (timeline && onTimelineUpdate) {
        onTimelineUpdate(timeline)
      }
    }
  }, [currentTimeline, createTimeline, duration, onTimelineUpdate])

  // Update parent when timeline changes
  useEffect(() => {
    if (currentTimeline && onTimelineUpdate) {
      onTimelineUpdate(currentTimeline)
    }
  }, [currentTimeline, onTimelineUpdate])

  const handlePlay = useCallback(() => {
    if (isPlaying) {
      pause()
      announce('Animation paused')
    } else {
      play()
      announce('Animation playing')
    }
  }, [isPlaying, play, pause, announce])

  const handleStop = useCallback(() => {
    stop()
    announce('Animation stopped')
  }, [stop, announce])

  const handleSeek = useCallback((value: number[]) => {
    seek(value[0])
  }, [seek])

  const handleAddTrack = useCallback((elementId: string, elementName: string) => {
    const track = addTrack(elementId, elementName)
    if (track) {
      announce(`Added track for ${elementName}`)
    }
  }, [addTrack, announce])

  const handleAddKeyframe = useCallback((
    trackId: string,
    type: AnimationType,
    properties: any
  ) => {
    const keyframe = addKeyframe(
      trackId,
      currentTime,
      properties,
      500,
      'power2.out',
      type
    )
    if (keyframe) {
      announce(`Added ${type} keyframe`)
    }
  }, [addKeyframe, currentTime, announce])

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const milliseconds = Math.floor((ms % 1000) / 10)
    return `${seconds}.${milliseconds.toString().padStart(2, '0')}s`
  }

  const getTimeFromPosition = (x: number) => {
    if (!timelineRef.current) return 0
    const rect = timelineRef.current.getBoundingClientRect()
    const relativeX = x - rect.left
    const clampedX = Math.max(0, Math.min(relativeX, rect.width))
    return (clampedX / rect.width) * duration * zoom
  }

  const getPositionFromTime = (time: number) => {
    if (!timelineRef.current) return 0
    const rect = timelineRef.current.getBoundingClientRect()
    return (time / (duration * zoom)) * rect.width
  }

  const animationPresets = [
    {
      type: 'entrance' as AnimationType,
      label: 'Entrance',
      icon: <Zap className="w-4 h-4" />,
      properties: { opacity: 1, y: 0 }
    },
    {
      type: 'hover' as AnimationType,
      label: 'Hover',
      icon: <MousePointer className="w-4 h-4" />,
      properties: { scale: 1.1 }
    },
    {
      type: 'scroll' as AnimationType,
      label: 'Scroll',
      icon: <Scroll className="w-4 h-4" />,
      properties: { opacity: 1, y: 0 }
    }
  ]

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Timeline Header */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-[var(--text)] flex items-center gap-2">
              <Zap className="w-5 h-5 text-[var(--gold)]" />
              Animation Timeline
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-[var(--border)] text-[var(--text-muted)]">
                {formatTime(currentTime)} / {formatTime(duration)}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSettings(!showSettings)}
                className="text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label="Timeline settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Playback Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleStop}
              className="border-[var(--border)] text-[var(--text)]"
              aria-label="Stop animation"
            >
              <Square className="w-4 h-4" />
            </Button>
            <Button
              onClick={handlePlay}
              size="sm"
              className="bg-[var(--gold)] hover:bg-[var(--gold-light)] text-[var(--dark)]"
              aria-label={isPlaying ? "Pause animation" : "Play animation"}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </Button>
            <div className="flex-1">
              <Slider
                value={[currentTime]}
                onValueChange={handleSeek}
                max={duration}
                step={100}
                className="w-full"
                aria-label="Animation timeline scrubber"
              />
            </div>
            <div className="text-sm text-[var(--text-muted)] min-w-[60px] text-right">
              {formatTime(currentTime)}
            </div>
          </div>

          {/* Timeline Tracks */}
          <div className="space-y-2">
            {currentTimeline?.tracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                isSelected={selectedTrack === track.id}
                onSelect={() => setSelectedTrack(track.id)}
                onAddKeyframe={(type, props) => handleAddKeyframe(track.id, type, props)}
                currentTime={currentTime}
                duration={duration}
                zoom={zoom}
              />
            ))}
            
            {currentTimeline?.tracks.length === 0 && (
              <div className="text-center py-8 text-[var(--text-muted)]">
                <div className="mb-2">No tracks yet</div>
                <div className="text-sm">Add elements to start animating</div>
              </div>
            )}
          </div>

          {/* Add Track Button */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)] text-[var(--text)]"
              onClick={() => {
                if (elements.length > 0) {
                  const element = elements[0]
                  handleAddTrack(element.id, element.name)
                }
              }}
              aria-label="Add animation track"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Track
            </Button>
            
            {elements.length > 0 && (
              <div className="flex gap-1">
                {elements.slice(0, 3).map((element) => (
                  <Button
                    key={element.id}
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAddTrack(element.id, element.name)}
                    className="text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label={`Add track for ${element.name}`}
                  >
                    {element.name}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Animation Presets */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-3">
          <CardTitle className="text-[var(--text)] text-sm">Animation Presets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2">
            {animationPresets.map((preset) => (
              <Button
                key={preset.type}
                variant="outline"
                size="sm"
                onClick={() => {
                  if (selectedTrack) {
                    handleAddKeyframe(selectedTrack, preset.type, preset.properties)
                  } else {
                    announce('Please select a track first')
                  }
                }}
                disabled={!selectedTrack}
                className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)] disabled:opacity-50"
                aria-label={`Add ${preset.label} animation`}
              >
                <div className="flex items-center gap-2">
                  {preset.icon}
                  <span className="text-xs">{preset.label}</span>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card className="bg-[var(--dark2)] border-[var(--border)]">
        <CardHeader className="pb-3">
          <CardTitle className="text-[var(--text)] text-sm">Export Animation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const code = exportAsGSAP()
                navigator.clipboard.writeText(code)
                announce('GSAP code copied to clipboard')
              }}
              className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
              aria-label="Copy GSAP code"
            >
              <Download className="w-4 h-4 mr-1" />
              Copy GSAP
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const code = exportAsCSS()
                navigator.clipboard.writeText(code)
                announce('CSS code copied to clipboard')
              }}
              className="border-[var(--border)] text-[var(--text)] hover:bg-[var(--mid)]"
              aria-label="Copy CSS code"
            >
              <Download className="w-4 h-4 mr-1" />
              Copy CSS
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface TrackRowProps {
  track: AnimationTrack
  isSelected: boolean
  onSelect: () => void
  onAddKeyframe: (type: AnimationType, properties: any) => void
  currentTime: number
  duration: number
  zoom: number
}

function TrackRow({
  track,
  isSelected,
  onSelect,
  onAddKeyframe,
  currentTime,
  duration,
  zoom
}: TrackRowProps) {
  const { announce } = useScreenReader()

  const handleKeyframeClick = (keyframe: AnimationKeyframe) => {
    announce(`Selected keyframe: ${keyframe.label}`)
  }

  const handleTrackMute = () => {
    announce(`Track ${track.muted ? 'unmuted' : 'muted'}`)
  }

  return (
    <div
      className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
        isSelected
          ? 'border-[var(--gold)] bg-[var(--gold)]/10'
          : 'border-[var(--border)] hover:border-[var(--gold)]/50'
      }`}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      aria-selected={isSelected}
    >
      {/* Track Controls */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
          onClick={(e) => {
            e.stopPropagation()
            handleTrackMute()
          }}
          aria-label={track.muted ? "Unmute track" : "Mute track"}
        >
          {track.muted ? (
            <VolumeX className="w-3 h-3" />
          ) : (
            <Volume2 className="w-3 h-3" />
          )}
        </Button>
        
        <div
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: track.color }}
          aria-hidden="true"
        />
      </div>

      {/* Track Name */}
      <div className="flex-1 min-w-[120px]">
        <div className="text-sm text-[var(--text)] truncate">{track.targetName}</div>
        <div className="text-xs text-[var(--text-muted)]">
          {track.keyframes.length} keyframes
        </div>
      </div>

      {/* Timeline */}
      <div className="flex-1 relative h-8 bg-[var(--dark)] rounded border border-[var(--border)]">
        {/* Current Time Indicator */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-[var(--gold)] z-10"
          style={{
            left: `${(currentTime / duration) * 100}%`
          }}
        />
        
        {/* Keyframes */}
        {track.keyframes.map((keyframe) => (
          <div
            key={keyframe.id}
            className="absolute top-1 bottom-1 w-2 bg-[var(--gold)] rounded cursor-pointer hover:scale-110 transition-transform"
            style={{
              left: `${(keyframe.time / duration) * 100}%`
            }}
            onClick={(e) => {
              e.stopPropagation()
              handleKeyframeClick(keyframe)
            }}
            aria-label={`Keyframe: ${keyframe.label}`}
          />
        ))}
      </div>

      {/* Track Actions */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-[var(--text-muted)] hover:text-[var(--text)]"
          onClick={(e) => {
            e.stopPropagation()
            announce(`Track ${track.locked ? 'unlocked' : 'locked'}`)
          }}
          aria-label={track.locked ? "Unlock track" : "Lock track"}
        >
          {track.locked ? (
            <Lock className="w-3 h-3" />
          ) : (
            <Unlock className="w-3 h-3" />
          )}
        </Button>
      </div>
    </div>
  )
}

