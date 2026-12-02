import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Slider } from '@astryxdesign/core/Slider';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { STORY_PAGES, type SceneKey } from './data/storyData';
import { useStoryAudio } from './hooks/useStoryAudio';
import { BookSpread, type TurnState } from './components/BookSpread';
import { AudioNavDock } from './components/AudioNavDock';
import { PopUpDiorama } from './components/PopUpDiorama';
import { playPageTurnSound } from './utils/paperSound';

const STORAGE_KEY = 'kolobok_popup_book_page_v3';

type CameraPreset = 'left' | 'front' | 'right' | 'low' | 'reading' | 'custom';

const CAMERA_PRESETS: Record<
  Exclude<CameraPreset, 'custom'>,
  { turn: number; pitch: number; open: number; label: string }
> = {
  left: { turn: -34, pitch: 48, open: 164, label: 'Слева' },
  front: { turn: 0, pitch: 43, open: 166, label: 'Панорама' },
  right: { turn: 34, pitch: 48, open: 164, label: 'Справа' },
  low: { turn: -12, pitch: 58, open: 168, label: 'Сцена' },
  reading: { turn: 0, pitch: 8, open: 176, label: 'Чтение' },
};

function loadSavedPage(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const idx = Number.parseInt(raw, 10);
      if (!Number.isNaN(idx) && idx >= 0 && idx < STORY_PAGES.length) {
        return idx;
      }
    }
  } catch {
    // localStorage unavailable
  }
  return 0;
}

function SoundOnIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="3,7.5 7,7.5 11.5,4 11.5,16 7,12.5 3,12.5" fill="currentColor" opacity="0.2" />
      <polygon points="3,7.5 7,7.5 11.5,4 11.5,16 7,12.5 3,12.5" />
      <path d="M14.5 7.2a4.2 4.2 0 0 1 0 5.6" />
      <path d="M16.8 5a7.2 7.2 0 0 1 0 10" />
    </svg>
  );
}

function SoundOffIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="3,7.5 7,7.5 11.5,4 11.5,16 7,12.5 3,12.5" />
      <line x1="14" y1="7.5" x2="18" y2="12.5" />
      <line x1="18" y1="7.5" x2="14" y2="12.5" />
    </svg>
  );
}

function PrintIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="5,7 5,3 15,3 15,7" />
      <rect x="3" y="7" width="14" height="7" rx="1.5" />
      <rect x="5.5" y="11.5" width="9" height="5.5" rx="1" fill="var(--color-background-card)" />
    </svg>
  );
}

