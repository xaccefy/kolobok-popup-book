import React, { useEffect, useState } from 'react';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Slider } from '@astryxdesign/core/Slider';
import { Text } from '@astryxdesign/core/Text';
import { HStack } from '@astryxdesign/core/HStack';
import type { SceneKey } from '../data/storyData';
import { POPUP_SCENES } from './PopUpScenes';
import { playPaperSlideSound, playPopSpringSound } from '../utils/paperSound';

interface PopUpDioramaProps {
  sceneKey: SceneKey;
  caption: string;
  isPopped: boolean;
  /** Book opening angle in degrees (50 = partly closed V, 180 = flat open) */
  openAngle: number;
  /** Current camera pitch in degrees (8 = flat reading, 44..62 = 3D tabletop/low diorama) */
  camPitch: number;
  /** Active speaking character key from audio playback, or null */
  activeSpeaker: string | null;
  isAudioPlaying: boolean;
  compact?: boolean;
  sfxEnabled: boolean;
  showPullTab?: boolean;
  onInspect?: (sceneKey: SceneKey, caption: string, mechValue: number) => void;
  externalMechValue?: number;
  onMechChange?: (val: number) => void;
}

function ZoomIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="9" cy="9" r="5.5" />
      <line x1="13.2" y1="13.2" x2="17" y2="17" />
      <line x1="9" y1="6.5" x2="9" y2="11.5" />
      <line x1="6.5" y1="9" x2="11.5" y2="9" />
    </svg>
  );
}

