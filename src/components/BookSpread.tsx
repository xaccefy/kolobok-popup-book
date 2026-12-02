import React, { useRef } from 'react';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { STORY_PAGES, type SceneKey, type StoryPage } from '../data/storyData';
import type { StoryAudioState } from '../hooks/useStoryAudio';
import { PopUpDiorama } from './PopUpDiorama';
import { SentencesList, SongCard, StoryBlockView } from './StoryTextRenderer';

export interface TurnState {
  seq: number;
  dir: 'next' | 'prev';
}

interface BookSpreadProps {
  page: StoryPage;
  currentPageIdx: number;
  isPopped: boolean;
  turnState: TurnState | null;
  camTurn: number;
  camPitch: number;
  openAngle: number;
  isOrbitDragging: boolean;
  sfxEnabled: boolean;
  audio: StoryAudioState;
  onOrbitDelta: (dTurn: number, dPitch: number) => void;
  onOrbitDragState: (dragging: boolean) => void;
  onResetOrbit: () => void;
  onGoToPage: (idx: number) => void;
  onInspectScene: (sceneKey: SceneKey, caption: string, mechValue: number) => void;
  onReplayPop: () => void;
}

const INTERACTIVE_SELECTOR =
  'button, a, input, select, textarea, [role="button"], [role="slider"], .paper-pulltab, .gloss-inline-trigger, .chapter-tab';