export function App() {
  const [pageIdx, setPageIdx] = useState<number>(loadSavedPage);
  const [isPopped, setIsPopped] = useState<boolean>(false);
  const [turnState, setTurnState] = useState<TurnState | null>(null);
  const [liveStatus, setLiveStatus] = useState<string>('');

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('front');
  const [camTurn, setCamTurn] = useState<number>(CAMERA_PRESETS.front.turn);
  const [camPitch, setCamPitch] = useState<number>(CAMERA_PRESETS.front.pitch);
  const [openAngle, setOpenAngle] = useState<number>(CAMERA_PRESETS.front.open);
  const [isOrbitDragging, setIsOrbitDragging] = useState<boolean>(false);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);

  // 360-degree interactive diorama turntable studio
  const [inspectScene, setInspectScene] = useState<{
    key: SceneKey;
    caption: string;
    mechValue: number;
  } | null>(null);
  const [inspectTurn, setInspectTurn] = useState<number>(-28);
  const [inspectPitch, setInspectPitch] = useState<number>(48);
  const inspectDragRef = useRef<{ id: number; lastX: number; lastY: number } | null>(null);

  const timersRef = useRef<number[]>([]);
  const turnSeqRef = useRef<number>(0);
  const currentPage = STORY_PAGES[pageIdx];
  const audio = useStoryAudio(currentPage.id);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setIsPopped(true), 120);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    document.title = `Колобок: ${currentPage.tabLabel} (страница ${currentPage.id} из ${STORY_PAGES.length})`;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(pageIdx));
    } catch {
      // ignore
    }
  }, [currentPage.id, currentPage.tabLabel, pageIdx]);

  const applyCameraPreset = useCallback((preset: Exclude<CameraPreset, 'custom'>) => {
    setCameraPreset(preset);
    setCamTurn(CAMERA_PRESETS[preset].turn);
    setCamPitch(CAMERA_PRESETS[preset].pitch);
    setOpenAngle(CAMERA_PRESETS[preset].open);
    setLiveStatus(`Выбран ракурс: ${CAMERA_PRESETS[preset].label}`);
  }, []);

  const handleOrbitDelta = useCallback((dTurn: number, dPitch: number) => {
    setCameraPreset('custom');
    setCamTurn((prev) => Math.max(-52, Math.min(52, Math.round((prev + dTurn) * 10) / 10)));
    setCamPitch((prev) => Math.max(8, Math.min(64, Math.round((prev + dPitch) * 10) / 10)));
  }, []);

  // Single-turn choreography: fold pop-ups flat -> sweep leaf high over wings -> swap spread edge-on -> pop new spread
  const goToPage = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(STORY_PAGES.length - 1, targetIdx));
      if (clamped === pageIdx) return;

      clearTimers();
      audio.stop();
      const dir: 'next' | 'prev' = clamped > pageIdx ? 'next' : 'prev';
      const targetPage = STORY_PAGES[clamped];

      // Step 1: Fold active cutouts flat onto the sheet
      setIsPopped(false);
      setTurnState(null);
      if (sfxEnabled) playPageTurnSound();

      // Step 2: Launch 3D parchment leaf keyed strictly by monotonic sequence id
      const t1 = window.setTimeout(() => {
        turnSeqRef.current += 1;
        setTurnState({ seq: turnSeqRef.current, dir });
      }, 150);

      // Step 3: Swap spread content right as leaf crosses vertical 90 deg midpoint
      const t2 = window.setTimeout(() => {
        setPageIdx(clamped);
        setLiveStatus(`Открыта страница ${targetPage.id} из ${STORY_PAGES.length}: ${targetPage.tabLabel}`);
      }, 420);

      // Step 4: Remove settled leaf and spring new cutouts upright
      const t3 = window.setTimeout(() => {
        setTurnState(null);
        setIsPopped(true);
      }, 700);

      timersRef.current = [t1, t2, t3];
    },
    [audio, clearTimers, pageIdx, sfxEnabled]
  );

  const replayPop = useCallback(() => {
    clearTimers();
    setIsPopped(false);
    setOpenAngle(64);
    if (sfxEnabled) playPageTurnSound();
    const id = window.setTimeout(() => {
      setOpenAngle(166);
      setIsPopped(true);
    }, 420);
    timersRef.current = [id];
  }, [clearTimers, sfxEnabled]);

  // Keyboard navigation + Shift-arrow 3D orbit controls for full keyboard accessibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (inspectScene) return;
      const target = e.target as HTMLElement | null;
      const isInteractive =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isInteractive) return;

      if (e.shiftKey) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleOrbitDelta(-10, 0);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleOrbitDelta(10, 0);
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          handleOrbitDelta(0, 8);
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          handleOrbitDelta(0, -8);
          return;
        }
      }

      if (e.key === '0') {
        e.preventDefault();
        applyCameraPreset('front');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToPage(pageIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPage(pageIdx - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToPage(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToPage(STORY_PAGES.length - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyCameraPreset, goToPage, handleOrbitDelta, inspectScene, pageIdx]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const openInspector = useCallback((key: SceneKey, caption: string, mechValue: number) => {
    setInspectTurn(-28);
    setInspectPitch(48);
    setInspectScene({ key, caption, mechValue });
  }, []);

  const isModifiedView =
    cameraPreset === 'custom' || openAngle !== CAMERA_PRESETS.front.open;

  return (
    <>
      <a href="#story-book" className="skip-link">
        Перейти к развороту книги
      </a>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      <main className="reading-table" aria-label="Интерактивная книга-панорама Колобок">
        {/* Compact single-screen Astryx reading desk & camera toolbar */}
        <header className="desk-toolbar" aria-label="Панель ракурса и настроек книги">
          <HStack align="center" justify="between" gap={3} wrap="wrap" className="desk-toolbar-inner">
            <HStack align="center" gap={2}>
              <Heading level={2} color="primary" className="desk-brand-title">
                Колобок
              </Heading>
              <Text type="supporting" size="sm" color="secondary" className="desk-brand-meta">
                {currentPage.tabLabel}
              </Text>
            </HStack>

            <SegmentedControl
              label="Ракурс обзора книги"
              size="sm"
              value={cameraPreset === 'custom' ? 'front' : cameraPreset}
              onChange={(val) => {
                if (
                  val === 'left' ||
                  val === 'front' ||
                  val === 'right' ||
                  val === 'low' ||
                  val === 'reading'
                ) {
                  applyCameraPreset(val);
                }
              }}
            >
              <SegmentedControlItem value="left" label="Слева" />
              <SegmentedControlItem value="front" label="Панорама" />
              <SegmentedControlItem value="right" label="Справа" />
              <SegmentedControlItem value="low" label="Сцена" />
              <SegmentedControlItem value="reading" label="Чтение" />
            </SegmentedControl>

            <HStack align="center" gap={2} className="desk-right-controls">
              <HStack align="center" gap={1.5} className="fold-slider-wrap">
                <Text type="label" size="xsm" weight="semibold" color="secondary" hasTabularNumbers className="fold-slider-label">
                  Раскрытие {Math.round(openAngle)}°
                </Text>
                <div className="fold-slider-track">
                  <Slider
                    label="Угол раскрытия книги"
                    isLabelHidden
                    valueDisplay="none"
                    min={56}
                    max={180}
                    step={2}
                    value={openAngle}
                    onChange={(val: number | [number, number]) => {
                      if (typeof val === 'number') setOpenAngle(val);
                    }}
                    width="100%"
                  />
                </div>
              </HStack>

              {isModifiedView ? (
                <Button
                  label="Сброс"
                  variant="ghost"
                  size="sm"
                  onClick={() => applyCameraPreset('front')}
                />
              ) : null}

              <IconButton
                label={sfxEnabled ? 'Выключить шуршание бумаги' : 'Включить шуршание бумаги'}
                icon={sfxEnabled ? <SoundOnIcon width={17} height={17} /> : <SoundOffIcon width={17} height={17} />}
                variant="secondary"
                size="sm"
                onClick={() => setSfxEnabled((prev) => !prev)}
              />

              <IconButton
                label="Распечатать сказку"
                icon={<PrintIcon width={17} height={17} />}
                variant="secondary"
                size="sm"
                onClick={() => window.print()}
              />
            </HStack>
          </HStack>
        </header>

        {/* Physical hinged 3D hardcover pop-up book */}
        <BookSpread
          page={currentPage}
          currentPageIdx={pageIdx}
          isPopped={isPopped}
          turnState={turnState}
          camTurn={camTurn}
          camPitch={camPitch}
          openAngle={openAngle}
          isOrbitDragging={isOrbitDragging}
          sfxEnabled={sfxEnabled}
          audio={audio}
          onOrbitDelta={handleOrbitDelta}
          onOrbitDragState={setIsOrbitDragging}
          onResetOrbit={() => applyCameraPreset('front')}
          onGoToPage={goToPage}
          onInspectScene={openInspector}
          onReplayPop={replayPop}
        />

        {/* Astryx page navigation & Russian voice narrator dock */}
        <AudioNavDock
          currentPageIdx={pageIdx}
          totalPages={STORY_PAGES.length}
          pageTitle={currentPage.tabLabel}
          audio={audio}
          onPrev={() => goToPage(pageIdx - 1)}
          onNext={() => goToPage(pageIdx + 1)}
        />
      </main>

      {/* Interactive 360-degree diorama turntable studio Dialog */}
      <Dialog
        isOpen={Boolean(inspectScene)}
        onOpenChange={(open) => {
          if (!open) setInspectScene(null);
        }}
        width={820}
        maxHeight="92dvh"
        padding={4}
      >
        <VStack gap={3}>
          <DialogHeader
            title={inspectScene?.caption ?? 'Осмотр бумажной панорамы'}
            subtitle="Поворачивайте сцену на 360°, чтобы рассмотреть слои, бумажные подпорки и обратную сторону картона"
            onOpenChange={(open) => {
              if (!open) setInspectScene(null);
            }}
          />
          {inspectScene ? (
            <VStack gap={3}>
              <div
                className="inspect-turntable-viewport"
                onPointerDown={(e) => {
                  const target = e.target as HTMLElement | null;
                  if (target && target.closest('button, input, [role="slider"], .paper-pulltab')) return;
                  inspectDragRef.current = { id: e.pointerId, lastX: e.clientX, lastY: e.clientY };
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // ignore
                  }
                }}
                onPointerMove={(e) => {
                  const st = inspectDragRef.current;
                  if (!st || st.id !== e.pointerId) return;
                  const dx = e.clientX - st.lastX;
                  const dy = e.clientY - st.lastY;
                  st.lastX = e.clientX;
                  st.lastY = e.clientY;
                  setInspectTurn((p) => Math.max(-165, Math.min(165, p + dx * 0.55)));
                  setInspectPitch((p) => Math.max(14, Math.min(68, p - dy * 0.32)));
                }}
                onPointerUp={(e) => {
                  if (inspectDragRef.current?.id === e.pointerId) {
                    inspectDragRef.current = null;
                  }
                }}
                onPointerCancel={() => {
                  inspectDragRef.current = null;
                }}
              >
                <div
                  className="inspect-turntable-rig"
                  style={{
                    transform: `rotateX(${inspectPitch}deg) rotateZ(${inspectTurn}deg)`,
                  }}
                >
                  <div className="inspect-paper-plinth" aria-hidden="true" />
                  <PopUpDiorama
                    sceneKey={inspectScene.key}
                    caption={inspectScene.caption}
                    isPopped
                    openAngle={172}
                    camPitch={inspectPitch}
                    activeSpeaker={audio.activeSpeaker}
                    isAudioPlaying={audio.status === 'playing'}
                    sfxEnabled={sfxEnabled}
                    showPullTab={false}
                    externalMechValue={inspectScene.mechValue}
                    onMechChange={(val) =>
                      setInspectScene((prev) => (prev ? { ...prev, mechValue: val } : null))
                    }
                  />
                </div>
              </div>

              <HStack align="center" justify="between" gap={3} wrap="wrap" className="inspect-controls-bar">
                <HStack align="center" gap={2} className="inspect-slider-group">
                  <Text type="label" size="xsm" weight="semibold" color="secondary" hasTabularNumbers>
                    Поворот: {Math.round(inspectTurn)}°
                  </Text>
                  <div className="inspect-slider-track">
                    <Slider
                      label="Поворот панорамы вокруг оси"
                      isLabelHidden
                      valueDisplay="none"
                      min={-165}
                      max={165}
                      step={3}
                      value={inspectTurn}
                      onChange={(val: number | [number, number]) => {
                        if (typeof val === 'number') setInspectTurn(val);
                      }}
                      width="100%"
                    />
                  </div>
                </HStack>

                <HStack align="center" gap={2} wrap="wrap">
                  <Button
                    label="Спереди"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setInspectTurn(0);
                      setInspectPitch(48);
                    }}
                  />
                  <Button
                    label="Сбоку (подпорки)"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setInspectTurn(-62);
                      setInspectPitch(52);
                    }}
                  />
                  <Button
                    label="Обратная сторона"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setInspectTurn(145);
                      setInspectPitch(50);
                    }}
                  />
                </HStack>
              </HStack>
            </VStack>
          ) : null}
        </VStack>
      </Dialog>

      {/* Print-only A4 layout */}
      <section className="print-book" aria-hidden="true">
        {STORY_PAGES.map((p) => (
          <article key={p.id} className="print-sheet">
            <h2 className="print-sheet-title">
              {p.id}. {p.title ?? p.heading ?? p.tabLabel}
            </h2>
            {p.subtitle ? <p className="print-subtitle">{p.subtitle}</p> : null}
            {p.introSentences ? (
              <p>{p.introSentences.map((s) => s.text).join(' ')}</p>
            ) : null}
            {(p.blocks ?? []).map((b, i) => (
              <div key={i} className="print-block">
                {b.speakerName ? <strong>{b.speakerName}: </strong> : null}
                {b.sentences ? <span>{b.sentences.map((s) => s.text).join(' ')}</span> : null}
                {b.songLines ? (
                  <p className="print-song">
                    {b.songLines.map((l) => l.text).join('\n')}
                  </p>
                ) : null}
              </div>
            ))}
            {p.wolf ? (
              <p className="print-song">{p.wolf.songLines.map((l) => l.text).join('\n')}</p>
            ) : null}
            {p.bear ? (
              <p className="print-song">{p.bear.songLines.map((l) => l.text).join('\n')}</p>
            ) : null}
            {p.questions ? (
              <ol>
                {p.questions.map((q) => (
                  <li key={q.cueId}>{q.text}</li>
                ))}
              </ol>
            ) : null}
            {p.proverb ? <p className="print-proverb">{p.proverb.text}</p> : null}
          </article>
        ))}
      </section>
    </>
  );
}
