import React from 'react';
import { MedicallyCompromisedMindMap } from './MedicallyCompromisedMindMap';
import { Stage2ModulesSection } from './Stage2ModulesSection';

export const Stage2: React.FC = () => {
  return (
    <div className="space-y-6">
      <Stage2ModulesSection />
      <MedicallyCompromisedMindMap />
    </div>
  );
};

export default Stage2;