export function BookSpread({
  page,
  currentPageIdx,
  isPopped,
  turnState,
  camTurn,
  camPitch,
  openAngle,
  isOrbitDragging,
  sfxEnabled,
  audio,
  onOrbitDelta,
  onOrbitDragState,
  onResetOrbit,
  onGoToPage,
  onInspectScene,
  onReplayPop,
}: BookSpreadProps) {
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
    isTouch: boolean;
  } | null>(null);

  const isPlaying = audio.status === 'playing';
  const wingTiltDeg = Math.max(0, (180 - openAngle) / 2);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest(INTERACTIVE_SELECTOR)) {
      return;
    }
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
      isTouch: e.pointerType === 'touch',
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st || st.pointerId !== e.pointerId) return;

    const totalDx = e.clientX - st.startX;
    const totalDy = e.clientY - st.startY;
    if (!st.moved && Math.hypot(totalDx, totalDy) < 7) {
      return;
    }

    if (!st.moved) {
      st.moved = true;
      if (!st.isTouch) {
        onOrbitDragState(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore capture failure
        }
      }
    }

    if (!st.isTouch) {
      const dx = e.clientX - st.lastX;
      const dy = e.clientY - st.lastY;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      onOrbitDelta(dx * 0.28, -dy * 0.24);
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st || st.pointerId !== e.pointerId) return;

    if (st.isTouch && st.moved) {
      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (dx < 0 && currentPageIdx < STORY_PAGES.length - 1) onGoToPage(currentPageIdx + 1);
        if (dx > 0 && currentPageIdx > 0) onGoToPage(currentPageIdx - 1);
      }
    }

    if (st.moved && !st.isTouch) {
      onOrbitDragState(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    dragRef.current = null;
  };

  const renderLeftPage = () => {
    if (page.type === 'wolf-bear' && page.wolf) {
      return (
        <VStack gap={2} className="page-inner">
          {page.introSentences ? (
            <article className="folk-prose folk-prose--compact">
              <SentencesList
                sentences={page.introSentences}
                activeCueId={audio.activeCueId}
                onSeekCue={audio.seekToCue}
                dropCap
              />
            </article>
          ) : null}
          <PopUpDiorama
            sceneKey={page.wolf.scene}
            caption={page.wolf.caption}
            isPopped={isPopped}
            openAngle={openAngle}
            camPitch={camPitch}
            activeSpeaker={audio.activeSpeaker}
            isAudioPlaying={isPlaying}
            compact
            sfxEnabled={sfxEnabled}
            onInspect={onInspectScene}
          />
          <SongCard
            songId={page.wolf.songId}
            lines={page.wolf.songLines}
            activeCueId={audio.activeCueId}
            activeSongId={audio.activeSongId}
            isPlaying={isPlaying}
            onToggleSong={audio.toggleSong}
            onSeekCue={audio.seekToCue}
          />
        </VStack>
      );
    }

    if (page.type === 'hare' || page.type === 'fox') {
      const leadingBlocks = (page.blocks ?? []).slice(0, 2);
      return (
        <VStack gap={2} className="page-inner">
          {page.scene ? (
            <PopUpDiorama
              sceneKey={page.scene}
              caption={page.caption ?? ''}
              isPopped={isPopped}
              openAngle={openAngle}
              camPitch={camPitch}
              activeSpeaker={audio.activeSpeaker}
              isAudioPlaying={isPlaying}
              sfxEnabled={sfxEnabled}
              onInspect={onInspectScene}
            />
          ) : null}
          {leadingBlocks.map((block, i) => (
            <StoryBlockView
              key={`left-${i}`}
              block={block}
              isOpeningCard={i === 0 && block.kind === 'card'}
              activeCueId={audio.activeCueId}
              activeSongId={audio.activeSongId}
              isPlaying={isPlaying}
              onToggleSong={audio.toggleSong}
              onSeekCue={audio.seekToCue}
            />
          ))}
        </VStack>
      );
    }

    return (
      <VStack gap={2} justify="center" className="page-inner page-inner--diorama">
        {page.scene ? (
          <PopUpDiorama
            sceneKey={page.scene}
            caption={page.caption ?? ''}
            isPopped={isPopped}
            openAngle={openAngle}
            camPitch={camPitch}
            activeSpeaker={audio.activeSpeaker}
            isAudioPlaying={isPlaying}
            sfxEnabled={sfxEnabled}
            onInspect={onInspectScene}
          />
        ) : null}
        <HStack align="center" justify="between" gap={2} wrap="wrap" className="page-diorama-footer">
          <Text type="supporting" size="xsm" color="secondary">
            Нажмите на фигурку или потяните ползунок
          </Text>
          <Button
            label="Сложить и раскрыть"
            variant="secondary"
            size="sm"
            onClick={onReplayPop}
          />
        </HStack>
      </VStack>
    );
  };

  const renderRightPage = () => {
    if (page.type === 'cover') {
      const cues = page.coverCues ?? [];
      return (
        <VStack gap={3} align="center" justify="center" className="page-inner page-inner--cover">
          <div className="cover-plate-frame">
            <VStack gap={2} align="center">
              <div className="cover-ornament" aria-hidden="true">
                <svg viewBox="0 0 210 24" width="180" height="22">
                  <line x1="8" y1="12" x2="76" y2="12" stroke="#9E2E10" strokeWidth="1.2" />
                  <path d="M 86 12 L 105 4 L 124 12 L 105 20 Z" fill="none" stroke="#9E2E10" strokeWidth="1.4" />
                  <path d="M 96 12 L 105 7.5 L 114 12 L 105 16.5 Z" fill="#E4B85A" stroke="#2D221A" strokeWidth="1" />
                  <line x1="134" y1="12" x2="202" y2="12" stroke="#9E2E10" strokeWidth="1.2" />
                </svg>
              </div>
              <Text type="supporting" size="xsm" color="secondary" className="cover-imprint">
                ПОДАРОЧНОЕ ИЗДАНИЕ · ПАНОРАМА
              </Text>
              <Heading level={1} color="accent" className="cover-book-title">
                <button
                  type="button"
                  className={`story-sentence-trigger${audio.activeCueId === cues[0]?.cueId ? ' is-speaking' : ''}`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => cues[0] && audio.seekToCue(cues[0].cueId)}
                  aria-label="Прослушать название: Колобок"
                >
                  {page.title}
                </button>
              </Heading>
              <Text type="large" color="secondary" justify="center" className="cover-book-subtitle">
                <button
                  type="button"
                  className={`story-sentence-trigger${audio.activeCueId === cues[1]?.cueId ? ' is-speaking' : ''}`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => cues[1] && audio.seekToCue(cues[1].cueId)}
                  aria-label="Прослушать подзаголовок: Русская народная сказка"
                >
                  {page.subtitle}
                </button>
              </Text>
              <div className="cover-ornament" aria-hidden="true">
                <svg viewBox="0 0 160 14" width="136" height="12">
                  <line x1="8" y1="7" x2="64" y2="7" stroke="#A67A34" strokeWidth="1" />
                  <circle cx="80" cy="7" r="2.8" fill="#9E2E10" />
                  <circle cx="71" cy="7" r="1.5" fill="#A67A34" />
                  <circle cx="89" cy="7" r="1.5" fill="#A67A34" />
                  <line x1="96" y1="7" x2="152" y2="7" stroke="#A67A34" strokeWidth="1" />
                </svg>
              </div>
              <Text type="supporting" size="sm" color="secondary" justify="center" className="cover-book-edition">
                Объёмные бумажные сцены и русская озвучка по ролям. Тяните стол мышью или используйте Shift со стрелками для осмотра.
              </Text>
              <HStack gap={2} wrap="wrap" justify="center" className="cover-cta-row">
                <Button
                  label="Открыть сказку"
                  variant="primary"
                  size="lg"
                  onClick={() => onGoToPage(1)}
                />
                <Button
                  label="Послушать обложку"
                  variant="secondary"
                  size="lg"
                  onClick={audio.playPage}
                />
              </HStack>
            </VStack>
          </div>
        </VStack>
      );
    }

    if (page.type === 'wolf-bear' && page.bear) {
      return (
        <VStack gap={2} className="page-inner">
          <PopUpDiorama
            sceneKey={page.bear.scene}
            caption={page.bear.caption}
            isPopped={isPopped}
            openAngle={openAngle}
            camPitch={camPitch}
            activeSpeaker={audio.activeSpeaker}
            isAudioPlaying={isPlaying}
            compact
            sfxEnabled={sfxEnabled}
            onInspect={onInspectScene}
          />
          <SongCard
            songId={page.bear.songId}
            lines={page.bear.songLines}
            activeCueId={audio.activeCueId}
            activeSongId={audio.activeSongId}
            isPlaying={isPlaying}
            onToggleSong={audio.toggleSong}
            onSeekCue={audio.seekToCue}
          />
        </VStack>
      );
    }

    if (page.type === 'discuss') {
      return (
        <VStack gap={2} justify="center" className="page-inner">
          <div className="chapter-header-block">
            <Heading level={2} color="accent" className="spread-chapter-heading">
              <button
                type="button"
                className={`story-sentence-trigger${audio.activeCueId === 'p8-0' ? ' is-speaking' : ''}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => audio.seekToCue('p8-0')}
                aria-label="Прослушать заголовок: Обсудим сказку"
              >
                {page.heading}
              </button>
            </Heading>
          </div>
          <ol className="discuss-list">
            {(page.questions ?? []).map((q, idx) => (
              <li key={q.cueId} className="discuss-row">
                <span className="discuss-index" aria-hidden="true">
                  {idx + 1}.
                </span>
                <SentencesList
                  sentences={[q]}
                  activeCueId={audio.activeCueId}
                  onSeekCue={audio.seekToCue}
                />
              </li>
            ))}
          </ol>
          {page.proverb ? (
            <blockquote className="folk-proverb-card">
              <SentencesList
                sentences={[page.proverb]}
                activeCueId={audio.activeCueId}
                onSeekCue={audio.seekToCue}
              />
            </blockquote>
          ) : null}
        </VStack>
      );
    }

    const rightBlocks =
      page.type === 'hare' || page.type === 'fox'
        ? (page.blocks ?? []).slice(2)
        : page.blocks ?? [];

    return (
      <VStack gap={2} justify="center" className="page-inner">
        {page.heading ? (
          <div className="chapter-header-block">
            <Heading level={2} color="accent" className="spread-chapter-heading">
              {page.heading}
            </Heading>
          </div>
        ) : null}
        {rightBlocks.map((block, i) => (
          <StoryBlockView
            key={`right-${i}`}
            block={block}
            isOpeningCard={i === 0 && block.kind === 'card' && page.type === 'story'}
            activeCueId={audio.activeCueId}
            activeSongId={audio.activeSongId}
            isPlaying={isPlaying}
            onToggleSong={audio.toggleSong}
            onSeekCue={audio.seekToCue}
          />
        ))}
      </VStack>
    );
  };

  const rigStyle = {
    '--cam-pitch': `${camPitch}deg`,
    '--cam-turn': `${camTurn}deg`,
    '--wing-tilt': `${wingTiltDeg}`,
    '--shadow-shift-x': `${Math.round(-camTurn * 0.55)}px`,
  } as React.CSSProperties;

  return (
    <div
      id="story-book"
      className={`book-viewport${isOrbitDragging ? ' is-dragging' : ''}${camPitch <= 14 ? ' is-reading-flat' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onDoubleClick={(e) => {
        const target = e.target as HTMLElement | null;
        if (!target || !target.closest(INTERACTIVE_SELECTOR)) {
          onResetOrbit();
        }
      }}
    >
      <div className="book-camera-rig" style={rigStyle}>
        <div className="book-desk-shadow" aria-hidden="true" />

        <div className="book-spine-core" aria-hidden="true">
          <span className="book-spine-ribs" />
          <span className="book-ribbon-3d" />
        </div>

        <section
          className="book-wings-assembly"
          aria-label={`Разворот ${page.id} из ${STORY_PAGES.length}: ${page.tabLabel}`}
        >
          {/* LEFT HINGED WING */}
          <div className="book-wing book-wing--left">
            <div className="wing-hardcover wing-hardcover--left" aria-hidden="true">
              <span className="cover-corner cover-corner--tl" />
              <span className="cover-corner cover-corner--bl" />
              <span className="cover-edge-wall cover-edge-wall--front" />
              <span className="cover-edge-wall cover-edge-wall--left" />
              <span className="cover-edge-wall cover-edge-wall--top" />
            </div>

            <div className="wing-block-wall wing-block-wall--front" aria-hidden="true" />
            <div className="wing-block-wall wing-block-wall--left" aria-hidden="true" />
            <div className="wing-block-wall wing-block-wall--top" aria-hidden="true" />

            <div className="sheet sheet--left">
              {renderLeftPage()}
              <span className="folio-number folio-number--left" aria-hidden="true">
                {page.id * 2 - 1}
              </span>
              {currentPageIdx > 0 ? (
                <button
                  type="button"
                  className="page-corner-peel page-corner-peel--prev"
                  aria-label="Перелистнуть на предыдущий разворот"
                  title="Предыдущий разворот"
                  onClick={() => onGoToPage(currentPageIdx - 1)}
                />
              ) : null}
            </div>
          </div>

          {/* RIGHT HINGED WING */}
          <div className="book-wing book-wing--right">
            <div className="wing-hardcover wing-hardcover--right" aria-hidden="true">
              <span className="cover-corner cover-corner--tr" />
              <span className="cover-corner cover-corner--br" />
              <span className="cover-edge-wall cover-edge-wall--front" />
              <span className="cover-edge-wall cover-edge-wall--right" />
              <span className="cover-edge-wall cover-edge-wall--top" />
            </div>

            <div className="wing-block-wall wing-block-wall--front" aria-hidden="true" />
            <div className="wing-block-wall wing-block-wall--right" aria-hidden="true" />
            <div className="wing-block-wall wing-block-wall--top" aria-hidden="true" />

            <div className="sheet sheet--right">
              <div className="sheet-running-head sheet-running-head--right" aria-hidden="true">
                <span>РУССКАЯ НАРОДНАЯ СКАЗКА</span>
                <span className="sheet-running-dot" />
                <span>ГЛАВА {page.id}</span>
              </div>
              {renderRightPage()}
              <span className="folio-number folio-number--right" aria-hidden="true">
                {page.id * 2}
              </span>
              {currentPageIdx < STORY_PAGES.length - 1 ? (
                <button
                  type="button"
                  className="page-corner-peel page-corner-peel--next"
                  aria-label="Перелистнуть на следующий разворот"
                  title="Следующий разворот"
                  onClick={() => onGoToPage(currentPageIdx + 1)}
                />
              ) : null}
            </div>

            <nav className="chapter-tabs" aria-label="Закладки глав книги">
              {STORY_PAGES.map((p, idx) => {
                const isActive = idx === currentPageIdx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`chapter-tab${isActive ? ' is-active' : ''}`}
                    style={
                      {
                        '--tab-accent': p.tabColor,
                      } as React.CSSProperties
                    }
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={`Страница ${p.id}: ${p.tabLabel}`}
                    onClick={() => onGoToPage(idx)}
                  >
                    <span className="chapter-tab-num">{p.id}</span>
                    <span className="chapter-tab-label">{p.tabLabel}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Keyed strictly by turnState.seq so midpoint pageIdx swap NEVER restarts the flip animation */}
          {turnState ? (
            <div
              key={turnState.seq}
              className={`turning-leaf turning-leaf--${turnState.dir}`}
              aria-hidden="true"
            >
              <div className="turning-leaf-face turning-leaf-face--front" />
              <div className="turning-leaf-face turning-leaf-face--back" />
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