export function PopUpDiorama({
  sceneKey,
  caption,
  isPopped,
  openAngle,
  camPitch,
  activeSpeaker,
  isAudioPlaying,
  compact = false,
  sfxEnabled,
  showPullTab = true,
  onInspect,
  externalMechValue,
  onMechChange,
}: PopUpDioramaProps) {
  const scene = POPUP_SCENES[sceneKey];
  const [bouncingId, setBouncingId] = useState<string | null>(null);
  const [internalMech, setInternalMech] = useState<number>(scene?.pullTab?.defaultValue ?? 50);

  useEffect(() => {
    setInternalMech(scene?.pullTab?.defaultValue ?? 50);
  }, [sceneKey, scene?.pullTab?.defaultValue]);

  if (!scene) return null;

  const mechValue = externalMechValue !== undefined ? externalMechValue : internalMech;
  const setMechValue = (next: number) => {
    if (onMechChange) {
      onMechChange(next);
    } else {
      setInternalMech(next);
    }
    if (sfxEnabled) playPaperSlideSound();
  };

  // True physical V-fold book kinematics:
  // As the book closes toward 56 deg, paper cutouts fold smoothly down flat into the pages.
  const openRatio = Math.max(0.06, Math.min(1, (openAngle - 48) / 114));
  const popFactor = isPopped ? openRatio : 0;

  // Reading angle relaxation: when looking almost straight down (pitch < 20 deg),
  // gently recline the planes to ~20 deg so artwork stays tall and legible;
  // in any 3D tabletop / side / low angle (pitch >= 34 deg), stand cleanly at 68..74 deg.
  const erectness = Math.max(0, Math.min(1, (camPitch - 10) / 22));

  const handlePieceTap = (pieceId: string) => {
    setBouncingId(null);
    requestAnimationFrame(() => {
      setBouncingId(pieceId);
      if (sfxEnabled) playPopSpringSound();
    });
    window.setTimeout(() => {
      setBouncingId((curr) => (curr === pieceId ? null : curr));
    }, 620);
  };

  return (
    <div className="diorama-assembly">
      <figure
        className={`popup-stage${compact ? ' popup-stage--compact' : ''}${isPopped ? ' is-popped' : ' is-folded'}`}
        aria-label={scene.ariaLabel}
      >
        {/* Flat watercolor painted ground sheet seamlessly feathered into the parchment page */}
        <div className="popup-ground" aria-hidden="true">
          {scene.renderGround(mechValue)}
          <span className="popup-corner-rule popup-corner-rule--tl" />
          <span className="popup-corner-rule popup-corner-rule--tr" />
          <span className="popup-corner-rule popup-corner-rule--bl" />
          <span className="popup-corner-rule popup-corner-rule--br" />
        </div>

        {/* Cast paper shadows lying on the flat book page beneath every standing layer */}
        <div className="popup-shadows" aria-hidden="true">
          {scene.layers.map((layer) => {
            const motion = layer.getMotion ? layer.getMotion(mechValue) : {};
            const shadowDepthPx = Math.round(14 + popFactor * 26);
            return (
              <div
                key={`${layer.id}-shadow`}
                className={`popup-floor-shadow popup-floor-shadow--${layer.depth}`}
                style={{
                  bottom: `${layer.bottomPct}%`,
                  left: `${layer.leftPct + 6}%`,
                  width: `${Math.max(12, layer.widthPct - 12)}%`,
                  height: `${shadowDepthPx}px`,
                  opacity: popFactor * (layer.depth === 'front' ? 0.28 : 0.42),
                  transform: `translateX(${motion.translateXPct ?? 0}%) translateZ(0.4px)`,
                }}
              />
            );
          })}
        </div>

        {/* Independent double-sided 3D cardstock planes with physical V-fold support struts */}
        <div className="popup-planes">
          {scene.layers.map((layer) => {
            const motion = layer.getMotion ? layer.getMotion(mechValue) : {};
            const baseStand = 20 + erectness * (layer.standAngleDeg - 20);
            const targetStand = Math.max(0, baseStand + (motion.extraStandDeg ?? 0)) * popFactor;
            const isBouncing = bouncingId === layer.id;
            const isSpeaking =
              isAudioPlaying && Boolean(layer.speakerKey) && activeSpeaker === layer.speakerKey;

            const planeStyle = {
              bottom: `${layer.bottomPct}%`,
              left: `${layer.leftPct}%`,
              width: `${layer.widthPct}%`,
              height: `${layer.heightPct}%`,
              '--stand-angle': `${-Math.round(targetStand * 10) / 10}deg`,
              '--pop-delay': `${layer.delayMs}ms`,
              '--mech-x': `${motion.translateXPct ?? 0}%`,
              '--mech-y': `${motion.translateYPct ?? 0}%`,
              '--mech-rot': `${motion.rotateZDeg ?? 0}deg`,
              '--mech-scale': `${motion.scale ?? 1}`,
            } as React.CSSProperties;

            const artNode = layer.renderArt(mechValue);
            const strutKind = layer.strut ?? 'single';

            const innerPaperAssembly = (
              <>
                {/* Glued bottom fold crease tab on the page */}
                <span className="popup-fold-seam" aria-hidden="true" />

                {/* Real 3D folded cream cardstock V-struts extending backward behind the cutout,
                    dramatically revealed when inspecting the book from the Left or Right side */}
                {strutKind !== 'none' ? (
                  <span className={`popup-struts popup-struts--${strutKind}`} aria-hidden="true">
                    <span className="popup-strut popup-strut--left" />
                    {strutKind === 'wide' ? <span className="popup-strut popup-strut--right" /> : null}
                  </span>
                ) : null}

                {/* Front illustrated museum-grade cardstock face */}
                <span className="popup-face popup-face--front">
                  <span className="popup-piece-art">{artNode}</span>
                </span>

                {/* Reverse unprinted fibrous cream cardstock face so side/back views stay physical */}
                <span className="popup-face popup-face--back" aria-hidden="true">
                  <span className="popup-piece-art popup-piece-art--back">{artNode}</span>
                </span>
              </>
            );

            if (layer.interactive) {
              return (
                <button
                  key={layer.id}
                  type="button"
                  className={`popup-plane popup-plane--${layer.depth} popup-plane--interactive${isBouncing ? ' is-bouncing' : ''}${isSpeaking ? ' is-speaking-piece' : ''}`}
                  style={planeStyle}
                  aria-label={`${layer.label}. Нажмите, чтобы качнуть фигурку`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePieceTap(layer.id);
                  }}
                >
                  {innerPaperAssembly}
                </button>
              );
            }

            return (
              <div
                key={layer.id}
                className={`popup-plane popup-plane--${layer.depth}${isSpeaking ? ' is-speaking-piece' : ''}`}
                style={planeStyle}
                aria-hidden="true"
              >
                {innerPaperAssembly}
              </div>
            );
          })}
        </div>

        {/* Enlarge & inspect 360 diorama button sitting cleanly in bottom-right corner */}
        {onInspect ? (
          <div className="popup-inspect-btn">
            <IconButton
              label={`Осмотреть панораму с разных сторон: ${caption}`}
              icon={<ZoomIcon width={16} height={16} />}
              size="sm"
              variant="secondary"
              elevation="low"
              onClick={(e) => {
                e.stopPropagation();
                onInspect(sceneKey, caption, mechValue);
              }}
            />
          </div>
        ) : null}

        <figcaption className="sr-only">{caption}</figcaption>
      </figure>

      {/* Tactile interactive paper pull-tab strip (Тяни-толкай) glued into the spread */}
      {showPullTab && scene.pullTab ? (
        <div
          className="paper-pulltab"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <HStack align="center" justify="between" gap={2} className="paper-pulltab-head">
            <span className="paper-pulltab-rivet" aria-hidden="true" />
            <Text type="label" size="xsm" weight="bold" color="accent" className="paper-pulltab-label">
              {scene.pullTab.label}
            </Text>
            <Text type="supporting" size="xsm" color="secondary" className="paper-pulltab-ends">
              {mechValue < 50 ? scene.pullTab.minLabel : scene.pullTab.maxLabel}
            </Text>
          </HStack>
          <Slider
            label={scene.pullTab.label}
            isLabelHidden
            valueDisplay="none"
            min={0}
            max={100}
            step={1}
            value={mechValue}
            onChange={(val: number | [number, number]) => {
              if (typeof val === 'number') setMechValue(val);
            }}
            width="100%"
          />
        </div>
      ) : null}
    </div>
  );
}
