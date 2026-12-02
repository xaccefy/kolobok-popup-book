import React from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Popover } from '@astryxdesign/core/Popover';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { GLOSSARY, type SentenceItem, type StoryBlock } from '../data/storyData';

interface StoryBlockProps {
  block: StoryBlock;
  isOpeningCard?: boolean;
  activeCueId: string | null;
  activeSongId: string | null;
  isPlaying: boolean;
  onToggleSong: (songId: string) => void;
  onSeekCue: (cueId: string) => void;
}

function MusicNoteIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" fill="currentColor" />
      <circle cx="18" cy="16" r="3" fill="currentColor" />
    </svg>
  );
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Renders a sentence as sibling interactive segments and sibling glossary Popover buttons.
 * Avoids nesting a <button> inside a role="button" (WCAG / ARIA nested-interactive compliance).
 */
function AccessibleSentence({
  sentence,
  glossWords,
  isSpeaking,
  dropCap,
  onSeek,
  className = 'story-sentence',
}: {
  sentence: SentenceItem;
  glossWords?: string[];
  isSpeaking: boolean;
  dropCap?: boolean;
  onSeek: () => void;
  className?: string;
}) {
  const hasGloss = Boolean(glossWords && glossWords.length > 0);
  const rawSegments = hasGloss
    ? sentence.text.split(new RegExp(`(${glossWords!.map(escapeRegExp).join('|')})`, 'gi'))
    : [sentence.text];

  // Attach immediate trailing punctuation (e.g. "," or "!") to the preceding glossary token
  // so commas never orphan at the start of a wrapped line.
  const segments: Array<{ text: string; gloss?: (typeof GLOSSARY)[string]; trailingPunct?: string }> = [];
  for (let i = 0; i < rawSegments.length; i += 1) {
    const part = rawSegments[i];
    if (!part) continue;
    const glossEntry = hasGloss ? GLOSSARY[part.toLowerCase()] : undefined;
    if (glossEntry) {
      let trailingPunct = '';
      const next = rawSegments[i + 1];
      if (next) {
        const m = next.match(/^([.,!?;:]+)/);
        if (m) {
          trailingPunct = m[1];
          rawSegments[i + 1] = next.slice(m[1].length);
        }
      }
      segments.push({ text: part, gloss: glossEntry, trailingPunct });
    } else {
      segments.push({ text: part });
    }
  }

  let dropCapApplied = false;

  return (
    <span className={`${className}-group${isSpeaking ? ' is-speaking' : ''}`}>
      {segments.map((seg, idx) => {
        if (seg.gloss) {
          const glossEntry = seg.gloss;
          return (
            <span key={`${glossEntry.word}-${idx}`} className="gloss-inline-unit">
              <Popover
                label={`Значение слова «${glossEntry.title}»`}
                placement="above"
                width={270}
                padding={3}
                closeButtonLabel="Закрыть подсказку"
                content={
                  <VStack gap={1.5}>
                    <Heading level={3} color="accent">
                      {glossEntry.title}
                    </Heading>
                    <Text type="body" size="sm" color="primary">
                      {glossEntry.meaning}
                    </Text>
                  </VStack>
                }
              >
                <button
                  type="button"
                  className="gloss-inline-trigger"
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  aria-label={`Что означает слово «${glossEntry.title}»`}
                >
                  <span>{seg.text}</span>
                  <span className="gloss-dot" aria-hidden="true">
                    i
                  </span>
                </button>
              </Popover>
              {seg.trailingPunct ? <span className="gloss-punct">{seg.trailingPunct}</span> : null}
            </span>
          );
        }

        const part = seg.text;
        const shouldDropCap = Boolean(dropCap && !dropCapApplied && part.trim().length > 1);
        if (shouldDropCap) dropCapApplied = true;
        const firstLetter = shouldDropCap ? part.slice(0, 1) : '';
        const rest = shouldDropCap ? part.slice(1) : part;

        return (
          <button
            key={`seg-${idx}`}
            type="button"
            className={`${className}-trigger`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onSeek}
            aria-label={`Прослушать фразу: ${sentence.text}`}
          >
            {shouldDropCap ? (
              <>
                <span className="illuminated-dropcap" aria-hidden="true">
                  {firstLetter}
                </span>
                <span className="sr-only">{firstLetter}</span>
                {rest}
              </>
            ) : (
              part
            )}
          </button>
        );
      })}
    </span>
  );
}

