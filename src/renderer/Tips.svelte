<script lang="ts">
    // A slideshow of tips, shown while the setup is running.
    import PrevIcon from '@phosphor-icons/core/bold/caret-left-bold.svg?component';
    import NextIcon from '@phosphor-icons/core/bold/caret-right-bold.svg?component';
    import PauseIcon from '@phosphor-icons/core/fill/pause-fill.svg?component';
    import PlayIcon from '@phosphor-icons/core/fill/play-fill.svg?component';
    import liveBack from './tips/live-back.webp';
    import liveFront from './tips/live-front.webp';
    import why from './tips/why.webp';
    import wsl from './tips/wsl.webp';
    import ddev from './tips/ddev.webp';
    import slow from './tips/slow.webp';
    import canvas from './tips/canvas.webp';
    import recipes from './tips/recipes.webp';
    import ai from './tips/ai.webp';
    import check from './tips/check.webp';
    import login from './tips/login.webp';
    import update from './tips/update.webp';
    import eca from './tips/eca.webp';
    import mcp from './tips/mcp.webp';

    // Tips with a painted scene. With a second layer, both drift against each other.
    const scenes: Record<string, { back: string; front?: string }> = {
        live: { back: liveBack, front: liveFront },
        why: { back: why },
        wsl: { back: wsl },
        ddev: { back: ddev },
        slow: { back: slow },
        canvas: { back: canvas },
        recipes: { back: recipes },
        ai: { back: ai },
        check: { back: check },
        login: { back: login },
        update: { back: update },
        eca: { back: eca },
        mcp: { back: mcp },
    };

    export let tips: { key: string; title: string; text: string }[];
    export let labels: { region: string; previous: string; next: string; pause: string; play: string };

    // Long enough to read the longest tip without hurry.
    const SECONDS = 12;

    let index: number = 0;
    let paused: boolean = false;
    let timer: number | undefined;

    // The slideshow always runs. Only the pause button stops it, and leafing through
    // the tips starts the time for the new one.
    $: running = !paused;
    $: schedule(running, index);

    function schedule (on: boolean, _index: number): void
    {
        clearTimeout(timer);
        if (on) {
            timer = window.setTimeout(() => show(index + 1), SECONDS * 1000);
        }
    }

    function show (next: number): void
    {
        index = (next + tips.length) % tips.length;
    }

    // Slides leave to the left and arrive from the right; going back, the other way round.
    function side (i: number, current: number): 'before' | 'active' | 'after'
    {
        const ahead = (i - current + tips.length) % tips.length;
        return ahead === 0 ? 'active' : ahead === tips.length - 1 ? 'before' : 'after';
    }

    import { onDestroy } from 'svelte';
    onDestroy(() => clearTimeout(timer));
</script>

