import { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, Maximize2, X, CheckCircle2, ArrowUpRight, Laptop, Smartphone } from 'lucide-react';
import { projectCategory } from '../utils/projectCategory';
import { preview } from '../utils/preview';

const categories = {
  all: 'All projects', web: 'Web', ios: 'iOS', backend: 'Backend',
  systems: 'Systems', cloud: 'Cloud', fullstack: 'Full stack & AI',
};

function getStackArray(stack) {
  return (Array.isArray(stack) ? stack : [stack || ''])
    .flatMap(item => item.split(/[•,\n]/)).map(item => item.trim()).filter(Boolean);
}

function ProjectStack({ projects, onOpen }) {
  const stack = useRef(null);

  useLayoutEffect(() => {
    const cards = Array.from(stack.current.children);
    if (cards.length < 2) return;

    // Use unscaled heights so a tall card scrolls past its actions before pinning.
    const resize = new ResizeObserver(entries => {
      for (const { target } of entries) {
        target.style.setProperty('--card-height', target.offsetHeight + 'px');
      }
      paint();
    });
    cards.forEach(card => resize.observe(card));

    // Read layout in one pass. Only the next two cards contribute to depth.
    function paint() {
      const boxes = cards.map(card => ({ top: card.getBoundingClientRect().top, height: card.offsetHeight }));
      cards.forEach((card, i) => {
        const { top, height } = boxes[i];
        const overlap = next => next ? Math.min(1, Math.max(0, 1 - (next.top - top) / height)) : 0;
        const depth = overlap(boxes[i + 1]) + overlap(boxes[i + 2]);
        card.style.setProperty('--depth', depth.toFixed(3));
      });
    }
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        paint();
        window.addEventListener('scroll', paint, { passive: true });
      } else {
        window.removeEventListener('scroll', paint);
      }
    });
    visibility.observe(stack.current);
    return () => {
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener('scroll', paint);
    };
  }, [projects]);

  return (
    <div className="work-stack" ref={stack}>
      {projects.map(p => <ProjectCard key={p.id} project={p} onOpen={() => onOpen(p)} />)}
    </div>
  );
}

function ProjectCard({ project, onOpen }) {
  const category = projectCategory(project);
  const ios = category === 'ios';
  const Device = ios ? Smartphone : Laptop;
  const cover = project.images?.[0] || project.image_url;
  const tags = getStackArray(project.stack).slice(0, 4);
  return (
    <article className="work-card" data-frame={ios ? 'iphone' : 'display'}>
      <button className="work-art" onClick={onOpen} aria-label={`View ${project.title}`}>
        <span className={ios ? 'phone' : 'monitor'}>
          {cover ? <img {...preview(cover, ios ? '165px' : '(min-width: 900px) 510px, 80vw')}
            alt={project.title} loading="lazy" decoding="async" /> :
            <span className="text-white font-bold p-4">{project.title}</span>}
        </span>
      </button>
      <div className="work-copy">
        <span className="flex gap-2 items-center text-xs font-bold uppercase tracking-widest">
          <Device size={17} /> {categories[category] || category}
        </span>
        <h3>{project.title}</h3>
        <p className="line-clamp-4">{project.description}</p>
        <div className="tags">{tags.map((tag, i) => <span key={i}>{tag}</span>)}</div>
        <div className="flex flex-wrap gap-4 items-center">
          <button className="action primary" onClick={onOpen}>Details <ArrowUpRight size={16}/></button>
          {project.live_url && <a className="social" href={project.live_url} target="_blank" rel="noreferrer">Live site <ExternalLink size={15}/></a>}
          {project.github_url && <a className="social" href={project.github_url} target="_blank" rel="noreferrer"><Github size={16}/> Code</a>}
        </div>
      </div>
    </article>
  );
}

