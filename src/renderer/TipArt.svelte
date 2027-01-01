<script lang="ts">
    // The drawings for the tips. They are our own and use the colours of the theme.
    export let name: string;
    // The drawing draws itself when its tip comes up.
    export let active: boolean = false;
</script>

<svg viewBox="0 0 240 104" aria-hidden="true" class:drawing={active}>
  {#if name === 'live'}
    <!-- From the laptop to a server with a penguin's colours. -->
    <rect pathLength="1" class="line" x="16" y="24" width="72" height="48" rx="6"/>
    <path pathLength="1" class="line" d="M6 82h92"/>
    <path pathLength="1" class="soft" d="M30 40h44M30 52h30"/>
    <path class="accent dash" d="M104 52h38"/>
    <path pathLength="1" class="accent" d="M136 44l10 8-10 8"/>
    <rect pathLength="1" class="line" x="162" y="16" width="62" height="22" rx="5"/>
    <rect pathLength="1" class="line" x="162" y="42" width="62" height="22" rx="5"/>
    <rect pathLength="1" class="line" x="162" y="68" width="62" height="22" rx="5"/>
    <circle class="amber" cx="174" cy="27" r="4"/>
    <circle class="amber" cx="174" cy="53" r="4"/>
    <circle class="amber" cx="174" cy="79" r="4"/>
    <path pathLength="1" class="soft" d="M188 27h24M188 53h24M188 79h24"/>
  {:else if name === 'why'}
    <!-- A test list with one box which nobody can tick. -->
    <rect pathLength="1" class="line" x="56" y="8" width="128" height="90" rx="8"/>
    <path pathLength="1" class="accent" d="M72 30l6 6 11-13"/>
    <path pathLength="1" class="soft" d="M102 30h62"/>
    <path pathLength="1" class="accent" d="M72 54l6 6 11-13"/>
    <path pathLength="1" class="soft" d="M102 54h48"/>
    <rect class="amber-line" x="72" y="70" width="17" height="17" rx="3"/>
    <text class="amber-text" x="80.5" y="84">?</text>
    <path pathLength="1" class="soft" d="M102 79h56"/>
  {:else if name === 'wsl'}
    <!-- A window with a Linux penguin inside. -->
    <rect pathLength="1" class="line" x="52" y="6" width="136" height="92" rx="8"/>
    <path pathLength="1" class="line" d="M52 26h136"/>
    <circle class="fill" cx="66" cy="16" r="3"/>
    <circle class="fill" cx="77" cy="16" r="3"/>
    <circle class="fill" cx="88" cy="16" r="3"/>
    <ellipse class="amber" cx="110" cy="89" rx="10" ry="4"/>
    <ellipse class="amber" cx="130" cy="89" rx="10" ry="4"/>
    <path class="penguin" d="M120 32c-12 0-15 10-15 19 0 6-9 15-9 25 0 5 4 5 8-1 1 10 7 16 16 16s15-6 16-16c4 6 8 6 8 1 0-10-9-19-9-25 0-9-3-19-15-19z"/>
    <ellipse class="belly" cx="120" cy="72" rx="11" ry="16"/>
    <circle class="belly" cx="115" cy="45" r="4"/>
    <circle class="belly" cx="125" cy="45" r="4"/>
    <circle class="pupil" cx="116" cy="46" r="2"/>
    <circle class="pupil" cx="124" cy="46" r="2"/>
    <path class="amber" d="M113 53c3-4 11-4 14 0-3 6-11 6-14 0z"/>
  {:else if name === 'ddev'}
    <!-- Web server, PHP and database in one box. -->
    <rect class="accent dash" x="14" y="10" width="212" height="84" rx="12"/>
    <rect pathLength="1" class="line" x="28" y="26" width="52" height="52" rx="8"/>
    <circle pathLength="1" class="soft" cx="54" cy="52" r="15"/>
    <path pathLength="1" class="soft" d="M39 52h30M54 37c-9 9-9 21 0 30M54 37c9 9 9 21 0 30"/>
    <rect pathLength="1" class="line" x="94" y="26" width="52" height="52" rx="8"/>
    <text class="code" x="120" y="57">PHP</text>
    <rect pathLength="1" class="line" x="160" y="26" width="52" height="52" rx="8"/>
    <ellipse pathLength="1" class="soft" cx="186" cy="39" rx="14" ry="5"/>
    <path pathLength="1" class="soft" d="M172 39v26c0 7 28 7 28 0V39M172 52c0 7 28 7 28 0"/>
  {:else if name === 'slow'}
    <!-- Many files and a stopwatch. -->
    <path pathLength="1" class="soft" d="M40 30V14h34l10 10v52H70"/>
    <path pathLength="1" class="soft" d="M54 40V24h34l10 10v52H84"/>
    <path pathLength="1" class="line" d="M68 34h34l10 10v52H68z"/>
    <path pathLength="1" class="line" d="M102 34v10h10"/>
    <path pathLength="1" class="soft" d="M78 58h24M78 70h24M78 82h14"/>
    <circle pathLength="1" class="line" cx="170" cy="58" r="32"/>
    <path pathLength="1" class="line" d="M162 14h16M170 14v12M194 30l6-6"/>
    <path pathLength="1" class="accent" d="M170 58V40M170 58l14 9"/>
  {:else if name === 'login'}
    <!-- One click on the button, no password field. -->
    <rect pathLength="1" class="line" x="42" y="28" width="136" height="44" rx="22"/>
    <path pathLength="1" class="accent" d="M70 50h30M92 42l9 8-9 8"/>
    <path pathLength="1" class="soft" d="M118 50h36"/>
    <path class="pointer" d="M160 58l28 12-13 3-6 13z"/>
    <path class="amber-line" d="M160 44V32M172 49l9-8M148 52h-1"/>
  {:else if name === 'update'}
    <!-- A package which is brought up to date. -->
    <path pathLength="1" class="line" d="M120 24l28 14v30l-28 14-28-14V38z"/>
    <path pathLength="1" class="soft" d="M92 38l28 14 28-14M120 52v30"/>
    <path pathLength="1" class="accent" d="M72 62a50 50 0 0 1 32-52M98 4l8 6-7 8"/>
    <path pathLength="1" class="accent" d="M168 42a50 50 0 0 1-32 52M142 100l-8-6 7-8"/>
  {/if}
</svg>

<style>
  svg {
    display: block;
    margin-inline: auto;
    inline-size: 100%;
    max-inline-size: 15rem;
    fill: none;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .line {
    stroke: currentColor;
  }

  .soft {
    stroke: currentColor;
    opacity: .5;
  }

  .accent {
    stroke: var(--accent);
    filter: drop-shadow(0 0 4px var(--glow));
  }

  .dash {
    stroke-dasharray: 4 7;
  }

  .fill {
    fill: currentColor;
  }

  .amber {
    fill: #ffb000;
  }

  .amber-line {
    stroke: #ffb000;
  }

  .amber-text,
  .code {
    text-anchor: middle;
    font-family: system-ui, "Segoe UI", sans-serif;
    font-weight: 700;
  }

  .amber-text {
    fill: #ffb000;
    font-size: 15px;
  }

  .code {
    fill: currentColor;
    font-size: 17px;
  }

  .penguin {
    fill: #14181f;
    stroke: #ffffff;
    stroke-width: 2;
  }

  .belly {
    fill: #ffffff;
  }

  .pupil {
    fill: #14181f;
  }

  .pointer {
    fill: var(--background-base);
    stroke: currentColor;
  }

  .drawing :is(.line, .soft, .accent:not(.dash)) {
    stroke-dasharray: 1;
    animation: draw 900ms cubic-bezier(0.77, 0, 0.175, 1) backwards;
  }

  @keyframes draw {
    from {
      stroke-dashoffset: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .drawing :is(.line, .soft, .accent:not(.dash)) {
      animation: none;
    }
  }
</style>
