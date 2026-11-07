import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView, useScroll, useTransform } from 'framer-motion';
import { Stethoscope, ArrowRight } from 'lucide-react';
import { site } from '../data/site';
import { barsData, ingredientCatalog } from '../data/barsData';
import { usePageTitle } from '../hooks/usePageTitle';

const ease = [0.22, 1, 0.36, 1];
// Content pops up out of a soft blur as it scrolls into view.
const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 60, scale: 0.97, filter: 'blur(8px)' },
  whileInView: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.9, delay, ease },
});
// Images and cards pop in with a little scale and tilt.
const pop = (delay = 0, tilt = 0) => ({
  initial: { opacity: 0, y: 80, scale: 0.86, rotate: tilt },
  whileInView: { opacity: 1, y: 0, scale: 1, rotate: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { type: 'spring', stiffness: 70, damping: 16, mass: 0.9, delay },
});

// Every figure here must stay tied to its published source. Describe what the
// studies found; never say Royal T raises testosterone.
const research = [
  {
    stat: '~1%',
    unit: 'a year',
    title: 'Falling, generation after generation.',
    body: 'Average testosterone in American men fell by roughly one percent a year between 1987 and 2004, a drop not explained by ageing.',
    authors: 'Travison et al.',
    journal: 'Journal of Clinical Endocrinology & Metabolism',
    year: '2007',
  },
  {
    stat: '15–39',
    unit: 'years old',
    title: "Young men aren't exempt.",
    body: 'The decline shows up in young men too. National US data from 1999 to 2016 found falling levels among adolescents and young adults.',
    authors: 'Lokeshwar et al.',
    journal: 'European Urology Focus',
    year: '2021',
  },
  {
    stat: '10–15%',
    unit: 'lower',
    title: 'Sleep moves the needle fast.',
    body: 'One week of sleeping five hours a night lowered daytime testosterone by 10 to 15 percent in young, healthy men.',
    authors: 'Leproult & Van Cauter',
    journal: 'JAMA',
    year: '2011',
  },
];

const foundations = [
  { title: 'Sleep', body: "Much of a man's daily testosterone is released during sleep. Short nights show up in hormone levels within a week." },
  { title: 'Strength', body: 'Regular resistance training is linked with healthier hormone levels, as well as more muscle and stronger bones.' },
  { title: 'Body composition', body: 'Excess body fat is strongly associated with lower testosterone in men of every age.' },
  { title: 'Real food', body: 'A diet built on whole foods rather than ultra-processed snacks supports every other foundation. This is the one we make easier.', ours: true },
];

const signatures = [
  {
    kicker: 'The Hive',
    title: ['Royal jelly,', 'straight from the hive.'],
    body: 'The rare, creamy food worker bees make for their queen. It carries protein, B-vitamins and 10-HDA, a fatty acid found almost nowhere else in nature, and it is folded into every Royal T bar.',
    tags: ['Protein', 'B-vitamins', '10-HDA'],
    image: '/royal-t/ingredients/royalJelly.webp',
  },
  {
    kicker: 'The Sweetness',
    title: ['Sweetened by nature,', 'not a lab.'],
    body: 'Whole dates and raw, unpasteurised honey do all the sweetening and binding. No sugar alcohols, no sucralose, no syrups and nothing you need to look up.',
    tags: ['Dates', 'Raw honey', 'No sweeteners'],
    image: '/royal-t/ingredients/honey.webp',
  },
];

// [word, accent]
const statement = [
  ['Sleep.'], ['Strength.'], ['Real'], ['food.'],
  ['The'], ['basics'], ["haven't"], ['changed.'],
  ['We', true], ['just', true], ['made', true], ['one', true], ['of', true], ['them', true], ['easier.', true],
];

const goldGradient = 'text-transparent bg-clip-text bg-gradient-to-r from-[#F1D79A] via-[#D4AF65] to-[#B98F3E]';

/** Animates every number inside a string (e.g. "10–15%") up from zero once it scrolls into view. */
function CountUp({ value, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    const controls = animate(0, 1, { duration: 1.6, ease, onUpdate: setProgress });
    return () => controls.stop();
  }, [inView]);

  const text = value.replace(/\d+/g, (n) => String(Math.round(Number(n) * progress)));
  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

function Eyebrow({ children, center }) {
  return (
    <p className={`flex items-center gap-3 text-[#D4AF65] text-[10px] sm:text-xs font-semibold tracking-[0.35em] uppercase mb-5 ${center ? 'justify-center' : ''}`}>
      <span className="w-8 h-px bg-[#D4AF65]/60" />
      {children}
    </p>
  );
}

/**
 * Headline in Cinzel with the second part in gold, matching the home page. Each word rises
 * out of a mask as the headline scrolls into view (or on load, with `immediate`).
 */
function Headline({ as: Tag = 'h2', lead, accent, className = '', immediate }) {
  const words = [...lead.split(' ').map((w) => [w, false]), ...accent.split(' ').map((w) => [w, true])];
  const trigger = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, margin: '-60px' } };
  return (
    <Tag className={`font-display leading-[1.1] ${className}`} aria-label={`${lead} ${accent}`}>
      <motion.span initial="hidden" {...trigger} transition={{ staggerChildren: 0.07, delayChildren: immediate ? 0.3 : 0 }} aria-hidden="true">
        {words.map(([word, isAccent], i) => (
          <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em] mr-[0.22em]">
            <motion.span
              className={`inline-block ${isAccent ? `${goldGradient} pr-1` : ''}`}
              variants={{ hidden: { y: '110%', rotate: 4 }, show: { y: '0%', rotate: 0, transition: { duration: 0.8, ease } } }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

/** Image card that pops in, then drifts slightly against the scroll. */
function ParallaxImage({ children, className = '', tilt = 0 }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  return (
    <motion.div ref={ref} className={`relative overflow-hidden ${className}`} {...pop(0, tilt)}>
      <motion.div className="absolute -inset-[8%]" style={{ y }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

function Word({ children, accent, range, progress }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  return (
    <motion.span style={{ opacity }} className={`inline-block mr-[0.25em] ${accent ? `${goldGradient}` : ''}`}>
      {children}
    </motion.span>
  );
}

/** Big statement that lights up word by word as it scrolls through the screen. */
function Statement() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  return (
    <section className="py-28 md:py-40">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Eyebrow>The Mission</Eyebrow>
        <p ref={ref} className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.12]">
          {statement.map(([word, accent], i) => (
            <Word key={i} accent={accent} range={[i / statement.length, (i + 1) / statement.length]} progress={scrollYProgress}>
              {word}
            </Word>
          ))}
        </p>
      </div>
    </section>
  );
}

const titleCase = (s) => s.toLowerCase().replace(/(^|[\s-])\w/g, (c) => c.toUpperCase());

// The ingredients worth spotlighting: the two from the hive that are in every bar,
// then each flavor's signature ingredient. Dates and nuts are left out on purpose.
const KEY_INGREDIENTS = ['royalJelly', 'honey', 'beets', 'pomegranate', 'turmeric'];

/** Which flavor an ingredient is the signature of, if any. */
const signatureOf = (key) => Object.values(barsData).find((bar) => bar.featured === key);

/** Simple list of the key ingredients: photo, name, one line and its nutrients. */
function Ingredients() {
  return (
    <section className="py-24 md:py-32 bg-[#211D18] border-t border-[#F5F1E8]/5">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div className="text-center max-w-2xl mx-auto mb-12 md:mb-16" {...reveal()}>
          <Eyebrow center>Inside the Bar</Eyebrow>
          <Headline lead="The ingredients" accent="that matter." className="text-4xl sm:text-5xl lg:text-6xl mb-5" />
          <p className="text-[#F5F1E8]/55 leading-relaxed">
            Raw honey and royal jelly go into every bar. Each flavor then gets one signature ingredient of its own.
          </p>
        </motion.div>

        <ul className="border-t border-[#F5F1E8]/10">
          {KEY_INGREDIENTS.map((key, i) => {
            const ing = ingredientCatalog[key];
            const bar = signatureOf(key);
            return (
              <motion.li
                key={key}
                className="group grid grid-cols-[auto_1fr] md:grid-cols-[auto_15rem_1fr] items-center gap-x-5 sm:gap-x-8 gap-y-3 py-7 px-2 sm:px-4 border-b border-[#F5F1E8]/10 hover:bg-[#F5F1E8]/[0.02] transition-colors duration-300"
                {...reveal(i * 0.06)}
              >
                <img
                  src={ing.image}
                  alt=""
                  className="row-span-2 md:row-span-1 self-start md:self-center w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover ring-1 ring-[#D4AF65]/30 transition-transform duration-500 group-hover:scale-105"
                />

                <div>
                  <h3 className="font-display text-xl sm:text-2xl text-[#F5F1E8] mb-1.5">{ing.name}</h3>
                  <p className="text-[#D4AF65]/80 text-[10px] font-semibold tracking-[0.25em] uppercase">
                    {bar ? `${bar.variant} signature` : 'In every bar'}
                  </p>
                </div>

                <div className="col-start-2 md:col-start-auto">
                  <p className="text-[#F5F1E8]/60 text-sm leading-relaxed mb-2">{ing.description}</p>
                  <p className="text-[#F5F1E8]/35 text-[10px] font-semibold tracking-[0.2em] uppercase">
                    {ing.nutrients.map(titleCase).join('  ·  ')}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/*
 * Testosterone (C19H28O2) as a skeletal formula: rings A, B and C are hexagons,
 * ring D a pentagon, with the C3 ketone, the C4=C5 double bond, the two angular
 * methyls and the C17 hydroxyl. Coordinates use a 60-unit bond length.
 */
const MOLECULE_BONDS = [
  // Ring A
  'M0 -60 L52 -30 L52 30 L0 60 L-52 30 L-52 -30 Z',
  // Ring B (shares A's right edge)
  'M52 -30 L103.9 -60 L155.9 -30 L155.9 30 L103.9 60 L52 30',
  // Ring C (shares B's upper-right edge)
  'M103.9 -60 L103.9 -120 L155.9 -150 L207.8 -120 L207.8 -60 L155.9 -30',
  // Ring D (pentagon on C's right edge)
  'M207.8 -120 L264.9 -138.5 L300.2 -90 L264.9 -41.5 L207.8 -60',
  // C4=C5 double bond, inner line
  'M10 46 L44 26',
  // C3=O ketone (two lines)
  'M-52 30 L-100 58',
  'M-46 40 L-94 68',
  // Angular methyls at C10 and C13
  'M52 -30 L52 -90',
  'M207.8 -120 L207.8 -182',
  // C17 hydroxyl
  'M264.9 -138.5 L284 -188',
];

// Ring vertices, drawn as small atom dots so the structure reads clearly.
const MOLECULE_ATOMS = [
  [0, -60], [52, -30], [52, 30], [0, 60], [-52, 30], [-52, -30],
  [103.9, -60], [155.9, -30], [155.9, 30], [103.9, 60],
  [103.9, -120], [155.9, -150], [207.8, -120], [207.8, -60],
  [264.9, -138.5], [300.2, -90], [264.9, -41.5],
];

function TestosteroneMolecule({ className = '' }) {
  return (
    <svg viewBox="-150 -240 480 330" className={className} aria-hidden="true">
      <g fill="none" stroke="#E4C57E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        {MOLECULE_BONDS.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.4, delay: 0.3 + i * 0.12, ease }}
          />
        ))}
      </g>
      <motion.g fill="#F1D79A" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 1.6 }}>
        {MOLECULE_ATOMS.map(([cx, cy]) => <circle key={`${cx},${cy}`} cx={cx} cy={cy} r="3.6" />)}
      </motion.g>
      <motion.g
        fill="#E4C57E"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="22"
        fontWeight="600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.8 }}
      >
        <text x="-124" y="84">O</text>
        <text x="270" y="-196">OH</text>
      </motion.g>
    </svg>
  );
}

function MissionHero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const artY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const artRotate = useTransform(scrollYProgress, [0, 1], [-5, 4]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '-25%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-[100svh] flex items-end overflow-x-clip">
      {/* Faded background: testosterone molecule over a warm glow and a faint lab grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(212,175,101,0.16),transparent_55%)]" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'linear-gradient(#F5F1E8 1px, transparent 1px), linear-gradient(90deg, #F5F1E8 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse at 70% 40%, black, transparent 60%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 70% 40%, black, transparent 60%)',
        }}
      />
      <motion.div
        className="absolute right-[-40%] sm:right-[-16%] lg:right-[-3%] top-[12%] sm:top-[10%] lg:top-[9%] w-[175%] sm:w-[110%] lg:w-[70%] opacity-[0.32] sm:opacity-[0.5]"
        style={{ y: artY, rotate: artRotate, maskImage: 'linear-gradient(to bottom, black 45%, transparent 92%)', WebkitMaskImage: 'linear-gradient(to bottom, black 45%, transparent 92%)' }}
      >
        <TestosteroneMolecule className="w-full h-auto drop-shadow-[0_0_18px_rgba(212,175,101,0.45)]" />
      </motion.div>
      {/* Darken the left so the copy stays readable */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#1A1714]/85 via-[#1A1714]/30 via-45% to-transparent to-70%" />

      <motion.div
        className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16 md:pb-24"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <motion.div
          className="max-w-2xl"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease }}
        >
          <Eyebrow>Our Mission · Men's Health</Eyebrow>
          <Headline as="h1" immediate lead="Testosterone is" accent="declining." className="text-[2.6rem] sm:text-6xl lg:text-7xl mb-7" />
          <p className="text-[#F5F1E8]/80 text-base sm:text-lg leading-relaxed max-w-xl mb-9">
            Average testosterone in American men has been falling for decades, and not only because men are getting older.
            Sleep, training and body weight all play a part. So does what we eat. Royal T exists to make the food part simple.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <a
              href="#research"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-gradient-to-r from-[#E4C57E] via-[#D4AF65] to-[#B98F3E] text-[#080808] text-xs font-bold tracking-[0.25em] uppercase hover:shadow-[0_0_40px_rgba(212,175,101,0.35)] transition-shadow duration-300"
            >
              See the Research
            </a>
          </div>
        </motion.div>
      </motion.div>

    </section>
  );
}

export const WhoWeAre = () => {
  usePageTitle('Our Mission');

  return (
    <div className="min-h-screen bg-[#1A1714] text-[#F5F1E8] overflow-x-hidden">

      <MissionHero />

      {/* Research: one study per row, stat counting up on the left, citation on the right */}
      <section id="research" className="relative pt-6 md:pt-10 pb-24 md:pb-32 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14 md:mb-20">
            <motion.div className="lg:col-span-8" {...reveal()}>
              <Eyebrow>The Research</Eyebrow>
              <Headline lead="What the" accent="studies found." className="text-4xl sm:text-5xl lg:text-6xl" />
            </motion.div>
            <motion.p className="lg:col-span-4 text-[#F5F1E8]/50 text-sm leading-relaxed lg:text-right" {...reveal(0.1)}>
              Three peer-reviewed studies, three decades of data. Here is what they found.
            </motion.p>
          </div>

          <ol>
            {research.map((r, i) => (
              <motion.li key={r.journal} className="relative grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 py-10 md:py-14" {...reveal(i * 0.05)}>
                {/* Top rule that draws itself in */}
                <span className="absolute inset-x-0 top-0 h-px bg-[#F5F1E8]/10" aria-hidden="true" />
                <motion.span
                  className="absolute left-0 top-0 h-px w-full origin-left bg-gradient-to-r from-[#D4AF65] via-[#D4AF65]/60 to-transparent"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 1.4, ease }}
                  aria-hidden="true"
                />

                <div className="md:col-span-4">
                  <p className="text-[#F5F1E8]/35 text-[10px] font-semibold tracking-[0.3em] uppercase mb-4">Study 0{i + 1}</p>
                  <CountUp value={r.stat} className={`block font-display lining-nums text-6xl sm:text-7xl lg:text-8xl leading-none ${goldGradient}`} />
                  <p className="text-[#F5F1E8]/55 text-[11px] font-semibold tracking-[0.3em] uppercase mt-3">{r.unit}</p>
                </div>

                <div className="md:col-span-5 md:pt-8">
                  <h3 className="font-display text-xl sm:text-2xl text-[#F5F1E8] mb-3">{r.title}</h3>
                  <p className="text-[#F5F1E8]/60 leading-relaxed">{r.body}</p>
                </div>

                <div className="md:col-span-3 md:pt-8 md:pl-6 md:border-l border-[#F5F1E8]/10">
                  <p className="text-[#F5F1E8]/35 text-[10px] font-semibold tracking-[0.3em] uppercase mb-2">Source</p>
                  <p className="text-[#F5F1E8]/80 text-sm">{r.authors}</p>
                  <p className="text-[#F5F1E8]/45 text-sm leading-snug">{r.journal}</p>
                  <p className={`font-display lining-nums text-lg mt-2 ${goldGradient}`}>{r.year}</p>
                </div>
              </motion.li>
            ))}
          </ol>
          <div className="h-px bg-[#F5F1E8]/10" aria-hidden="true" />
        </div>
      </section>

      <Statement />

      {/* Signatures: alternating image and story */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24 md:space-y-32">
          {signatures.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <div key={s.kicker} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className={`lg:col-span-6 relative ${flip ? 'lg:order-2' : ''}`}>
                  <ParallaxImage tilt={flip ? 3 : -3} className="aspect-[5/4] rounded-[28px] border border-[#F5F1E8]/10 bg-[#2A251F] group">
                    <img src={s.image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </ParallaxImage>
                  <span className="absolute top-5 left-5 px-4 py-2 rounded-full bg-[#1A1714]/75 backdrop-blur border border-[#F5F1E8]/15 font-display text-sm text-[#F5F1E8] pointer-events-none">
                    0{i + 1} / {s.kicker}
                  </span>
                </div>
                <motion.div className={`lg:col-span-6 ${flip ? 'lg:order-1' : ''}`} {...reveal(0.1)}>
                  <Eyebrow>{s.kicker}</Eyebrow>
                  <Headline lead={s.title[0]} accent={s.title[1]} className="text-4xl sm:text-5xl mb-6" />
                  <p className="text-[#F5F1E8]/60 leading-relaxed max-w-lg mb-7">{s.body}</p>
                  <div className="flex flex-wrap gap-2">
                    {s.tags.map((t) => (
                      <span key={t} className="px-3.5 py-1.5 rounded-full border border-[#D4AF65]/30 text-[#F5F1E8]/75 text-[10px] font-semibold tracking-[0.2em] uppercase">{t}</span>
                    ))}
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </section>

      <Ingredients />

      {/* Foundations */}
      <section className="py-24 md:py-32 bg-[#211D18] border-t border-[#F5F1E8]/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <motion.div className="lg:col-span-5 lg:sticky lg:top-32 self-start" {...reveal()}>
            <Eyebrow>The Foundations</Eyebrow>
            <Headline lead="Four habits" accent="that matter most." className="text-4xl sm:text-5xl mb-6" />
            <p className="text-[#F5F1E8]/55 leading-relaxed max-w-sm">
              There is no shortcut. Research on men's hormone health keeps pointing back to the same basics.
            </p>
          </motion.div>
          <ol className="lg:col-span-7 border-t border-[#F5F1E8]/10">
            {foundations.map((f, i) => (
              <motion.li key={f.title} className="grid grid-cols-[auto_1fr] gap-6 sm:gap-8 py-8 border-b border-[#F5F1E8]/10" {...reveal(i * 0.06)}>
                <span className={`font-display text-4xl sm:text-5xl leading-none ${f.ours ? goldGradient : 'text-[#F5F1E8]/20'}`}>0{i + 1}</span>
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl mb-2 flex flex-wrap items-center gap-3">
                    {f.title}
                    {f.ours && (
                      <span className="font-sans px-2.5 py-1 rounded-full bg-[#D4AF65] text-[#080808] text-[9px] font-bold tracking-[0.2em] uppercase">Where we come in</span>
                    )}
                  </h3>
                  <p className="text-[#F5F1E8]/55 text-sm sm:text-base leading-relaxed max-w-lg">{f.body}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA + doctor note */}
      <section className="py-24 md:py-32 border-t border-[#F5F1E8]/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-20" {...reveal()}>
            <Eyebrow center>Start Today</Eyebrow>
            <Headline lead="Start with" accent="what you eat." className="text-5xl sm:text-6xl mb-6" />
            <p className="text-[#F5F1E8]/60 mb-10">Three flavors, five ingredients each. See exactly what's inside.</p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <Link
                to="/#ingredients"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-[#E4C57E] via-[#D4AF65] to-[#B98F3E] text-[#080808] text-xs font-bold tracking-[0.25em] uppercase hover:shadow-[0_0_40px_rgba(212,175,101,0.35)] transition-shadow duration-300 group"
              >
                Meet the Bars <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center px-8 py-4 rounded-full border border-[#D4AF65]/40 text-[#D4AF65] text-xs font-bold tracking-[0.25em] uppercase hover:border-[#D4AF65] hover:bg-[#D4AF65]/5 transition-colors duration-300"
              >
                Contact Us
              </Link>
            </div>
          </motion.div>

          <motion.div className="flex flex-col sm:flex-row gap-5 p-7 sm:p-8 rounded-3xl border border-[#F5F1E8]/10" {...reveal()}>
            <Stethoscope className="w-7 h-7 text-[#D4AF65] flex-shrink-0" strokeWidth={1.25} />
            <p className="text-[#F5F1E8]/60 text-sm leading-relaxed">
              <span className="text-[#F5F1E8] font-semibold">Food, not medicine.</span> Royal T bars are not intended to diagnose,
              treat, cure or prevent any disease, and they are not a treatment for low testosterone. If you're concerned about your
              levels, talk to your doctor. A simple blood test can tell you where you stand.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
