/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { MenuShowcaseSection } from './components/MenuShowcaseSection';
import { ReserveVisitSection } from './components/ReserveVisitSection';
import { Footer } from './components/Footer';
import { AdminPortalModal } from './components/AdminPortalModal';
import { LogoIntroOverlay } from './components/LogoIntroOverlay';
import {
  MENU_ITEMS,
  MenuItem,
  SHOWCASE_CARDS,
  ShowcaseCard,
} from './data/narungData';

export default function App() {
  const [introVisible, setIntroVisible] = useState(true);
  const [spaces, setSpaces] = useState<ShowcaseCard[]>(SHOWCASE_CARDS);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [staffPortalOpen, setStaffPortalOpen] = useState(false);

  const handleIntroComplete = useCallback(() => {
    setIntroVisible(false);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [spacesRes, menuRes] = await Promise.all([
        fetch('/api/spaces'),
        fetch('/api/menu'),
      ]);
      if (spacesRes.ok) {
        const sData = (await spacesRes.json()) as { items?: ShowcaseCard[] };
        if (Array.isArray(sData.items) && sData.items.length > 0) {
          setSpaces(sData.items);
        }
      }
      if (menuRes.ok) {
        const mData = (await menuRes.json()) as { items?: MenuItem[] };
        if (Array.isArray(mData.items)) {
          setMenuItems(mData.items);
        }
      }
    } catch {
      // Keep initial catalog if offline
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#12151C]">
      <LogoIntroOverlay visible={introVisible} onComplete={handleIntroComplete} />
      <Navbar onVisitClick={() => scrollTo('visit')} />
      <main className="flex-1">
        <HeroSection onExploreMenu={() => scrollTo('menu')} />
        <AboutSection
          onExploreMenu={() => scrollTo('menu')}
          onExploreSpaces={() => scrollTo('spaces')}
        />
        <MenuShowcaseSection spaces={spaces} menuItems={menuItems} />
        <ReserveVisitSection />
      </main>
      <Footer onOpenStaffPortal={() => setStaffPortalOpen(true)} />
      <AdminPortalModal
        open={staffPortalOpen}
        onClose={() => setStaffPortalOpen(false)}
        spaces={spaces}
        menuItems={menuItems}
        onRefreshCatalog={refreshCatalog}
      />
    </div>
  );
}
