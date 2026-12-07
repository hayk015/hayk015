import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Play, Plus } from 'lucide-react';
import { ANIMATION_PRESETS } from '../data/presets';
import type { AnimationId, AnimationPreset } from '../types/studio';

interface AnimationPickerProps {
  selectedAnimations: AnimationId[];
  onToggleAnimation: (id: AnimationId) => void;
  onMoveAnimation: (id: AnimationId, direction: 'up' | 'down') => void;
  onApplyPresetReel: (ids: AnimationId[]) => void;
  onPreviewScene: (id: AnimationId) => void;
}

const REEL_BUNDLES: Array<{ label: string; ids: AnimationId[] }> = [
  {
    label: 'Full Developer Reel',
    ids: ['bios-boot', 'matrix-rain', 'neofetch-card', 'ascii-donut', 'pipes-flow'],
  },
  {
    label: 'Retro Hacker Intro',
    ids: ['bios-boot', 'matrix-rain', 'cipher-scramble', 'pipes-flow'],
  },
  {
    label: 'Clean Neofetch Focus',
    ids: ['neofetch-card', 'cava-bars', 'pipes-flow'],
  },
  {
    label: 'All 7 Net Animations',
    ids: [
      'bios-boot',
      'matrix-rain',
      'cipher-scramble',
      'neofetch-card',
      'ascii-donut',
      'cava-bars',
      'pipes-flow',
    ],
  },
];

const CATEGORIES: Array<'All' | AnimationPreset['category']> = [
  'All',
  'Intro',
  'Showcase',
  'Visual',
  'Transition',
];

export function AnimationPicker({
  selectedAnimations,
  onToggleAnimation,
  onMoveAnimation,
  onApplyPresetReel,
  onPreviewScene,
}: AnimationPickerProps) {
  const [categoryFilter, setCategoryFilter] =
    useState<'All' | AnimationPreset['category']>('All');

  const filtered = ANIMATION_PRESETS.filter(
    (p) => categoryFilter === 'All' || p.category === categoryFilter
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-[#101828]">
            Curated Net Terminal Animations
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[#475467]">
            Combine open-source terminal animation patterns inspired by cmatrix,
            donut.c, no-more-secrets, neofetch, cava, and pipes.sh. Every active
            scene plays live and exports into your custom Python script.
          </p>
        </div>

        {/* Category Segmented Filter */}
        <div className="flex items-center gap-1 rounded-lg bg-[#EAECF0] p-1 self-start md:self-auto">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`h-9 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#101828] shadow-xs'
                    : 'text-[#475467] hover:text-[#101828]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Curated Reels */}
      <div className="flex flex-wrap items-center gap-2 border-y border-[#E4E7EC] py-3.5">
        <span className="mr-2 text-xs font-medium text-[#475467]">
          Quick Reels:
        </span>
        {REEL_BUNDLES.map((bundle) => (
          <button
            key={bundle.label}
            type="button"
            onClick={() => onApplyPresetReel(bundle.ids)}
            className="h-9 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-xs font-medium text-[#344054] transition-colors hover:border-[#98A2B3] hover:bg-[#F9FAFB] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {bundle.label}
          </button>
        ))}
      </div>

      {/* Animation Catalog Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((preset) => {
          const orderIndex = selectedAnimations.indexOf(preset.id);
          const isSelected = orderIndex !== -1;

          return (
            <article
              key={preset.id}
              className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-colors ${
                isSelected ? 'border-[#2563EB]' : 'border-[#E4E7EC]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#101828]">
                      {preset.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#475467]">
                      <span>{preset.category}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{preset.sourceInspiration}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">
                        {preset.durationSec.toFixed(1)}s
                      </span>
                    </p>
                  </div>

                  {isSelected && (
                    <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums whitespace-nowrap">
                      Scene 0{orderIndex + 1}
                    </span>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-[#475467]">
                  {preset.description}
                </p>

                <p className="font-mono text-xs text-[#667085]">
                  Python: {preset.gifosTechnique}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#F2F4F7] pt-4">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleAnimation(preset.id)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE]'
                        : 'bg-[#101828] text-white hover:bg-[#1D2939]'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Included</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Scene</span>
                      </>
                    )}
                  </button>

                  {isSelected && (
                    <>
                      <button
                        type="button"
                        onClick={() => onMoveAnimation(preset.id, 'up')}
                        disabled={orderIndex === 0}
                        aria-label={`Move ${preset.name} earlier`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E7EC] text-[#475467] hover:bg-[#F9FAFB] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveAnimation(preset.id, 'down')}
                        disabled={orderIndex === selectedAnimations.length - 1}
                        aria-label={`Move ${preset.name} later`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E7EC] text-[#475467] hover:bg-[#F9FAFB] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onPreviewScene(preset.id)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#475467] transition-colors hover:bg-[#F2F4F7] hover:text-[#101828] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
