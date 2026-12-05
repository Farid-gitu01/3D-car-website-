import React, { useState } from 'react';
import { HeroDrivingSection } from '../components/home/HeroDrivingSection';
import { FeaturedCollectionSection } from '../components/home/FeaturedCollectionSection';
import { AdditionalSections } from '../components/home/AdditionalSections';

export function Home({ compareIds, onToggleCompare }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  return (
    <main>
      <HeroDrivingSection />
      <FeaturedCollectionSection
        compareIds={compareIds}
        onToggleCompare={onToggleCompare}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
      <AdditionalSections onPickCategory={setSelectedCategory} />
    </main>
  );
}
