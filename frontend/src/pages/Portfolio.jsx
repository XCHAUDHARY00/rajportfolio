import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../sections/Hero';
import AbilityCardModal from '../components/AbilityCardModal';
import CertificatesModal from '../sections/CertificatesModal';
import SkillsModal from '../sections/SkillsModal';
import Skills from '../sections/Skills';
import Certifications from '../sections/Certifications';
import ProjectCategoryView from '../sections/ProjectCategoryView';
import StoryTimeline from '../sections/StoryTimeline';
import ContactSection from '../sections/ContactSection';
import {
  getProfile,
  getProjects,
  getSkills,
  getExperience,
  getCertifications,
  getAchievements,
} from '../api/portfolio';

export default function Portfolio() {
  const [profile, setProfile] = useState({});
  const [projects, setProjects] = useState(null);
  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [projectError, setProjectError] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // ── URL-Synced Dynamic Route States ──
  // Keeps browser history intact so browser back button closes modal without leaving the website
  const isSkillsOpen = location.pathname === '/skills';
  const isCertificatesOpen = location.pathname === '/certificates';
  const isAbilityCardOpen = location.pathname === '/ability';

  // Extract category from URL: /projects/:categoryId or /category/:categoryId
  const insideDoorCategory = location.pathname.startsWith('/projects/')
    ? location.pathname.replace('/projects/', '').trim()
    : location.pathname.startsWith('/category/')
    ? location.pathname.replace('/category/', '').trim()
    : null;

  useEffect(() => {
    let active = true;
    const load = (request, update) => request()
      .then(({ data }) => { if (active) update(data); })
      .catch(() => { if (active && request === getProjects) setProjectError(true); });

    load(getProfile, setProfile);
    load(getProjects, setProjects);
    load(getSkills, setSkills);
    load(getExperience, setExperience);
    load(getCertifications, setCertifications);
    load(getAchievements, setAchievements);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (insideDoorCategory || location.pathname === '/projects') {
      document.getElementById('doors')?.scrollIntoView({ behavior: 'instant' });
    }
  }, [location.pathname, insideDoorCategory]);

  const handleBackToDoors = () => {
    navigate('/#doors');
    document.getElementById('doors')?.scrollIntoView();
  };
  const handleOpenSkillsModal = () => navigate('/skills');
  const handleCloseSkills = () => navigate('/');
  const handleCloseCertificates = () => navigate('/');

  const handleOpenAbilityCard = () => navigate('/ability');
  const handleCloseAbilityCard = () => navigate('/');

  return (
    <div className="min-h-screen bg-[#EFECE6] dark:bg-[#121212] text-[#1C1A18] dark:text-[#FAF7F2] transition-colors selection:bg-[#DDA74F] selection:text-[#121212]">
      {/* ── Fixed Header with Live Clock & Pull-Cord Light Switch ── */}
      <Header
        profile={profile}
        isInsideDoorCategory={Boolean(insideDoorCategory)}
        onBackToDoors={handleBackToDoors}
      />

      <main>
          {/* ── 1. Hero Section with 3D Spiral Notebook & Portrait ── */}
          <Hero
            profile={profile}
            onOpenAbilityCard={handleOpenAbilityCard}
          />

          {/* ── 2. Filterable project gallery ── */}
          <ProjectCategoryView
            projects={projects}
            activeCategoryId={insideDoorCategory || 'all'}
            error={projectError}
            onSelectCategory={id => id === 'all' ? handleBackToDoors() : navigate('/projects/' + id)}
          />

          {/* ── 3. Skills Section (Single Page Application Flow) ── */}
          <Skills
            skills={skills}
            onOpenFullSkills={handleOpenSkillsModal}
          />

          {/* ── 4. Verified Certifications & Credentials Section (Direct 3D Card Stack) ── */}
          <Certifications
            certifications={certifications}
            achievements={achievements}
            profile={profile || {}}
          />

          {/* ── 5. "My story / Let's go back in time" (Timeline Dial) ── */}
          <StoryTimeline
            experience={experience}
            certifications={certifications}
            achievements={achievements}
            profile={profile || {}}
          />

          {/* ── 6. Bottom Call to Action, Contact Form & Footer ── */}
          <ContactSection profile={profile} />

          {/* ── 3D Holographic Ability Card Modal ── */}
          <AbilityCardModal
            isOpen={isAbilityCardOpen}
            onClose={handleCloseAbilityCard}
            profile={profile}
          />

          {/* ── Dedicated 3D Certificates & Achievements Modal ── */}
          <CertificatesModal
            isOpen={isCertificatesOpen}
            onClose={handleCloseCertificates}
            certifications={certifications}
            achievements={achievements}
            profile={profile || {}}
          />

          {/* ── Dedicated Skills & Technologies Modal ── */}
          <SkillsModal
            isOpen={isSkillsOpen}
            onClose={handleCloseSkills}
            skills={skills}
          />
        </main>
    </div>
  );
}
