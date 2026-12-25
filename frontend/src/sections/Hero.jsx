import { ArrowDownRight, ArrowUpRight, FileText, Github, Linkedin } from 'lucide-react';
import SpiralNotebook from '../components/SpiralNotebook';

export default function Hero({ profile, onOpenAbilityCard }) {
  const name = profile?.name || 'Raj Chaudhary';
  const photo = profile?.photo_url || profile?.profile_photo_url;
  return (
    <section id="hero" className="intro">
      <div className="intro-inner">
        <div className="intro-name">
          <span className="availability">
            <i className={profile?.available_for_work === false ? 'bg-stone-400' : 'bg-emerald-600'} />
            {profile?.hero_status || profile?.hero_role || 'Software developer'}
          </span>
          <h1>{name}<span>.</span></h1>
        </div>
        <button className="portrait" onClick={onOpenAbilityCard} aria-label="View my ability card">
          {photo ? (
            <img src={photo} alt={name} width="900" height="1200" fetchpriority="high" decoding="async" />
          ) : <span className="initials">{name.split(' ').map(n => n[0]).join('')}</span>}
          <span className="portrait-label">Ability card <ArrowUpRight size={18} /></span>
          <svg className="burst" viewBox="0 0 100 100" aria-hidden="true">
            {[0, 30, 60, 90, 120, 150].map(angle =>
              <path key={angle} d="M50 1V99" stroke="currentColor" strokeWidth="10" transform={`rotate(${angle} 50 50)`} />)}
          </svg>
        </button>
        <div className="intro-body">
          <SpiralNotebook profile={profile} roles={profile?.hero_role ? [profile.hero_role] : undefined} />
          <p>{profile?.hero_subtext || 'I build web applications, Python backends and native iOS experiences.'}</p>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <a className="action primary" href="#doors">View projects <ArrowDownRight size={17} /></a>
            <a className="action" href="#contact">Get in touch <ArrowUpRight size={17} /></a>
          </div>
          <div className="flex items-center gap-5 mt-4">
            {profile?.github && <a className="social" href={profile.github} aria-label="GitHub" target="_blank" rel="noreferrer"><Github size={20} /></a>}
            {profile?.linkedin && <a className="social" href={profile.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin size={20} /></a>}
            {profile?.resume_url && <a className="social" href={profile.resume_url} target="_blank" rel="noreferrer"><FileText size={17} /> Résumé <ArrowUpRight size={14} /></a>}
          </div>
        </div>
      </div>
    </section>
  );
}
