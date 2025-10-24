export interface InstitutionConfig {
  code: string; // e.g., INES
  name: string; // e.g., INES‑Ruhengeri
  country: string; // Rwanda
  theme: {
    primary: string; // tailwind color token suggestions
    accent: string;
  };
}

export const currentInstitution: InstitutionConfig = {
  code: 'INES',
  name: 'INES‑Ruhengeri',
  country: 'Rwanda',
  theme: {
    primary: 'amber',
    accent: 'emerald',
  },
};

// In the future, swap this or make it dynamic from Firestore