export default function ProjectCategoryView({ projects, activeCategoryId, onSelectCategory, error }) {
  const [selectedImageModal, setSelectedImageModal] = useState(null);
  const [detailProject, setDetailProject] = useState(null);
  const active = projectCategory({ category: activeCategoryId || 'all' });
  const filtered = useMemo(() => (projects || []).filter(p =>
    active === 'all' || projectCategory(p) === active), [projects, active]);
  const filters = Object.keys(categories).filter(key =>
    key === 'all' || key === active || projects?.some(p => projectCategory(p) === key));

  useEffect(() => {
    if (!detailProject) return;
    const close = e => {
      if (e.key === 'Escape') selectedImageModal ? setSelectedImageModal(null) : setDetailProject(null);
    };
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener('keydown', close);
    };
  }, [detailProject, selectedImageModal]);

  return (
    <section id="doors" className="work">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap gap-5 items-end justify-between mb-8">
          <h2>Selected work<span>.</span></h2>
          <div className="filters" aria-label="Project categories" role="group">
            {filters.map(id => (
              <button key={id} aria-pressed={active === id} onClick={() => onSelectCategory(id)}>
                {categories[id]}
              </button>
            ))}
          </div>
        </div>
        <ProjectStack projects={filtered} onOpen={setDetailProject} />
        {!filtered.length && <p role="status">{error ? 'Projects could not load. Please refresh to retry.' :
          projects ? 'No projects in this category yet.' : 'Loading projects…'}</p>}
      </div>
      {/* ── MODAL: VIEW FULL INFORMATION MODAL (Description, All Tech Stack, All Images) ── */}
      <AnimatePresence>
        {detailProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetailProject(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full max-h-[88vh] overflow-y-auto rounded-[2rem] bg-white dark:bg-[#1A1A1E] text-[#1C1A18] dark:text-[#FAF7F2] border border-black/10 dark:border-white/10 p-6 sm:p-10 shadow-2xl"
            >
              {/* Close Button */}
              <button
                onClick={() => setDetailProject(null)}
                className="absolute top-6 right-6 w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center text-[#1C1A18] dark:text-white transition-colors"
                aria-label="Close details"
              >
                <X size={18} />
              </button>

              {/* Tag & Title */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-bold tracking-widest text-amber-600 dark:text-amber-400 uppercase">
                  PROJECT DETAILS
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1A18] dark:text-white font-sans pr-8">
                {detailProject.title}
              </h2>

              {/* Full Multi-Paragraph Description */}
              <div className="my-6">
                <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[#736D64] dark:text-[#88837A] mb-2">
                  OVERVIEW
                </h4>
                <p className="text-sm sm:text-base font-sans text-[#3D3A35] dark:text-[#C5BFB5] leading-relaxed">
                  {detailProject.description}
                </p>
              </div>

              {/* Key Deliverables / Bullets */}
              {detailProject.bullets && detailProject.bullets.length > 0 && (
                <div className="my-6">
                  <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[#736D64] dark:text-[#88837A] mb-3">
                    CORE ENGINEERING RESPONSIBILITIES
                  </h4>
                  <ul className="space-y-2">
                    {detailProject.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#403B35] dark:text-[#C5BFB5]">
                        <CheckCircle2 size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Complete Tech Stack */}
              <div className="my-6">
                <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[#736D64] dark:text-[#88837A] mb-3">
                  COMPLETE TECHNOLOGY STACK
                </h4>
                <div className="flex flex-wrap gap-2">
                  {getStackArray(detailProject.stack).map((tech, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs font-mono font-medium text-[#1C1A18] dark:text-white"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* All Images Gallery */}
              {((detailProject.images && detailProject.images.length > 0) || detailProject.image_url) && (
                <div className="my-6">
                  <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[#736D64] dark:text-[#88837A] mb-3">
                    PROJECT SCREENSHOTS &amp; ARCHIVES
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(detailProject.images && detailProject.images.length > 0
                      ? detailProject.images
                      : [detailProject.image_url]
                    ).map((img, i) => (
                      <div
                        key={i}
                        onClick={() => setSelectedImageModal([img])}
                        className="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 cursor-pointer group relative aspect-[16/10] bg-black"
                      >
                        <img
                          {...preview(img, '(min-width: 640px) 335px, 84vw')}
                          loading="lazy" decoding="async"
                          alt={`${detailProject.title} screenshot ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <Maximize2 size={20} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons inside Modal */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-black/10 dark:border-white/10 mt-8">
                {detailProject.live_url && (
                  <a
                    href={detailProject.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-[#1C1A18] hover:bg-black dark:bg-white dark:hover:bg-slate-200 text-white dark:text-[#121212] px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all inline-flex items-center gap-2"
                  >
                    <span>Visit Live Site</span>
                    <ExternalLink size={13} />
                  </a>
                )}

                {detailProject.github_url && (
                  <a
                    href={detailProject.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all border border-[#CCC4B4] dark:border-white/15 text-[#1C1A18] dark:text-white hover:bg-black/5 dark:hover:bg-white/10 inline-flex items-center gap-2"
                  >
                    <Github size={13} />
                    <span>View Repository</span>
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImageModal && selectedImageModal.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImageModal(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          >
            <div
              className="relative max-w-4xl w-full p-4 flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedImageModal(null)}
                className="absolute -top-10 right-4 text-white hover:opacity-75 transition-opacity"
              >
                <X size={24} />
              </button>

              <img
                src={selectedImageModal[0]}
                alt="Project Preview"
                className="max-h-[75vh] w-auto max-w-full rounded-2xl border border-white/15 object-contain shadow-2xl"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
