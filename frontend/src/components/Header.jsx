import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import LiveClock from './LiveClock';
import PullCord from './PullCord';
import MenuDrawer from './MenuDrawer';

export default function Header({ profile, isInsideDoorCategory, onBackToDoors }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const go = route => document.querySelector(route.href || '#' + route.action)?.scrollIntoView();
  return (
    <>
      <header className="masthead">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <Link to="/" onClick={() => window.scrollTo({ top: 0 })} className="brand" aria-label="Home">
            RC<span>.</span>
          </Link>
          {isInsideDoorCategory && <button onClick={onBackToDoors} className="text-xs font-bold">All projects</button>}
          <nav className="hidden lg:flex gap-5 font-semibold text-sm">
            <a href="#doors">Projects</a><a href="#skills">Skills</a>
            <a href="#certificates">Credentials</a><a href="#story">My story</a><a href="#contact">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <div className={isInsideDoorCategory ? 'hidden md:block' : ''}><LiveClock /></div>
            <button className="icon-btn" onClick={() => setDrawerOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
            <button className="icon-btn 2xl:hidden" onClick={toggleTheme} aria-label="Toggle theme">{isDark ? <Sun size={19}/> : <Moon size={19}/>}</button>
          </div>
        </div>
      </header>
      <div className="hidden 2xl:block"><PullCord /></div>
      <MenuDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} onSelectRoute={go} profile={profile}/>
    </>
  );
}
