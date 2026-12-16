/**
 * Medical references. Each URL was checked to exist on the date below.
 * Article summaries in Kegel 28 are original paraphrases, not quotations,
 * and must be reviewed by a qualified pelvic health clinician before release.
 */
export const SOURCES_CHECKED = '2026-12-16';

export interface Reference {
  id: string;
  publisher: string;
  title: string;
  url: string;
}

export const REFERENCES: Reference[] = [
  {
    id: 'niddk-kegel',
    publisher: 'National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK), NIH',
    title: 'Kegel Exercises',
    url: 'https://www.niddk.nih.gov/health-information/urologic-diseases/kegel-exercises',
  },
  {
    id: 'niddk-treatment',
    publisher: 'NIDDK, NIH',
    title: 'Treatments for Bladder Control Problems (Urinary Incontinence)',
    url: 'https://www.niddk.nih.gov/health-information/urologic-diseases/bladder-control-problems/treatment',
  },
  {
    id: 'cc-kegel',
    publisher: 'Cleveland Clinic',
    title: 'Kegel Exercises',
    url: 'https://my.clevelandclinic.org/health/articles/14611-kegel-exercises',
  },
  {
    id: 'cc-howto',
    publisher: 'Cleveland Clinic Health Essentials',
    title: 'How To Do Pelvic Floor Exercises',
    url: 'https://health.clevelandclinic.org/how-to-do-pelvic-floor-exercises',
  },
  {
    id: 'cc-pfd',
    publisher: 'Cleveland Clinic',
    title: 'Pelvic Floor Dysfunction',
    url: 'https://my.clevelandclinic.org/health/diseases/14459-pelvic-floor-dysfunction',
  },
  {
    id: 'cc-hypertonic',
    publisher: 'Cleveland Clinic',
    title: 'Hypertonic Pelvic Floor',
    url: 'https://my.clevelandclinic.org/health/diseases/22870-hypertonic-pelvic-floor',
  },
  {
    id: 'nbt-women',
    publisher: 'North Bristol NHS Trust, Physiotherapy',
    title: 'Pelvic floor exercises for women',
    url: 'https://www.nbt.nhs.uk/our-services/a-z-services/physiotherapy/physiotherapy-patient-information/pelvic-floor-exercises-women',
  },
  {
    id: 'nbt-men',
    publisher: 'North Bristol NHS Trust, Physiotherapy',
    title: 'Pelvic floor exercises for men',
    url: 'https://www.nbt.nhs.uk/our-services/a-z-services/physiotherapy/physiotherapy-patient-information/pelvic-floor-exercises-men',
  },
  {
    id: 'pogp-women',
    publisher: 'Pelvic, Obstetric and Gynaecological Physiotherapy (POGP)',
    title: 'Pelvic floor muscle exercises for women',
    url: 'https://thepogp.co.uk/Resources/115/pelvic_floor_muscle_exercises_for_women',
  },
  {
    id: 'pogp-men',
    publisher: 'Pelvic, Obstetric and Gynaecological Physiotherapy (POGP)',
    title: 'Pelvic floor muscle exercises for men',
    url: 'https://thepogp.co.uk/Resources/122/pelvic_floor_muscle_exercises_for_men',
  },
  {
    id: 'mayo-women',
    publisher: 'Mayo Clinic',
    title: 'Kegel exercises: A how-to guide for women',
    url: 'https://www.mayoclinic.org/healthy-lifestyle/womens-health/in-depth/kegel-exercises/art-20045283',
  },
  {
    id: 'mayo-men',
    publisher: 'Mayo Clinic',
    title: 'Kegel exercises for men: Understand the benefits',
    url: 'https://www.mayoclinic.org/healthy-lifestyle/mens-health/in-depth/kegel-exercises-for-men/art-20045074',
  },
  {
    id: 'medlineplus',
    publisher: 'MedlinePlus, U.S. National Library of Medicine',
    title: 'Kegel exercises – self-care',
    url: 'https://medlineplus.gov/ency/patientinstructions/000141.htm',
  },
];

export function getRef(id: string): Reference | undefined {
  return REFERENCES.find((r) => r.id === id);
}
