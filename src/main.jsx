import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpen,
  Check,
  Clipboard,
  Clock,
  Copy,
  Eye,
  FileDown,
  FileText,
  Focus,
  Gauge,
  Languages,
  Maximize2,
  Menu,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  TimerReset,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import './styles.css';

const sampleText =
  'Bionic reading guides your eyes through text by emphasizing the first part of each word. Paste an article, upload a document, tune the reading style, and step into focus mode whenever you want a cleaner reading session.';

const translations = {
  en: {
    heroTitle: 'Read Faster with Bionic Reading',
    heroSubtitle: 'Improve focus & reading speed instantly',
    cta: 'Start Reading Now',
    paste: 'Paste your text here...',
    converter: 'Bionic Reading Converter',
    output: 'Converted Bionic Text',
  },
  es: {
    heroTitle: 'Lee Mas Rapido con Bionic Reading',
    heroSubtitle: 'Mejora el enfoque y la velocidad al instante',
    cta: 'Empieza a Leer',
    paste: 'Pega tu texto aqui...',
    converter: 'Convertidor Bionic Reading',
    output: 'Texto Bionico Convertido',
  },
  hi: {
    heroTitle: 'Bionic Reading ke saath tezi se padhein',
    heroSubtitle: 'Focus aur reading speed turant improve karein',
    cta: 'Abhi Padhna Shuru Karein',
    paste: 'Apna text yahan paste karein...',
    converter: 'Bionic Reading Converter',
    output: 'Converted Bionic Text',
  },
};

const strengthMap = {
  light: 0.4,
  medium: 0.5,
  strong: 0.6,
};

const defaultPrefs = {
  strength: 'medium',
  fontSize: 20,
  lineSpacing: 1.75,
  boldIntensity: true,
  livePreview: true,
  language: 'en',
  wpm: 220,
  wordsCount: 900,
};

function useLocalStorageState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

function convertWord(word, strength, boldIntensity) {
  const letters = Array.from(word);
  if (letters.length <= 1) {
    return { head: word, tail: '', boldIntensity };
  }
  const length = Math.max(1, Math.ceil(letters.length * strengthMap[strength]));
  return {
    head: letters.slice(0, length).join(''),
    tail: letters.slice(length).join(''),
    boldIntensity,
  };
}

function tokenize(text, strength, boldIntensity) {
  const regex = /([\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)?)/gu;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'word', ...convertWord(match[0], strength, boldIntensity) });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return parts;
}

function partsToHtml(parts) {
  return parts
    .map((part) => {
      if (part.type === 'text') return escapeHtml(part.value).replace(/\n/g, '<br />');
      return `<strong>${escapeHtml(part.head)}</strong>${escapeHtml(part.tail)}`;
    })
    .join('');
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return chars[char];
  });
}

function countWords(text) {
  return (text.match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)?/gu) || []).length;
}

function formatMinutes(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return '0 min';
  if (minutes < 1) return `${Math.max(1, Math.round(minutes * 60))} sec`;
  return `${minutes.toFixed(minutes >= 10 ? 0 : 1)} min`;
}

function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [theme, setTheme] = useLocalStorageState('brc-theme', 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (href) => {
    window.history.pushState({}, '', href);
    setPath(href);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen overflow-hidden bg-slate-50 text-slate-950 transition-colors duration-500 dark:bg-slate-950 dark:text-white">
      <MetaSchema />
      <AppBackground />
      <Navbar path={path} navigate={navigate} theme={theme} setTheme={setTheme} />
      <main>
        {path === '/' && <Home />}
        {path === '/about' && <About />}
        {path === '/contact' && <Contact />}
        {path === '/privacy-policy' && <Legal type="privacy" />}
        {path === '/terms' && <Legal type="terms" />}
        {path === '/disclaimer' && <Legal type="disclaimer" />}
        {!['/', '/about', '/contact', '/privacy-policy', '/terms', '/disclaimer'].includes(path) && (
          <NotFound navigate={navigate} />
        )}
      </main>
      <Footer navigate={navigate} />
    </div>
  );
}

function AppBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.14),transparent_32%),linear-gradient(135deg,rgba(37,99,235,0.08),rgba(147,51,234,0.10)_46%,transparent_72%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.20),transparent_30%),linear-gradient(135deg,rgba(15,23,42,1),rgba(30,41,59,0.96)_42%,rgba(88,28,135,0.28))]" />
      <div className="absolute inset-x-0 top-0 h-40 border-b border-white/20 bg-white/[0.45] backdrop-blur-3xl dark:border-white/10 dark:bg-slate-950/40" />
    </div>
  );
}