export function SentencesList({
  sentences,
  glossWords,
  activeCueId,
  onSeekCue,
  dropCap = false,
}: {
  sentences: SentenceItem[];
  glossWords?: string[];
  activeCueId: string | null;
  onSeekCue: (cueId: string) => void;
  dropCap?: boolean;
}) {
  return (
    <>
      {sentences.map((s, idx) => (
        <React.Fragment key={s.cueId}>
          <AccessibleSentence
            sentence={s}
            glossWords={glossWords}
            isSpeaking={activeCueId === s.cueId}
            dropCap={dropCap && idx === 0}
            onSeek={() => onSeekCue(s.cueId)}
          />
          {idx < sentences.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </>
  );
}

export function SongCard({
  songId,
  lines,
  glossWords,
  activeCueId,
  activeSongId,
  isPlaying,
  onToggleSong,
  onSeekCue,
}: {
  songId: string;
  lines: SentenceItem[];
  glossWords?: string[];
  activeCueId: string | null;
  activeSongId: string | null;
  isPlaying: boolean;
  onToggleSong: (songId: string) => void;
  onSeekCue: (cueId: string) => void;
}) {
  const isThisSongPlaying = activeSongId === songId && isPlaying;

  return (
    <section
      className={`folk-song-card${isThisSongPlaying ? ' is-singing' : ''}`}
      aria-label="Песенка колобка"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <HStack align="center" justify="between" gap={2} wrap="wrap">
        <HStack align="center" gap={1.5}>
          <MusicNoteIcon className="folk-song-icon" aria-hidden="true" />
          <Heading level={3} color="accent" className="folk-song-heading">
            Песенка колобка
          </Heading>
        </HStack>
        <Button
          label={isThisSongPlaying ? 'Остановить' : 'Спеть песенку'}
          variant={isThisSongPlaying ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => onToggleSong(songId)}
        />
      </HStack>

      <div className="folk-song-lyrics">
        {lines.map((line) => (
          <div key={line.cueId} className="folk-song-line-row">
            <AccessibleSentence
              sentence={line}
              glossWords={glossWords}
              isSpeaking={activeCueId === line.cueId}
              className="folk-song-line"
              onSeek={() => {
                if (activeSongId === songId) {
                  onSeekCue(line.cueId);
                } else {
                  onToggleSong(songId);
                }
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export function StoryBlockView({
  block,
  isOpeningCard = false,
  activeCueId,
  activeSongId,
  isPlaying,
  onToggleSong,
  onSeekCue,
}: StoryBlockProps) {
  if (block.kind === 'song' && block.songId && block.songLines) {
    return (
      <SongCard
        songId={block.songId}
        lines={block.songLines}
        glossWords={block.glossWords}
        activeCueId={activeCueId}
        activeSongId={activeSongId}
        isPlaying={isPlaying}
        onToggleSong={onToggleSong}
        onSeekCue={onSeekCue}
      />
    );
  }

  if (block.kind === 'bubble' || block.kind === 'bubble-reply' || block.kind === 'bubble-fox') {
    const toneClass =
      block.kind === 'bubble-reply'
        ? ' folk-dialogue--reply'
        : block.kind === 'bubble-fox'
          ? ' folk-dialogue--fox'
          : '';
    return (
      <div className={`folk-dialogue${toneClass}`}>
        {block.speakerName ? (
          <Text type="label" size="xsm" weight="bold" color="accent" className="folk-speaker-tag">
            {block.speakerName}
          </Text>
        ) : null}
        <p className="folk-dialogue-body">
          <SentencesList
            sentences={block.sentences ?? []}
            glossWords={block.glossWords}
            activeCueId={activeCueId}
            onSeekCue={onSeekCue}
          />
        </p>
      </div>
    );
  }

  return (
    <article
      className={`folk-prose${block.kind === 'quiet-card' ? ' folk-prose--climax' : ''}`}
    >
      <SentencesList
        sentences={block.sentences ?? []}
        glossWords={block.glossWords}
        activeCueId={activeCueId}
        onSeekCue={onSeekCue}
        dropCap={isOpeningCard && block.kind !== 'quiet-card'}
      />
    </article>
  );
}