<section class="tips" aria-label={labels.region}>
  <div class="slides" aria-live={running ? 'off' : 'polite'}>
    {#each tips as tip, i (tip.key)}
      <div class="slide {side(i, index)}" class:painted={scenes[tip.key]}>
        {#if scenes[tip.key]}
          <div class="scene {tip.key}" class:flat={!scenes[tip.key].front} aria-hidden="true">
            <img class="back" src={scenes[tip.key].back} alt="" />
            {#if scenes[tip.key].front}
              <img class="front" src={scenes[tip.key].front} alt="" />
            {/if}
          </div>
        {/if}
        <h3>{tip.title}</h3>
        <p>{tip.text}</p>
      </div>
    {/each}
  </div>
  <div class="controls">
    <button type="button" aria-label={labels.previous} onclick={() => show(index - 1)}>
      <PrevIcon width="14" height="14" aria-hidden="true" />
    </button>
    <!-- The mark of the current tip fills up until the next one comes. -->
    <span class="dots" class:running aria-hidden="true" style="--seconds: {SECONDS}s">
      {#each tips as tip, i (tip.key)}
        <span class="dot" class:on={i === index}></span>
      {/each}
    </span>
    <button type="button" aria-label={labels.next} onclick={() => show(index + 1)}>
      <NextIcon width="14" height="14" aria-hidden="true" />
    </button>
    <button class="pause" type="button" aria-label={paused ? labels.play : labels.pause} onclick={() => paused = !paused}>
      {#if paused}
        <PlayIcon width="12" height="12" aria-hidden="true" />
      {:else}
        <PauseIcon width="12" height="12" aria-hidden="true" />
      {/if}
    </button>
  </div>
</section>

<style>
  .tips {
    --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
    display: flex;
    flex-direction: column;
    padding: .75rem 1rem .5rem;
    position: relative;
    border: 1px solid var(--line);
    border-radius: 1rem;
    background: linear-gradient(180deg, var(--surface), transparent 140%);
    box-shadow: inset 0 1px 0 var(--line), 0 1.25rem 2.5rem rgba(0, 0, 0, .18);
    backdrop-filter: blur(12px);
    overflow: hidden;
  }

  /* Two lit corners, like the frame of an instrument. */
  .tips::before,
  .tips::after {
    content: '';
    position: absolute;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    border: 0 solid var(--accent);
    filter: drop-shadow(0 0 5px var(--glow));
    pointer-events: none;
  }

  .tips::before {
    inset-block-start: -1px;
    inset-inline-start: -1px;
    border-block-start-width: 2px;
    border-inline-start-width: 2px;
    border-start-start-radius: 1rem;
  }

  .tips::after {
    inset-block-end: -1px;
    inset-inline-end: -1px;
    border-block-end-width: 2px;
    border-inline-end-width: 2px;
    border-end-end-radius: 1rem;
  }

  /* All slides share one cell, so the card is as tall as the longest tip and never jumps. */
  .slides {
    display: grid;
    flex: 1;
  }

  .slide {
    grid-area: 1 / 1;
    opacity: 0;
    visibility: hidden;
    transform: translateX(1rem);
    /* Leaving is quicker than arriving. */
    transition: opacity 200ms var(--ease-out), transform 200ms var(--ease-out), visibility 200ms;

    &.before {
      transform: translateX(-1rem);
    }

    &.active {
      opacity: 1;
      visibility: visible;
      transform: none;
      transition: opacity 300ms var(--ease-out), transform 300ms var(--ease-out), visibility 300ms;
    }
  }

  /* A painted scene fills the slide; the text stands on its quiet left side. */
  .painted {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-block-size: 11rem;
    padding: .75rem 1rem;
    text-align: start;
    border-radius: .625rem;
    overflow: hidden;
    background: #061534;
    color: #fff;

    h3,
    p {
      max-inline-size: 55%;
    }
  }

  /* As high as the slide and a bit more, anchored to the bottom right corner. */
  .scene {
    position: absolute;
    z-index: -1;
    inset-block-end: -8%;
    inset-inline-end: 0;
    block-size: 125%;
    aspect-ratio: 16 / 9;
    mask-image: linear-gradient(to right, transparent, #000 40%);

    img {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      scale: 1.06;
    }
  }

  /* A single picture is approached slowly instead. */
  .active .flat .back {
    animation: approach 18s ease-in-out infinite alternate;
  }

  @keyframes approach {
    from { scale: 1.02; translate: .8% 0; }
    to { scale: 1.12; translate: -.8% 0; }
  }

  /* These motifs are wide, so they move out of the way of the text. */
  .scene.ddev,
  .scene.check {
    inset-inline-end: -15%;
  }

  /* The same, but only a little. */
  .scene.canvas,
  .scene.ai {
    inset-inline-end: -8%;
  }

  /* These are tall and would be cut off at full size. */
  .scene.slow,
  .scene.eca,
  .scene.update {
    inset-block-end: -4%;
    block-size: 112%;
  }

  .active .back {
    animation: drift-back 9s ease-in-out infinite alternate;
  }

  .active .front {
    animation: drift-front 9s ease-in-out infinite alternate;
  }

  @keyframes drift-back {
    from { translate: .8% 0; }
    to { translate: -.8% 0; }
  }

  @keyframes drift-front {
    from { translate: -1.2% .4%; }
    to { translate: 1.2% -.4%; }
  }

  h3 {
    font-family: var(--display);
    letter-spacing: .02em;
    margin: .375rem 0 .25rem;
    font-size: 1.0625rem;
    line-height: 1.3;
    text-wrap: balance;
  }

  p {
    margin: 0;
    font-size: .875rem;
    line-height: 1.45;
    text-wrap: pretty;
  }

  .controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: .5rem;
    margin-block-start: .5rem;
  }

  button {
    display: grid;
    place-items: center;
    inline-size: 1.75rem;
    block-size: 1.75rem;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--surface);
    color: inherit;
    cursor: pointer;
    transition: transform 160ms var(--ease-out), background-color 160ms ease;

    &:active {
      transform: scale(.97);
    }

    &:focus-visible {
      outline: 3px solid var(--accent);
      outline-offset: 2px;
    }
  }

  @media (hover: hover) and (pointer: fine) {
    button:hover {
      background: var(--surface-hover);
    }
  }

  .pause {
    margin-inline-start: .5rem;
  }

  .dots {
    display: flex;
    gap: .375rem;
  }

  .dot {
    inline-size: .5rem;
    block-size: .5rem;
    border-radius: 50%;
    background: var(--surface-hover);

    &.on {
      inline-size: 1.75rem;
      border-radius: 1rem;
      overflow: hidden;
    }

    &.on::after {
      content: '';
      display: block;
      block-size: 100%;
      background: var(--accent);
      box-shadow: 0 0 8px var(--glow);
      transform-origin: left;
    }
  }

  .running .dot.on::after {
    animation: fill var(--seconds) linear;
  }

  @keyframes fill {
    from {
      transform: scaleX(0);
    }
  }

  /* Only fade, without movement. */
  @media (prefers-reduced-motion: reduce) {
    .slide,
    .slide.before,
    .slide.active {
      transform: none;
    }

    .running .dot.on::after,
    .active .back,
    .active .flat .back,
    .active .front {
      animation: none;
    }
  }
</style>