function Navbar({ path, navigate, theme, setTheme }) {
  const [open, setOpen] = useState(false);
  const links = [
    ['/', 'Tool'],
    ['/about', 'About'],
    ['/contact', 'Contact'],
    ['/privacy-policy', 'Privacy'],
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/30 bg-white/70 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/90">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8" aria-label="Primary navigation">
        <button onClick={() => navigate('/')} className="flex items-center gap-3 rounded-2xl text-left" aria-label="Bionic Reading Converter home">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-600/20">
            <BookOpen size={20} />
          </span>
          <span>
            <span className="block font-display text-base font-bold">BionicReadingConverter</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Daily focus tool</span>
          </span>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {links.map(([href, label]) => (
            <button
              key={href}
              onClick={() => navigate(href)}
              className={classNames(
                'rounded-2xl px-4 py-2 text-sm font-semibold transition hover:bg-white/70 dark:hover:bg-white/10',
                path === href ? 'text-blue-700 dark:text-blue-300' : 'text-slate-600 dark:text-slate-300',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="grid h-11 w-11 place-items-center rounded-2xl border border-white/40 bg-white/60 shadow-sm transition hover:scale-105 dark:border-white/10 dark:bg-white/10"
            aria-label="Toggle dark and light mode"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button
            onClick={() => setOpen((value) => !value)}
            className="grid h-11 w-11 place-items-center rounded-2xl border border-white/40 bg-white/60 shadow-sm md:hidden dark:border-white/10 dark:bg-white/10"
            aria-label="Open menu"
            title="Menu"
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="mx-4 mb-4 grid gap-2 rounded-3xl border border-white/40 bg-white/80 p-3 shadow-glass backdrop-blur-xl md:hidden dark:border-white/10 dark:bg-slate-900/90">
          {links.map(([href, label]) => (
            <button key={href} onClick={() => { navigate(href); setOpen(false); }} className="rounded-2xl px-4 py-3 text-left font-semibold">
              {label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}

function Home() {
  const [text, setText] = useLocalStorageState('brc-last-text', sampleText);
  const [prefs, setPrefs] = useLocalStorageState('brc-preferences', defaultPrefs);
  const [manualConvert, setManualConvert] = useState(text);
  const sourceText = prefs.livePreview ? text : manualConvert;
  const parts = useMemo(() => tokenize(sourceText, prefs.strength, prefs.boldIntensity), [sourceText, prefs]);
  const wordTotal = countWords(sourceText);
  const bionicWpm = Math.round(Number(prefs.wpm || 0) * 1.28);
  const normalMinutes = Number(prefs.wordsCount || wordTotal || 0) / Number(prefs.wpm || 1);
  const bionicMinutes = Number(prefs.wordsCount || wordTotal || 0) / Math.max(1, bionicWpm);
  const savedMinutes = Math.max(0, normalMinutes - bionicMinutes);
  const t = translations[prefs.language] || translations.en;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const incomingText = params.get('text');
    if (incomingText) {
      setText(incomingText);
      window.history.replaceState({}, '', '/');
    }
  }, [setText]);

  useEffect(() => {
    window.BionicReadingConverter = {
      convertText: (value, options = {}) =>
        partsToHtml(tokenize(value, options.strength || prefs.strength, options.boldIntensity ?? prefs.boldIntensity)),
      countWords,
    };
  }, [prefs.strength, prefs.boldIntensity]);

  const updatePref = (key, value) => setPrefs((current) => ({ ...current, [key]: value }));

  return (
    <>
      <section id="converter" className="mx-auto max-w-7xl px-3 pb-8 pt-4 sm:px-6 sm:pb-10 sm:pt-6 lg:px-8">
        <ConverterTool
          text={text}
          setText={setText}
          prefs={prefs}
          updatePref={updatePref}
          manualConvert={manualConvert}
          setManualConvert={setManualConvert}
          parts={parts}
          sourceText={sourceText}
          t={t}
        />
      </section>

      <section className="relative mx-auto grid max-w-7xl gap-6 px-3 pb-8 sm:gap-8 sm:px-6 sm:pb-10 lg:grid-cols-[minmax(0,0.9fr)_300px] lg:items-start lg:px-8 lg:pb-12">
        <div className="space-y-5 animate-fade-up sm:space-y-6">
          <AdSlot label="Top banner ad" compact />
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm font-bold text-blue-700 dark:text-blue-200">
              <Sparkles size={16} /> Free speed reading tool
            </span>
            <h1 className="max-w-3xl font-display text-3xl font-black leading-[1.08] tracking-normal sm:text-5xl lg:text-6xl">
              {t.heroTitle}
            </h1>
            <p className="max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8 dark:text-slate-300">{t.heroSubtitle}</p>
            <button
              onClick={() => document.getElementById('converter')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3.5 font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-purple-600/25 sm:w-auto sm:px-6 sm:py-4"
            >
              <Zap size={19} /> {t.cta}
            </button>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(92px,1fr))] gap-3">
            {[
              ['28%', 'avg. faster'],
              ['PDF', 'upload ready'],
              ['Free', 'no signup'],
            ].map(([value, label]) => (
              <div key={label} className="rounded-[22px] border border-white/40 bg-white/[0.55] p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
                <strong className="block text-xl font-black sm:text-2xl">{value}</strong>
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <aside className="hidden lg:block">
          <AdSlot label="Sidebar ad" tall />
        </aside>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-3 py-8 sm:px-6 lg:grid-cols-[1fr_300px] lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <ReadingCalculator
            wordTotal={wordTotal}
            prefs={prefs}
            updatePref={updatePref}
            normalMinutes={normalMinutes}
            bionicMinutes={bionicMinutes}
            savedMinutes={savedMinutes}
            bionicWpm={bionicWpm}
          />
          <FocusMode parts={parts} sourceText={sourceText} prefs={prefs} />
        </div>
        <div className="hidden lg:block">
          <AdSlot label="Desktop sidebar ad" tall />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <AdSlot label="Middle content ad" />
      </section>

      <Benefits />
      <HowItWorks />
      <Bookmarklet />
      <FAQ />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <AdSlot label="Bottom ad" />
      </section>
    </>
  );
}

function ConverterTool({ text, setText, prefs, updatePref, manualConvert, setManualConvert, parts, sourceText, t }) {
  const fileRef = useRef(null);
  const [status, setStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleCopy = async () => {
    const html = partsToHtml(parts);
    try {
      if (navigator.clipboard?.write && window.ClipboardItem) {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob([sourceText], { type: 'text/plain' }),
          }),
        ]);
      } else {
        await navigator.clipboard.writeText(sourceText);
      }
      setStatus('Copied');
    } catch {
      setStatus('Copy failed');
    }
  };

  const downloadTxt = () => {
    const blob = new Blob([sourceText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'bionic-reading.txt';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const downloadPdf = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 48;
    const maxWidth = 500;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('Bionic Reading Converter', margin, 54);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    const lines = doc.splitTextToSize(sourceText, maxWidth);
    doc.text(lines, margin, 88, { lineHeightFactor: 1.5 });
    doc.save('bionic-reading.pdf');
  };

  const processFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setStatus(`Reading ${file.name}`);
    try {
      if (file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt')) {
        const content = await file.text();
        setText(content);
        setStatus('Text file loaded');
      } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const pdfjsLib = await import('pdfjs-dist');
        const pdfWorker = await import('pdfjs-dist/build/pdf.worker.mjs?url');
        pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker.default;
        const buffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
        const pages = [];
        for (let index = 1; index <= pdf.numPages; index += 1) {
          const page = await pdf.getPage(index);
          const content = await page.getTextContent();
          pages.push(content.items.map((item) => item.str).join(' '));
        }
        setText(pages.join('\n\n'));
        setStatus('PDF loaded');
      } else {
        setStatus('Use a .txt or .pdf file');
      }
    } catch {
      setStatus('Could not read file');
    } finally {
      setUploading(false);
    }
  };

  const handleFile = async (event) => {
    await processFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setDragActive(false);
    await processFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="rounded-[24px] border border-white/[0.45] bg-white/[0.76] p-3 shadow-glass backdrop-blur-2xl sm:rounded-[28px] sm:p-5 dark:border-white/10 dark:bg-slate-900/80">
      <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">Main tool</p>
          <h2 className="text-balance font-display text-2xl font-black leading-tight sm:text-3xl">{t.converter}</h2>
        </div>
        <div className="flex items-center gap-2">
          <input ref={fileRef} type="file" accept=".txt,.pdf,text/plain,application/pdf" className="hidden" onChange={handleFile} />
          <IconButton onClick={() => setText('')} label="Clear text" icon={<RotateCcw size={18} />} />
        </div>
      </div>

      <div className="grid min-w-0 gap-4 xl:grid-cols-2 xl:gap-5">
        <div className="space-y-4">
          <label htmlFor="inputText" className="block text-sm font-bold text-slate-700 dark:text-slate-200">
            Input Section
          </label>
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px]">
            <textarea
              id="inputText"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={t.paste}
              className="min-h-[240px] w-full resize-y rounded-[22px] border border-slate-200/70 bg-white/80 p-4 text-base leading-7 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/15 sm:min-h-[300px] sm:rounded-3xl sm:p-5 xl:min-h-[360px] dark:border-white/10 dark:bg-slate-950/70"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={classNames(
                'group flex min-h-28 items-center gap-3 rounded-[22px] border border-dashed p-4 text-left transition hover:-translate-y-0.5 sm:min-h-32 lg:min-h-full lg:flex-col lg:items-start lg:justify-between lg:p-5',
                dragActive
                  ? 'border-blue-500 bg-blue-500/10 dark:bg-blue-500/15'
                  : 'border-blue-300/70 bg-blue-50/80 dark:border-blue-400/30 dark:bg-slate-950/55',
              )}
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-600/20 sm:h-14 sm:w-14">
                <Upload size={22} />
              </span>
              <span className="min-w-0 flex-1 lg:mt-auto">
                <span className="block text-base font-black text-slate-900 dark:text-white">Upload document</span>
                <span className="mt-1 block text-sm font-semibold leading-5 text-slate-500 dark:text-slate-400">
                  Drag and drop, or choose a TXT/PDF file
                </span>
                <span className="mt-3 inline-flex rounded-full bg-white/80 px-3 py-1.5 text-xs font-black text-blue-700 shadow-sm dark:bg-slate-800 dark:text-blue-300">
                  Choose file
                </span>
              </span>
            </button>
          </div>

          <div className="grid gap-3 rounded-[22px] border border-white/[0.45] bg-white/60 p-3 backdrop-blur-xl sm:rounded-3xl sm:p-4 dark:border-white/10 dark:bg-slate-950/60">
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-950/5 p-1 dark:bg-white/5">
              {['light', 'medium', 'strong'].map((strength) => (
                <button
                  key={strength}
                  onClick={() => updatePref('strength', strength)}
                  className={classNames(
                    'min-h-11 rounded-xl px-2 py-2 text-xs font-black capitalize transition sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm',
                    prefs.strength === strength
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-600/20'
                    : 'bg-white/70 text-slate-600 hover:bg-white dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800',
                  )}
                >
                  {strength}
                </button>
              ))}
            </div>

            <label className="grid gap-2 text-sm font-bold">
              <span className="inline-flex items-center gap-2"><Languages size={16} /> Language</span>
              <select
                value={prefs.language}
                onChange={(event) => updatePref('language', event.target.value)}
                className="rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/70"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="hi">Hindi</option>
              </select>
            </label>

            <Slider label="Font size" value={prefs.fontSize} min={16} max={30} step={1} onChange={(value) => updatePref('fontSize', value)} suffix="px" />
            <Slider label="Line spacing" value={prefs.lineSpacing} min={1.25} max={2.3} step={0.05} onChange={(value) => updatePref('lineSpacing', value)} />

            <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
              <Toggle enabled={prefs.boldIntensity} onChange={() => updatePref('boldIntensity', !prefs.boldIntensity)} label="Bold intensity" />
              <Toggle enabled={prefs.livePreview} onChange={() => updatePref('livePreview', !prefs.livePreview)} label="Live preview" />
            </div>

            {!prefs.livePreview && (
              <button
                onClick={() => setManualConvert(text)}
                className="min-h-12 rounded-2xl bg-slate-950 px-5 py-3 font-bold text-white transition hover:-translate-y-0.5 dark:bg-white dark:text-slate-950"
              >
                Convert Text
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/50 px-3 py-2 dark:bg-white/5">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">{t.output}</h3>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{countWords(sourceText)} words</span>
          </div>
          <div
            className="min-h-[240px] overflow-auto rounded-[22px] border border-slate-200/70 bg-white/[0.85] p-4 shadow-inner outline-none sm:min-h-[300px] sm:rounded-3xl sm:p-5 xl:min-h-[360px] dark:border-white/10 dark:bg-slate-950/75"
            style={{ fontSize: `clamp(16px, ${prefs.fontSize}px, 30px)`, lineHeight: prefs.lineSpacing }}
            aria-live="polite"
          >
            <BionicText parts={parts} boldIntensity={prefs.boldIntensity} />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            <ActionButton onClick={handleCopy} icon={<Copy size={18} />} label="Copy" />
            <ActionButton onClick={downloadTxt} icon={<FileText size={18} />} label="TXT" />
            <ActionButton onClick={downloadPdf} icon={<FileDown size={18} />} label="PDF" />
            <ActionButton onClick={() => setFullscreen(true)} icon={<Maximize2 size={18} />} label="Full" />
          </div>
          <p className="min-h-6 text-sm font-semibold text-blue-700 dark:text-blue-300">{uploading ? 'Extracting text...' : status}</p>
        </div>
      </div>

      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-slate-950 text-white">
          <div className="mx-auto flex h-full max-w-6xl flex-col px-4 py-4 sm:px-6 sm:py-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="min-w-0">
                <p className="text-sm font-bold uppercase tracking-wide text-blue-300">Full screen reading</p>
                <h3 className="truncate font-display text-2xl font-black">Converted Bionic Text</h3>
              </div>
              <button
                onClick={() => setFullscreen(false)}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 transition hover:bg-white/[0.15]"
                aria-label="Close full screen reading"
                title="Close"
              >
                <X size={22} />
              </button>
            </div>
            <article
              className="grow overflow-auto py-6 sm:py-8"
              style={{ fontSize: `clamp(19px, ${Math.max(22, prefs.fontSize + 3)}px, 34px)`, lineHeight: prefs.lineSpacing }}
            >
              {sourceText ? <BionicText parts={parts} boldIntensity={prefs.boldIntensity} /> : 'Paste text in the converter first.'}
            </article>
          </div>
        </div>
      )}
    </div>
  );
}

function BionicText({ parts, boldIntensity }) {
  if (!parts.length) {
    return <span className="text-slate-400">Your converted text will appear here.</span>;
  }
  return parts.map((part, index) => {
    if (part.type === 'text') return <React.Fragment key={index}>{part.value}</React.Fragment>;
    return (
      <React.Fragment key={index}>
        <strong className={boldIntensity ? 'font-black text-slate-950 dark:text-white' : 'font-bold text-slate-900 dark:text-slate-100'}>{part.head}</strong>
        <span>{part.tail}</span>
      </React.Fragment>
    );
  });
}

function Slider({ label, value, min, max, step, onChange, suffix = '' }) {
  return (
    <label className="grid gap-2">
      <span className="flex items-center justify-between text-sm font-bold">
        {label}
        <span className="text-blue-700 dark:text-blue-300">{Number(value).toFixed(step < 1 ? 2 : 0)}{suffix}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="accent-blue-600"
      />
    </label>
  );
}

function Toggle({ enabled, onChange, label }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-white/70 px-3 py-3 text-sm font-bold transition hover:bg-white sm:px-4 dark:bg-slate-800/80 dark:hover:bg-slate-800"
      aria-pressed={enabled}
    >
      {label}
      <span className={classNames('relative h-6 w-11 rounded-full transition', enabled ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-slate-300 dark:bg-slate-700')}>
        <span className={classNames('absolute top-1 h-4 w-4 rounded-full bg-white transition', enabled ? 'left-6' : 'left-1')} />
      </span>
    </button>
  );
}

function IconButton({ onClick, label, icon }) {
  return (
    <button
      onClick={onClick}
      className="grid h-11 min-w-11 place-items-center rounded-2xl border border-white/50 bg-white/70 shadow-sm transition hover:-translate-y-0.5 dark:border-white/10 dark:bg-white/10"
      aria-label={label}
      title={label}
    >
      {icon}
    </button>
  );
}

function ActionButton({ onClick, icon, label }) {
  return (
    <button onClick={onClick} className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-2 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 sm:gap-2 sm:px-4 sm:text-base">
      {icon} {label}
    </button>
  );
}

function ReadingCalculator({ wordTotal, prefs, updatePref, normalMinutes, bionicMinutes, savedMinutes, bionicWpm }) {
  return (
    <section className="rounded-[24px] border border-white/[0.45] bg-white/[0.72] p-4 shadow-glass backdrop-blur-2xl sm:rounded-[28px] sm:p-5 dark:border-white/10 dark:bg-slate-900/80">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white"><Gauge size={20} /></span>
        <div className="min-w-0">
          <h2 className="font-display text-xl font-black leading-tight sm:text-2xl">Reading Speed Calculator</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Tune your reading estimate.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField label="Words count" value={prefs.wordsCount || wordTotal} onChange={(value) => updatePref('wordsCount', value)} />
        <NumberField label="Reading speed (WPM)" value={prefs.wpm} onChange={(value) => updatePref('wpm', value)} />
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Metric label="Normal reading time" value={formatMinutes(normalMinutes)} />
        <Metric label="Bionic reading time" value={formatMinutes(bionicMinutes)} />
        <Metric label="% improvement" value="28%" />
      </div>
      <div className="mt-5 rounded-[22px] bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white sm:rounded-3xl sm:p-5">
        <p className="text-sm font-bold uppercase tracking-wide opacity-80">Time Saved Counter</p>
        <p className="mt-1 font-display text-2xl font-black leading-tight sm:text-3xl">You saved {formatMinutes(savedMinutes)}</p>
        <p className="mt-2 text-sm opacity-85">Estimated at {bionicWpm} WPM with bionic reading.</p>
      </div>
    </section>
  );
}

function NumberField({ label, value, onChange }) {
  return (
    <label className="grid gap-2 text-sm font-bold">
      {label}
      <input
        type="number"
        min="1"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/70"
      />
    </label>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-[22px] border border-white/40 bg-white/[0.65] p-4 dark:border-white/10 dark:bg-slate-950/60">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-black sm:text-2xl">{value}</p>
    </div>
  );
}

function FocusMode({ parts, sourceText, prefs }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const durations = { focus: 25 * 60, break: 5 * 60 };
  const totalSeconds = durations[mode];
  const elapsedPercent = Math.min(100, Math.max(0, ((totalSeconds - secondsLeft) / totalSeconds) * 100));
  const wordCount = countWords(sourceText);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((value) => {
        if (value <= 1) {
          playAlert();
          const nextMode = mode === 'focus' ? 'break' : 'focus';
          setMode(nextMode);
          setRunning(false);
          return nextMode === 'focus' ? durations.focus : durations.break;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, mode, durations.break, durations.focus]);

  const setTimerMode = (nextMode) => {
    setMode(nextMode);
    setSecondsLeft(durations[nextMode]);
    setRunning(false);
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="rounded-[24px] border border-white/[0.45] bg-white/[0.72] p-4 shadow-glass backdrop-blur-2xl sm:rounded-[28px] sm:p-5 dark:border-white/10 dark:bg-slate-900/80">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
        <span className={classNames('grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white', mode === 'focus' ? 'bg-blue-600' : 'bg-purple-600')}><Focus size={20} /></span>
        <div className="min-w-0">
          <h2 className="font-display text-xl font-black leading-tight sm:text-2xl">Focus Mode</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{mode === 'focus' ? 'Deep reading session' : 'Short reset break'}</p>
        </div>
        </div>
        <span className={classNames('rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide', running ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-slate-950/5 text-slate-500 dark:bg-white/10 dark:text-slate-300')}>
          {running ? 'Running' : 'Ready'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-950/5 p-1 dark:bg-white/5">
        <button onClick={() => setTimerMode('focus')} className={classNames('rounded-xl px-4 py-3 font-black transition', mode === 'focus' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800/80')}>25 min Focus</button>
        <button onClick={() => setTimerMode('break')} className={classNames('rounded-xl px-4 py-3 font-black transition', mode === 'break' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' : 'text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800/80')}>5 min Break</button>
      </div>

      <div className="my-5 rounded-[26px] border border-white/40 bg-white/[0.62] p-4 dark:border-white/10 dark:bg-slate-950/60">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-slate-500 dark:text-slate-400">Current session</p>
            <div className="mt-1 font-display text-5xl font-black tabular-nums leading-none sm:text-6xl">{minutes}:{seconds}</div>
          </div>
          <div className="text-right text-xs font-bold text-slate-500 dark:text-slate-400">
            <p>{Math.round(elapsedPercent)}% done</p>
            <p>{wordCount} words loaded</p>
          </div>
        </div>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-950/10 dark:bg-white/10">
          <div
            className={classNames('h-full rounded-full transition-all duration-500', mode === 'focus' ? 'bg-gradient-to-r from-blue-500 to-cyan-400' : 'bg-gradient-to-r from-purple-500 to-fuchsia-400')}
            style={{ width: `${elapsedPercent}%` }}
          />
        </div>
        <p className="mt-3 text-sm font-semibold text-slate-500 dark:text-slate-400">
          Next: {mode === 'focus' ? '5 min break' : '25 min focus'}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <IconTextButton onClick={() => setRunning((value) => !value)} icon={running ? <Pause size={18} /> : <Play size={18} />} label={running ? 'Pause' : 'Start'} />
        <IconTextButton onClick={() => setTimerMode(mode)} icon={<TimerReset size={18} />} label="Reset" />
        <IconTextButton onClick={() => setOpen(true)} icon={<Eye size={18} />} label="Read" />
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-950 text-white">
          <div className="mx-auto flex h-full max-w-5xl flex-col px-4 py-4 sm:px-5 sm:py-5">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-blue-300">Distraction-free reading</p>
                <p className="font-display text-2xl font-black">{minutes}:{seconds}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setRunning((value) => !value)} className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10" aria-label={running ? 'Pause timer' : 'Start timer'} title={running ? 'Pause' : 'Start'}>
                  {running ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <button onClick={() => setOpen(false)} className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10" aria-label="Close focus mode" title="Close">
                  <X size={22} />
                </button>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className={classNames('h-full rounded-full transition-all duration-500', mode === 'focus' ? 'bg-gradient-to-r from-blue-500 to-cyan-400' : 'bg-gradient-to-r from-purple-500 to-fuchsia-400')}
                style={{ width: `${elapsedPercent}%` }}
              />
            </div>
            <article
              className="grow overflow-auto py-6 sm:py-8"
              style={{ fontSize: `clamp(19px, ${Math.max(22, prefs.fontSize + 3)}px, 34px)`, lineHeight: prefs.lineSpacing }}
            >
              {sourceText ? <BionicText parts={parts} boldIntensity={prefs.boldIntensity} /> : 'Paste text in the converter first.'}
            </article>
          </div>
        </div>
      )}
    </section>
  );
}

function IconTextButton({ onClick, icon, label }) {
  return (
    <button onClick={onClick} className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-slate-950 px-2 text-sm font-bold text-white transition hover:-translate-y-0.5 sm:gap-2 sm:px-3 dark:bg-white dark:text-slate-950">
      {icon} {label}
    </button>
  );
}

function playAlert() {
  try {
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.5);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.55);
  } catch {
    window.navigator.vibrate?.(200);
  }
}

function Benefits() {
  const benefits = [
    [Zap, 'Improves focus', 'Guided bold fixation points help your eyes lock onto words with less wandering.'],
    [Clock, 'Faster reading', 'The converter supports scanning long articles, notes, docs, and study material.'],
    [Eye, 'Reduces eye strain', 'Readable spacing and font controls let you create a calmer reading surface.'],
  ];
  return (
    <section className="mx-auto max-w-7xl px-3 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">Benefits</p>
        <h2 className="text-balance font-display text-2xl font-black sm:text-3xl">Built for daily reading flow</h2>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {benefits.map(([Icon, title, body]) => (
          <article key={title} className="rounded-[24px] border border-white/[0.45] bg-white/[0.72] p-5 shadow-glass backdrop-blur-2xl transition hover:-translate-y-1 sm:p-6 dark:border-white/10 dark:bg-slate-900/80">
            <Icon className="mb-5 text-blue-600 dark:text-blue-300" size={28} />
            <h3 className="font-display text-xl font-black">{title}</h3>
            <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-3 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="rounded-[24px] border border-white/[0.45] bg-white/[0.72] p-5 shadow-glass backdrop-blur-2xl sm:rounded-[28px] sm:p-6 dark:border-white/10 dark:bg-slate-900/80">
        <p className="text-sm font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300">How It Works</p>
        <h2 className="mt-2 text-balance font-display text-2xl font-black sm:text-3xl">Paste. Convert. Read faster.</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {['Paste text', 'Convert', 'Read faster'].map((step, index) => (
            <div key={step} className="rounded-[22px] bg-white/[0.65] p-5 dark:bg-slate-950/60">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 font-black text-white">{index + 1}</span>
              <h3 className="mt-4 font-display text-xl font-black">{step}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Bookmarklet() {
  const [copied, setCopied] = useState(false);
  const bookmarklet =
    "javascript:(()=>{const t=document.body.innerText;window.open('https://bionicreadingconverter.com/?text='+encodeURIComponent(t),'_blank')})()";

  return (
    <section className="mx-auto max-w-7xl px-3 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-6 rounded-[24px] border border-white/[0.45] bg-white/[0.72] p-5 shadow-glass backdrop-blur-2xl sm:rounded-[28px] sm:p-6 lg:grid-cols-[0.8fr_1.2fr] dark:border-white/10 dark:bg-slate-900/80">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">Extra Features</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-black sm:text-3xl">Bookmarklet and extension-ready logic</h2>
          <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
            The global converter helper is exposed as <code>window.BionicReadingConverter.convertText</code>, so the same logic can be reused by a Chrome extension content script.
          </p>
        </div>
        <div className="rounded-[22px] bg-slate-950 p-4 text-white dark:bg-black/40">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold">Bookmarklet</span>
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(bookmarklet);
                setCopied(true);
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2 text-sm font-bold"
            >
              {copied ? <Check size={16} /> : <Clipboard size={16} />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <code className="block break-all text-sm leading-7 text-blue-100">{bookmarklet}</code>
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const faqs = [
    ['What is Bionic Reading?', 'Bionic Reading is a reading style that bolds the first part of words to create visual fixation points.'],
    ['Does it really work?', 'Many readers find it helpful for focus and scanning. Results vary by person, text type, and reading habit.'],
    ['Is it free?', 'Yes. This converter runs in your browser with no signup and no backend required.'],
  ];
  return (
    <section className="mx-auto max-w-4xl px-3 py-10 sm:px-6 sm:py-12 lg:px-8">
      <p className="text-sm font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">FAQ</p>
      <h2 className="mt-2 text-balance font-display text-2xl font-black sm:text-3xl">Questions readers ask</h2>
      <div className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-[24px] border border-white/[0.45] bg-white/[0.72] shadow-glass backdrop-blur-2xl sm:rounded-[28px] dark:divide-white/10 dark:border-white/10 dark:bg-slate-900/80">
        {faqs.map(([question, answer]) => (
          <details key={question} className="group p-5">
            <summary className="cursor-pointer list-none font-display text-base font-black sm:text-lg">{question}</summary>
            <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function AdSlot({ label, compact = false, tall = false }) {
  return (
    <aside
      className={classNames(
        'flex items-center justify-center rounded-[24px] border border-dashed border-slate-300/80 bg-white/[0.42] text-center text-xs font-bold uppercase tracking-[0.16em] text-slate-400 backdrop-blur-xl dark:border-white/[0.15] dark:bg-slate-900/50 dark:text-slate-500',
        compact ? 'min-h-20' : tall ? 'min-h-[520px]' : 'min-h-28',
      )}
      aria-label={label}
      data-ad-slot={label.toLowerCase().replaceAll(' ', '-')}
    >
      <ins className="adsbygoogle" data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" data-ad-slot="0000000000" data-ad-format="auto" data-full-width-responsive="true" />
      {label}
    </aside>
  );
}

function MetaSchema() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is Bionic Reading?',
        acceptedAnswer: { '@type': 'Answer', text: 'Bionic Reading bolds the first part of words to create visual fixation points for readers.' },
      },
      {
        '@type': 'Question',
        name: 'Does it really work?',
        acceptedAnswer: { '@type': 'Answer', text: 'Some readers report better focus and faster scanning, though results vary by person and text.' },
      },
      {
        '@type': 'Question',
        name: 'Is it free?',
        acceptedAnswer: { '@type': 'Answer', text: 'Yes. The converter is free and runs in the browser.' },
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />;
}

function About() {
  return (
    <PageShell eyebrow="About Us" title="A calmer way to read more every day">
      <p>
        BionicReadingConverter.com exists to make dense text feel easier to start and easier to finish. The mission is simple:
        give readers a fast, private, browser-based converter that improves focus without accounts, clutter, or heavy setup.
      </p>
      <p>
        The tool is built for students, knowledge workers, researchers, and anyone who reads long pages on screens. Your text and preferences stay in localStorage on your device.
      </p>
    </PageShell>
  );
}

function Contact() {
  const endpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT || import.meta.env.NEXT_PUBLIC_FORM || '';
  return (
    <PageShell eyebrow="Contact Us" title="Tell us what would make reading easier">
      <form
        name="contact"
        method="POST"
        action={endpoint || '#'}
        className="grid gap-4"
      >
        <input type="hidden" name="_subject" value="Bionic Reading Converter contact" />
        <TextInput name="name" label="Name" autoComplete="name" required />
        <TextInput name="email" label="Email" type="email" autoComplete="email" required />
        <label className="grid gap-2 font-bold">
          Message
          <textarea name="message" required rows="6" className="rounded-3xl border border-slate-200/70 bg-white/80 p-4 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/70" />
        </label>
        <button className="inline-flex w-fit items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 font-bold text-white shadow-xl shadow-blue-600/20">
          Send Message
        </button>
        {!endpoint && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure <code>VITE_FORMSPREE_ENDPOINT</code> from the Vercel Formspree integration before production submissions.
          </p>
        )}
      </form>
    </PageShell>
  );
}

function TextInput({ label, name, type = 'text', ...props }) {
  return (
    <label className="grid gap-2 font-bold">
      {label}
      <input
        name={name}
        type={type}
        className="rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/15 dark:border-white/10 dark:bg-slate-950/70"
        {...props}
      />
    </label>
  );
}

function Legal({ type }) {
  const content = {
    privacy: ['Privacy Policy', 'We do not run a backend for the converter. Text entered into the tool is processed in your browser and saved only in your localStorage when preferences are enabled by default browser behavior.', 'Third-party services such as AdSense, analytics, or Formspree may process data according to their own policies once configured by the site owner.'],
    terms: ['Terms & Conditions', 'Use this tool for lawful reading, study, and productivity purposes. The service is provided as-is without guarantees that it will improve reading speed for every user.', 'You are responsible for the content you upload or convert and for complying with applicable copyright and privacy rules.'],
    disclaimer: ['Disclaimer', 'Bionic reading is a productivity aid, not medical advice or a clinical treatment for attention, vision, or reading disorders.', 'Reading speed improvements are estimates and will vary by reader, language, text complexity, and environment.'],
  };
  const [title, ...paragraphs] = content[type];
  return (
    <PageShell eyebrow={title} title={title}>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </PageShell>
  );
}

function PageShell({ eyebrow, title, children }) {
  return (
    <section className="mx-auto max-w-4xl px-3 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="rounded-[24px] border border-white/[0.45] bg-white/[0.72] p-5 shadow-glass backdrop-blur-2xl sm:rounded-[28px] sm:p-8 dark:border-white/10 dark:bg-slate-900/80">
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">{eyebrow}</p>
        <h1 className="mt-3 text-balance font-display text-3xl font-black leading-tight sm:text-4xl">{title}</h1>
        <div className="mt-6 space-y-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8 dark:text-slate-300">{children}</div>
      </div>
    </section>
  );
}

function NotFound({ navigate }) {
  return (
    <PageShell eyebrow="404" title="Page not found">
      <p>This page is not available.</p>
      <button onClick={() => navigate('/')} className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white">Open converter</button>
    </PageShell>
  );
}

function Footer({ navigate }) {
  const links = [
    ['/about', 'About'],
    ['/contact', 'Contact'],
    ['/privacy-policy', 'Privacy Policy'],
    ['/terms', 'Terms'],
    ['/disclaimer', 'Disclaimer'],
  ];
  return (
    <footer className="border-t border-white/30 px-4 py-8 text-sm text-slate-500 backdrop-blur-xl dark:border-white/10 dark:text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p>(c) 2026 BionicReadingConverter.com</p>
        <div className="flex flex-wrap gap-3">
          {links.map(([href, label]) => (
            <button key={href} onClick={() => navigate(href)} className="font-semibold transition hover:text-blue-600 dark:hover:text-blue-300">
              {label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
