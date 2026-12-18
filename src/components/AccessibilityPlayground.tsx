"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownUp,
  CheckCircle2,
  Contrast,
  Info,
  RotateCcw,
  Type,
} from "lucide-react";

const INITIAL_FOREGROUND = "#1E293B";
const INITIAL_BACKGROUND = "#FFFFFF";
const SAMPLE_COPY = {
  paragraph:
    "Good accessibility makes everyday experiences easier to use. Clear text, thoughtful spacing, and visible feedback help more people complete tasks with confidence.",
  heading: "Clear design includes everyone.",
  instructions: "Choose a date, review your details, then continue when you are ready.",
};

function luminance(hex: string) {
  const channels = hex.slice(1).match(/.{2}/g);
  if (!channels || channels.length !== 3) return 0;
  const [red, green, blue] = channels.map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(foreground: string, background: string) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function normalizeHex(value: string) {
  const match = value.trim().match(/^#?([0-9a-f]{6})$/i);
  return match ? `#${match[1].toUpperCase()}` : null;
}

function CheckResult({
  label,
  passes,
  threshold,
}: {
  label: string;
  passes: boolean;
  threshold: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-slate-100 py-3 first:border-t-0">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
          passes ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"
        }`}
      >
        {passes ? <CheckCircle2 size={14} aria-hidden="true" /> : <AlertCircle size={14} aria-hidden="true" />}
        {passes ? "Pass" : "Fail"} · {threshold}:1
      </span>
    </div>
  );
}

function ToolTip({ label }: { label: string }) {
  return (
    <span className="group relative inline-flex align-middle">
      <Info
        size={14}
        aria-label={label}
        tabIndex={0}
        className="cursor-help text-slate-400"
      />
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-52 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-left text-xs font-normal leading-5 text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {label}
      </span>
    </span>
  );
}

export default function AccessibilityPlayground() {
  const [foreground, setForeground] = useState(INITIAL_FOREGROUND);
  const [background, setBackground] = useState(INITIAL_BACKGROUND);
  const [foregroundInput, setForegroundInput] = useState(INITIAL_FOREGROUND);
  const [backgroundInput, setBackgroundInput] = useState(INITIAL_BACKGROUND);
  const [hexError, setHexError] = useState("");

  const [fontSize, setFontSize] = useState(18);
  const [fontWeight, setFontWeight] = useState(400);
  const [lineHeight, setLineHeight] = useState(1.6);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [sampleStyle, setSampleStyle] = useState<keyof typeof SAMPLE_COPY>("paragraph");

  const ratio = useMemo(() => contrastRatio(foreground, background), [foreground, background]);
  const suggestions = useMemo(
    () =>
      ["#000000", "#FFFFFF"]
        .map((color) => ({ color, ratio: contrastRatio(color, background) }))
        .filter((suggestion) => suggestion.ratio >= 4.5),
    [background],
  );

  function updateColor(which: "foreground" | "background", value: string) {
    const normalized = normalizeHex(value);
    if (which === "foreground") {
      setForegroundInput(value);
      if (normalized) setForeground(normalized);
    } else {
      setBackgroundInput(value);
      if (normalized) setBackground(normalized);
    }
    const otherValue = which === "foreground" ? backgroundInput : foregroundInput;
    setHexError(normalized && normalizeHex(otherValue) ? "" : "Enter a 6-digit HEX colour, such as #1E293B.");
  }

  function setColorFromPicker(which: "foreground" | "background", value: string) {
    const otherValue = which === "foreground" ? backgroundInput : foregroundInput;
    if (which === "foreground") {
      setForeground(value.toUpperCase());
      setForegroundInput(value.toUpperCase());
    } else {
      setBackground(value.toUpperCase());
      setBackgroundInput(value.toUpperCase());
    }
    setHexError(normalizeHex(otherValue) ? "" : "Enter a 6-digit HEX colour, such as #1E293B.");
  }

  function swapColors() {
    setForeground(background);
    setForegroundInput(background);
    setBackground(foreground);
    setBackgroundInput(foreground);
    setHexError("");
  }

  function resetColors() {
    setForeground(INITIAL_FOREGROUND);
    setBackground(INITIAL_BACKGROUND);
    setForegroundInput(INITIAL_FOREGROUND);
    setBackgroundInput(INITIAL_BACKGROUND);
    setHexError("");
  }

  return (
    <section
      id="accessibility"
      className="relative w-full bg-[#faf9f7] px-5 py-20 text-slate-900 sm:px-8 sm:py-24"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:18px_18px] opacity-50" />
      <div className="relative mx-auto max-w-6xl space-y-12">
        <header className="mx-auto max-w-3xl space-y-4 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">Inclusive by design</p>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Accessibility Playground</h2>
          <p className="mx-auto max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Explore practical accessibility checks, adjust a live preview, and see how small interface decisions change the experience.
            These examples test the controls below—not the compliance of an entire website.
          </p>
        </header>

        <nav aria-label="Accessibility playground sections" className="flex flex-wrap justify-center gap-2">
          {[
            ["Contrast checker", "#contrast-tool"],
            ["Typography", "#type-tool"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-violet-300 hover:text-violet-800"
            >
              {label}
            </a>
          ))}
        </nav>

        <section id="contrast-tool" aria-labelledby="contrast-heading" className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-600">
                <Contrast size={15} aria-hidden="true" /> Live colour tool
              </p>
              <h3 id="contrast-heading" className="text-2xl font-bold tracking-tight">Colour contrast checker</h3>
              <p className="max-w-2xl text-sm leading-6 text-slate-500">
                Compare text and background colours using the WCAG relative luminance formula. Results update as you edit.
              </p>
            </div>
            <button
              type="button"
              onClick={resetColors}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <RotateCcw size={14} aria-hidden="true" /> Reset colours
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {([
                  ["foreground", "Text colour", foreground, foregroundInput],
                  ["background", "Background colour", background, backgroundInput],
                ] as const).map(([which, label, color, input]) => (
                  <div key={which} className="rounded-2xl border border-slate-200 p-4">
                    <label htmlFor={`${which}-hex`} className="mb-3 block text-sm font-semibold text-slate-800">{label}</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        aria-label={`${label} picker`}
                        value={color}
                        onChange={(event) => setColorFromPicker(which, event.target.value)}
                        className="h-11 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                      />
                      <input
                        id={`${which}-hex`}
                        type="text"
                        value={input}
                        onChange={(event) => updateColor(which, event.target.value)}
                        onBlur={() => {
                          const normalized = normalizeHex(input);
                          if (normalized) {
                            if (which === "foreground") setForegroundInput(normalized);
                            else setBackgroundInput(normalized);
                          }
                        }}
                        aria-invalid={Boolean(hexError && !normalizeHex(input))}
                        aria-describedby={hexError ? "hex-error" : undefined}
                        spellCheck={false}
                        autoComplete="off"
                        maxLength={7}
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2.5 font-mono text-sm uppercase outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">Pick a colour or enter its HEX value.</p>
                  </div>
                ))}
              </div>

              {hexError && <p id="hex-error" className="flex items-center gap-2 text-sm text-rose-700" role="alert"><AlertCircle size={16} aria-hidden="true" />{hexError}</p>}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={swapColors}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <ArrowDownUp size={15} aria-hidden="true" /> Swap colours
                </button>
              </div>

              <div
                className="min-h-36 rounded-2xl border border-slate-200 p-6 transition-colors"
                style={{ color: foreground, backgroundColor: background }}
                aria-label={`Preview of text colour ${foreground} on background colour ${background}`}
              >
                <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Live preview</p>
                <p className="mt-4 text-2xl font-bold">Readable interfaces work for more people.</p>
                <p className="mt-2 text-sm leading-6">This smaller sentence helps compare normal text with larger text.</p>
              </div>
            </div>

            <aside className="rounded-2xl bg-slate-50 p-5 sm:p-6" aria-label="Contrast results">
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Contrast ratio <ToolTip label="The ratio compares the relative luminance of the lighter and darker colours. WCAG ratios range from 1:1 to 21:1." />
                  </p>
                  <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-slate-900" aria-live="polite">{ratio.toFixed(2)}<span className="text-lg text-slate-500">:1</span></p>
                </div>
                <span className="rounded-full bg-white px-3 py-1.5 font-mono text-xs text-slate-600">{foreground} / {background}</span>
              </div>
              <p className="mb-4 text-xs leading-5 text-slate-500">
                Large text means at least 18pt regular or 14pt bold. AA and AAA are evaluated separately for each size.
              </p>
              <div className="rounded-xl border border-slate-200 bg-white px-4">
                <CheckResult label="Normal text · AA" passes={ratio >= 4.5} threshold={4.5} />
                <CheckResult label="Normal text · AAA" passes={ratio >= 7} threshold={7} />
                <CheckResult label="Large text · AA" passes={ratio >= 3} threshold={3} />
                <CheckResult label="Large text · AAA" passes={ratio >= 4.5} threshold={4.5} />
              </div>
              {ratio < 4.5 ? (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950" role="status">
                  <p className="font-semibold">Normal text needs more contrast.</p>
                  <p className="mt-1 text-xs leading-5">Try a darker text colour or a lighter background. These alternatives meet the 4.5:1 AA threshold with your current background:</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {suggestions.map(({ color, ratio: suggestedRatio }) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setColorFromPicker("foreground", color)}
                        className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-800 hover:border-amber-500"
                      >
                        <span className="h-4 w-4 rounded border border-slate-300" style={{ backgroundColor: color }} />
                        Use {color} <span className="text-slate-500">({suggestedRatio.toFixed(2)}:1)</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900" role="status">
                  <CheckCircle2 size={17} aria-hidden="true" /> This pair meets AA for normal text.
                </p>
              )}
            </aside>
          </div>
        </section>

        <section id="type-tool" aria-labelledby="type-heading" className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-7 space-y-2">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-600"><Type size={15} aria-hidden="true" /> Readability lab</p>
            <h3 id="type-heading" className="text-2xl font-bold tracking-tight">Typography &amp; readability</h3>
            <p className="text-sm leading-6 text-slate-500">Adjust the settings and see how the same content feels at different sizes and spacing.</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <label htmlFor="sample-style" className="mb-2 block text-sm font-semibold">Sample text style</label>
                <select id="sample-style" value={sampleStyle} onChange={(event) => setSampleStyle(event.target.value as keyof typeof SAMPLE_COPY)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100">
                  <option value="paragraph">Body paragraph</option>
                  <option value="heading">Heading</option>
                  <option value="instructions">Instructions</option>
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Font size <span className="font-mono text-xs text-slate-500">{fontSize}px</span>
                  <input aria-label="Font size" type="range" min="12" max="40" value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} className="mt-3 block w-full accent-violet-600" />
                </label>
                <label className="block text-sm font-semibold">
                  Font weight <span className="font-mono text-xs text-slate-500">{fontWeight}</span>
                  <input aria-label="Font weight" type="range" min="300" max="800" step="100" value={fontWeight} onChange={(event) => setFontWeight(Number(event.target.value))} className="mt-3 block w-full accent-violet-600" />
                </label>
                <label className="block text-sm font-semibold">
                  Line height <span className="font-mono text-xs text-slate-500">{lineHeight.toFixed(1)}</span>
                  <input aria-label="Line height" type="range" min="1" max="2.2" step="0.1" value={lineHeight} onChange={(event) => setLineHeight(Number(event.target.value))} className="mt-3 block w-full accent-violet-600" />
                </label>
                <label className="block text-sm font-semibold">
                  Letter spacing <span className="font-mono text-xs text-slate-500">{letterSpacing.toFixed(1)}px</span>
                  <input aria-label="Letter spacing" type="range" min="-1" max="3" step="0.1" value={letterSpacing} onChange={(event) => setLetterSpacing(Number(event.target.value))} className="mt-3 block w-full accent-violet-600" />
                </label>
              </div>
            </div>
            <div className="flex min-h-56 items-center rounded-2xl border border-slate-200 bg-[#faf9f7] p-6 sm:p-8">
              <p className="max-w-prose text-slate-800 transition-all" style={{ fontSize, fontWeight, lineHeight, letterSpacing: `${letterSpacing}px` }}>
                {SAMPLE_COPY[sampleStyle]}
              </p>
            </div>
          </div>
        </section>

      </div>
    </section>
  );
}
