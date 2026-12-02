import React from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Slider } from '@astryxdesign/core/Slider';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Text } from '@astryxdesign/core/Text';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Divider } from '@astryxdesign/core/Divider';
import { SPEAKER_LABELS } from '../data/storyData';
import type { StoryAudioState } from '../hooks/useStoryAudio';

interface AudioNavDockProps {
  currentPageIdx: number;
  totalPages: number;
  pageTitle: string;
  audio: StoryAudioState;
  onPrev: () => void;
  onNext: () => void;
}

function PlayIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
      <polygon points="5,3 17,10 5,17" />
    </svg>
  );
}

function PauseIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
      <rect x="4.5" y="3.5" width="4" height="13" rx="1" />
      <rect x="11.5" y="3.5" width="4" height="13" rx="1" />
    </svg>
  );
}

function StopIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
      <rect x="4.5" y="4.5" width="11" height="11" rx="1.6" />
    </svg>
  );
}

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
}

export function AudioNavDock({
  currentPageIdx,
  totalPages,
  pageTitle,
  audio,
  onPrev,
  onNext,
}: AudioNavDockProps) {
  const isPlaying = audio.status === 'playing';
  const isIdle = audio.status === 'idle';
  const speakerName = audio.activeSpeaker ? SPEAKER_LABELS[audio.activeSpeaker] ?? 'Рассказчица' : null;

  return (
    <section className="dock-surface" aria-label="Управление книгой и озвучкой">
      <VStack gap={2}>
        <HStack align="center" justify="between" gap={3} wrap="wrap" className="dock-main-row">
          {/* Page navigation */}
          <HStack align="center" gap={2} className="dock-nav-group">
            <IconButton
              label="Предыдущая страница"
              icon={<Icon icon="chevronLeft" size="md" />}
              variant="secondary"
              size="md"
              isDisabled={currentPageIdx === 0}
              onClick={onPrev}
            />
            <VStack gap={0} align="center" className="dock-page-readout">
              <Text type="label" size="sm" weight="bold" color="primary" hasTabularNumbers>
                Страница {currentPageIdx + 1} из {totalPages}
              </Text>
              <Text type="supporting" size="xsm" color="secondary">
                {pageTitle}
              </Text>
            </VStack>
            <IconButton
              label="Следующая страница"
              icon={<Icon icon="chevronRight" size="md" />}
              variant="secondary"
              size="md"
              isDisabled={currentPageIdx === totalPages - 1}
              onClick={onNext}
            />
          </HStack>

          <Divider orientation="vertical" className="dock-divider" />

          {/* Russian audio narrator controls */}
          <HStack align="center" gap={2} className="dock-audio-group">
            <Button
              label={isPlaying ? 'Пауза' : audio.status === 'paused' ? 'Продолжить' : 'Слушать'}
              variant="primary"
              size="md"
              isLoading={audio.status === 'loading'}
              icon={isPlaying ? <PauseIcon width={15} height={15} /> : <PlayIcon width={15} height={15} />}
              onClick={audio.togglePlayPause}
            />
            <IconButton
              label="Остановить озвучку"
              icon={<StopIcon width={16} height={16} />}
              variant="secondary"
              size="md"
              isDisabled={isIdle}
              onClick={audio.stop}
            />

            <VStack gap={0.5} className="dock-scrubber-col">
              <HStack align="center" justify="between" gap={2}>
                <Text type="supporting" size="xsm" weight="semibold" color={speakerName ? 'accent' : 'secondary'}>
                  {audio.status === 'loading'
                    ? 'Загрузка голоса...'
                    : speakerName
                      ? `Говорит: ${speakerName}`
                      : audio.activeSongId
                        ? 'Песенка колобка'
                        : 'Русская озвучка'}
                </Text>
                <Text type="supporting" size="xsm" color="secondary" hasTabularNumbers>
                  {formatTime(audio.currentTime)} / {formatTime(audio.duration)}
                </Text>
              </HStack>
              <Slider
                label="Позиция озвучки"
                isLabelHidden
                valueDisplay="none"
                min={0}
                max={Math.max(1, Math.round(audio.duration * 10))}
                step={1}
                value={Math.round(audio.currentTime * 10)}
                onChange={(val: number | [number, number]) => {
                  if (typeof val === 'number') {
                    audio.seekToTime(val / 10);
                  }
                }}
                width="100%"
              />
            </VStack>

            <SegmentedControl
              label="Скорость чтения"
              size="sm"
              value={String(audio.playbackRate)}
              onChange={(val) => audio.setPlaybackRate(Number(val))}
            >
              <SegmentedControlItem value="0.85" label="0.85×" />
              <SegmentedControlItem value="1" label="1×" />
              <SegmentedControlItem value="1.15" label="1.15×" />
            </SegmentedControl>
          </HStack>
        </HStack>

        {audio.errorMessage ? (
          <Text type="supporting" size="sm" color="accent" role="alert">
            {audio.errorMessage}
          </Text>
        ) : null}
      </VStack>
    </section>
  );
}
