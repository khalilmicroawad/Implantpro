import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Info,
  Layers,
  ShieldAlert,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react';
import { speakAnatomyTerm } from '../lib/speech';
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabase } from '../lib/supabase';

export type Stage2AlertLevel = 'critical' | 'warning' | 'info' | 'normal';

export interface Stage2ItemEntry {
  term: string;
  benchmark: string;
  alert_level?: Stage2AlertLevel | string;
  clinical_pearl: string;
  image_url?: string | null;
}

export interface Stage2GaugeZone {
  title: string;
  status: 'normal' | 'permitted' | 'contraindicated' | string;
  range_min: number;
  range_max: number;
  explanation: string;
}

export interface Stage2Gauge {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  default_value: number;
  zones: Stage2GaugeZone[];
}

export interface Stage2ContentData {
  gauges?: Stage2Gauge[];
  diagnostic_importance?: string;
  treatment_planning_rule?: string;
  permitted_summary?: string[];
  contraindicated_summary?: string[];
}

export interface Stage2ModuleRow {
  id: string;
  module_order: number;
  title: string;
  subtitle?: string | null;
  category?: string | null;
  category_tag?: string | null;
  badge?: string | null;
  image_url?: string | null;
  items?: Stage2ItemEntry[] | null;
  content_data?: Stage2ContentData | null;
}

export const FALLBACK_STAGE2_MODULES: Stage2ModuleRow[] = [
  {
    id: '3ca77d47-23c4-4bf6-ad24-01865375e6d2',
    module_order: 1,
    title: 'Systemic & Laboratory Workup',
    subtitle: 'Evaluating healing capacity and metabolic stability before surgery',
    category: 'General',
    category_tag: 'Lab & Systemic',
    badge: null,
    image_url: 'https://ik.imagekit.io/Belahda/Implantium/Stage2/lab_workup.jpg',
    items: [],
    content_data: {
      gauges: [
        {
          id: 'hba1c',
          max: 10.5,
          min: 4.5,
          step: 0.1,
          unit: '%',
          label: 'Glycated Hemoglobin (HbA1c)',
          default_value: 6.2,
          zones: [
            {
              title: 'Normal / Well-Controlled (< 6.5%)',
              status: 'normal',
              range_min: 4.5,
              range_max: 6.5,
              explanation:
                'Normal glycemic control. Bone turnover, collagen synthesis, and immune response are unimpaired. Standard surgical and loading protocols apply.',
            },
            {
              title: 'Permitted with Protocol (6.5% – 8.0%)',
              status: 'permitted',
              range_min: 6.5,
              range_max: 8,
              explanation:
                'Moderately controlled diabetes. Implant placement is permitted, but requires prophylactic antibiotics, chlorhexidine rinses, strict atraumatic surgery, and delayed loading (add 4–6 weeks to healing).',
            },
            {
              title: 'Contraindicated / Defer (> 8.0%)',
              status: 'contraindicated',
              range_min: 8,
              range_max: 10.5,
              explanation:
                'Poorly controlled diabetes causes microvascular angiopathy, neutrophil dysfunction, and high risk of peri-implantitis and non-integration. Defer surgery and refer to a physician.',
            },
          ],
        },
        {
          id: 'vit_d',
          max: 60,
          min: 10,
          step: 1,
          unit: 'ng/mL',
          label: 'Serum Vitamin D (25-OH-D)',
          default_value: 35,
          zones: [
            {
              title: 'Deficient (< 20 ng/mL)',
              status: 'contraindicated',
              range_min: 10,
              range_max: 20,
              explanation:
                'Severe deficiency impairs calcium absorption and early bone-to-implant contact (BIC). Prescribe high-dose Vitamin D3 supplementation 4–6 weeks prior to implant placement.',
            },
            {
              title: 'Insufficient (20 – 29 ng/mL)',
              status: 'permitted',
              range_min: 20,
              range_max: 30,
              explanation:
                'Suboptimal bone mineralization. Surgery is permitted, especially if supplemented concurrently with Vitamin D3 and K2.',
            },
            {
              title: 'Optimal (30 – 60 ng/mL)',
              status: 'normal',
              range_min: 30,
              range_max: 60,
              explanation:
                'Ideal serum level supporting rapid osteogenesis and early secondary stability.',
            },
          ],
        },
      ],
      permitted_summary: [
        'Controlled hypertension (BP < 140/90 mmHg) with stress-reduction protocol.',
        'Controlled hypothyroidism (normal TSH) and compensated cardiovascular disease.',
        'Platelet count > 100,000/µL and INR ≤ 2.5 for routine single/multiple implants.',
      ],
      diagnostic_importance:
        'Dental implant success relies directly on osseointegration, angiogenesis, and unimpaired bone remodeling. Undiagnosed systemic disorders impair osteoblast function, delay wound healing, and significantly elevate early implant failure and postoperative infection rates.',
      contraindicated_summary: [
        'Recent myocardial infarction or cerebrovascular accident (< 6 months).',
        'Active malignancy undergoing chemotherapy or high-dose head & neck radiotherapy (> 50 Gy).',
        'Uncontrolled bleeding disorders (INR > 3.0 or Platelets < 50,000/µL) and severe immunosuppression.',
      ],
      treatment_planning_rule:
        'Always order CBC, HbA1c, PT/INR, and 25-OH Vitamin D for patients over 45 or those with positive medical histories. Never proceed with elective implant surgery until systemic parameters fall within the Green or controlled Yellow thresholds.',
    },
  },
  {
    id: '9c5084f6-45b8-4f97-9947-06397b733359',
    module_order: 2,
    title: 'Medications & Absolute Contraindications',
    subtitle: 'Identifying antiresorptive drugs, anticoagulants, and lifestyle risk factors',
    category: 'General',
    category_tag: 'Pharmacology',
    badge: null,
    image_url: 'https://ik.imagekit.io/Belahda/Implantium/Stage2/medications_risk.jpg',
    items: [],
    content_data: {
      gauges: [
        {
          id: 'smoking',
          max: 30,
          min: 0,
          step: 1,
          unit: 'cig/day',
          label: 'Daily Cigarette Consumption',
          default_value: 0,
          zones: [
            {
              title: 'Non-Smoker (0 cig/day)',
              status: 'normal',
              range_min: 0,
              range_max: 1,
              explanation:
                'Optimal mucosal perfusion and predictable soft-tissue and bone healing.',
            },
            {
              title: 'Light-to-Moderate Smoker (1 – 10 cig/day)',
              status: 'permitted',
              range_min: 1,
              range_max: 10,
              explanation:
                'Nicotine causes peripheral vasoconstriction. Permitted with informed consent; enforce a cessation protocol 1 week pre-op and 2 weeks post-op, and prefer submerged healing.',
            },
            {
              title: 'Heavy Smoker (> 10–20 cig/day)',
              status: 'contraindicated',
              range_min: 10,
              range_max: 30,
              explanation:
                'Failure rate doubles (up to 15–20%), especially in the posterior maxilla and with sinus lifts/bone grafts. Strongly contraindicated for complex grafting until cessation.',
            },
          ],
        },
      ],
      permitted_summary: [
        'Low-dose Aspirin (75–100 mg) or Clopidogrel: DO NOT discontinue; manage locally with sutures and hemostatic agents.',
        'Oral Bisphosphonates (Alendronate) taken for < 3 years without concurrent steroids: Permitted with informed MRONJ consent and atraumatic technique.',
        'Chronic low-dose corticosteroids (< 5 mg prednisone/day): Permitted with stress-dose consideration if needed.',
      ],
      diagnostic_importance:
        'Certain systemic medications permanently alter bone remodeling or vascularity, exposing the patient to Medication-Related Osteonecrosis of the Jaw (MRONJ) or uncontrolled intraoperative hemorrhage.',
      contraindicated_summary: [
        'Intravenous Bisphosphonates (Zoledronic acid) or Denosumab (Xgeva) for oncology: STRICTLY CONTRAINDICATED due to high MRONJ risk.',
        'Oral Bisphosphonates > 4 years combined with systemic corticosteroids or diabetes without drug holiday clearance.',
        'Selective Serotonin Reuptake Inhibitors (SSRIs) and Proton Pump Inhibitors (PPIs) require caution due to slightly reduced bone density.',
      ],
      treatment_planning_rule:
        'Screen every patient for osteoporosis or cancer bone-targeted therapies. For patients on anticoagulants (Warfarin, Rivaroxaban), consult their cardiologist and check INR on the morning of surgery rather than stopping medication blindly.',
    },
  },
  {
    id: 'ff0b90b5-bba6-4494-bc06-0847eabac9cb',
    module_order: 3,
    title: 'Clinical & Soft Tissue Examination',
    subtitle: 'Evaluating prosthetic space, smile line, keratinized mucosa, and occlusion',
    category: 'General',
    category_tag: 'Clinical Exam',
    badge: null,
    image_url: 'https://ik.imagekit.io/Belahda/Implantium/Stage2/clinical_exam.jpg',
    items: [],
    content_data: {
      gauges: [
        {
          id: 'interarch',
          max: 16,
          min: 4,
          step: 0.5,
          unit: 'mm',
          label: 'Vertical Interarch Restorative Space',
          default_value: 9,
          zones: [
            {
              title: 'Insufficient Space (< 7 mm)',
              status: 'contraindicated',
              range_min: 4,
              range_max: 7,
              explanation:
                'Too tight for abutment height, crown thickness, and occlusal clearance. Requires orthodontic intrusion, enameloplasty of opposing tooth, or surgical alveoloplasty before implant placement.',
            },
            {
              title: 'Borderline Space (7 – 8 mm)',
              status: 'permitted',
              range_min: 7,
              range_max: 8,
              explanation:
                'Permitted using screw-retained monolithic zirconia crowns or custom low-profile titanium bases (Ti-Base) to avoid cement retention.',
            },
            {
              title: 'Ideal Restorative Space (8 – 12 mm)',
              status: 'normal',
              range_min: 8,
              range_max: 12,
              explanation:
                'Optimal vertical space for standard abutments, proper emergence profile, and both screw-retained or cement-retained prostheses.',
            },
          ],
        },
      ],
      permitted_summary: [
        'Keratinized mucosa width ≥ 2 mm around the future implant neck for long-term plaque control.',
        'Mouth opening ≥ 35–40 mm to accommodate surgical handpiece and posterior drills.',
        'Controlled nocturnal bruxism: Permitted ONLY with increased implant number/diameter, splinted crowns, and a mandatory hard occlusal nightguard.',
      ],
      diagnostic_importance:
        'An implant is a prosthetically driven restoration. Even with abundant bone, inadequate interarch space, severe bruxism, or lack of keratinized tissue leads to mechanical fracture or chronic peri-implant mucositis.',
      contraindicated_summary: [
        'Active untreated periodontitis, acute periapical pathology at adjacent teeth, or poor oral hygiene.',
        'Thin scalloped gingival biotype in a high smile line without simultaneous connective tissue grafting (high risk of mid-facial recession and grey titanium show-through).',
        'Mesiodistal edentulous span < 6 mm for a standard implant (risks damaging adjacent periodontal ligaments).',
      ],
      treatment_planning_rule:
        'Plan from the crown down (Prosthetically Driven Implantology). Verify mesiodistal span (minimum 7 mm for a 4.0 mm implant) and ensure at least 2 mm of thick keratinized tissue will remain buccally.',
    },
  },
  {
    id: '2e108575-4e98-4d2d-aaf0-4b9902715db6',
    module_order: 3,
    title: 'Implant Treatment Sequence (6 Phases)',
    subtitle: null,
    category: 'Clinical Workflow',
    category_tag: null,
    badge: 'Step-by-Step Protocol',
    image_url: null,
    content_data: null,
    items: [
      {
        term: '1. Initial Consultation & Diagnostic Workup',
        benchmark: 'Medical/dental history, radiographs & diagnostic casts',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2003.jpg',
        alert_level: 'info',
        clinical_pearl:
          'Review medical and dental history, perform clinical and radiographic exams, present treatment alternatives, take diagnostic casts, and order CT scans, wax-ups, medical clearances, or specialist consultations.',
      },
      {
        term: '2. Confirmation & Pre-Op Documentation',
        benchmark: 'Diagnostic wax-up, lab tests & informed consent',
        alert_level: 'warning',
        clinical_pearl:
          'Verify the prosthetic goal using a diagnostic wax-up on duplicate casts, finalize the treatment plan, review pre-op blood work, issue prescriptions/post-op instructions, obtain signed consent, and capture baseline clinical photos.',
      },
      {
        term: '3. Presurgical Restorative Preparation',
        benchmark: 'Disease control, occlusion & surgical stent',
        alert_level: 'warning',
        clinical_pearl:
          'Eliminate active caries, extract hopeless teeth, place provisional restorations, complete periodontal therapy, level the occlusal plane, condition soft tissues, and fabricate a surgical guide stent if intraoral anatomy changed.',
      },
      {
        term: '4. Two-Stage Implant Surgery',
        benchmark: 'Stage I placement -> Healing -> Stage II uncovery',
        alert_level: 'critical',
        clinical_pearl:
          'Execute Stage I fixture placement, allow uninterrupted osseointegration during the healing phase, and perform Stage II permucosal extension (healing abutment connection) to initiate controlled loading.',
      },
      {
        term: '5. Prosthodontics & Progressive Bone Loading',
        benchmark: 'Gradual occlusal loading from provisional to final',
        alert_level: 'info',
        clinical_pearl:
          'Progress from initial abutment preparation and impression to final abutment selection, framework/wax try-in, initial provisional delivery for progressive bone adaptation, and definitive prosthesis delivery.',
      },
      {
        term: '6. Long-Term Implant Maintenance',
        benchmark: '3–4 month recalls (Year 1) + periodic radiographs',
        alert_level: 'info',
        clinical_pearl:
          'Schedule professional recall visits every 3 to 4 months during the first year, take control radiographs at 6 months and annually for 3 years (then as clinically indicated), and reinforce patient home-care hygiene.',
      },
    ],
  },
  {
    id: '059d61ed-1d50-4ab8-bf09-5dcafe896cf4',
    module_order: 4,
    title: 'Radiographic & CBCT 3D Safety Margins',
    subtitle: 'Measuring bone volume and anatomical danger zones in millimeters',
    category: 'General',
    category_tag: 'CBCT & Radiology',
    badge: null,
    image_url: 'https://ik.imagekit.io/Belahda/Implantium/Stage2/cbct_safety.jpg',
    items: [],
    content_data: {
      gauges: [
        {
          id: 'bone_width',
          max: 9,
          min: 3,
          step: 0.5,
          unit: 'mm',
          label: 'Buccolingual Ridge Width',
          default_value: 6.5,
          zones: [
            {
              title: 'Severe Horizontal Deficiency (< 4.5 mm)',
              status: 'contraindicated',
              range_min: 3,
              range_max: 4.5,
              explanation:
                'Insufficient bone to maintain 1.5 mm buccal and lingual plates around even a narrow implant. Contraindicated without staged Guided Bone Regeneration (GBR) or Ridge Splitting.',
            },
            {
              title: 'Narrow Ridge (4.5 – 5.5 mm)',
              status: 'permitted',
              range_min: 4.5,
              range_max: 5.5,
              explanation:
                'Permitted using narrow-diameter implants (3.0–3.5 mm) in low-stress zones (lateral incisors/mandibular incisors) OR simultaneous buccal contour grafting.',
            },
            {
              title: 'Ideal Ridge Width (≥ 6.0 mm)',
              status: 'normal',
              range_min: 6,
              range_max: 9,
              explanation:
                'Allows placement of a standard 4.0–4.3 mm implant while preserving ≥ 1.5–2.0 mm of buccal cortical plate to prevent future crestal bone resorption.',
            },
          ],
        },
        {
          id: 'nerve_margin',
          max: 5,
          min: 0.5,
          step: 0.5,
          unit: 'mm',
          label: 'Safety Distance Above Inferior Alveolar Nerve',
          default_value: 2.5,
          zones: [
            {
              title: 'Danger Zone (< 2.0 mm)',
              status: 'contraindicated',
              range_min: 0.5,
              range_max: 2,
              explanation:
                'High risk of mechanical compression or drill tip invasion into the mandibular canal (drill tips extend 0.5–1.0 mm beyond nominal length), causing permanent lip/chin paresthesia.',
            },
            {
              title: 'Mandatory Safe Margin (≥ 2.0 mm)',
              status: 'normal',
              range_min: 2,
              range_max: 5,
              explanation:
                'Gold-standard safety buffer above the superior border of the inferior alveolar canal and 5 mm anterior to the mental foramen (to avoid the anterior loop).',
            },
          ],
        },
      ],
      permitted_summary: [
        'Minimum 1.5 mm horizontal distance between the implant body and an adjacent natural tooth root.',
        'Minimum 3.0 mm horizontal distance between two adjacent implants to preserve the interimplant bone peak and papilla.',
        'Posterior maxilla subantral height ≥ 8 mm for standard placement, or 5–7 mm with internal transcrestal sinus elevation.',
      ],
      diagnostic_importance:
        '2D panoramic radiographs (OPG) suffer from 15–25% magnification distortion and cannot show buccolingual bone width or lingual undercuts. A 3D CBCT scan is mandatory to prevent nerve paresthesia, arterial hemorrhage, and sinus perforation.',
      contraindicated_summary: [
        'Placing implants based solely on a 2D OPG in the posterior mandible or anterior maxilla.',
        'Ignoring submandibular fossa lingual undercuts (risk of lingual plate perforation and sublingual artery hemorrhage).',
        'Subantral bone height < 4 mm without staged lateral window sinus augmentation.',
      ],
      treatment_planning_rule:
        'Apply the 1.5–2–3 Rule on every CBCT cross-section: 1.5 mm from adjacent teeth, 1.5–2.0 mm buccal bone thickness, 2.0 mm above the nerve canal, and 3.0 mm between adjacent implants.',
    },
  },
  {
    id: '833c6619-76e5-401f-9ec9-873efd619d38',
    module_order: 4,
    title: 'The 5 Interconnected Selection Factors',
    subtitle: null,
    category: 'Case Selection Pillars',
    category_tag: null,
    badge: 'Decision Framework',
    image_url: null,
    content_data: null,
    items: [
      {
        term: 'Interconnect & Interact Principle',
        benchmark: '5 interdependent clinical variables',
        alert_level: 'warning',
        clinical_pearl:
          'Successful implant therapy relies on the continuous interaction among five core pillars: (1) The Patient, (2) The Implant System, (3) The Anatomical Site, (4) The Surgical Procedure, and (5) The Prosthetic Procedure.',
      },
    ],
  },
  {
    id: '9e41f545-8bc5-421d-b78d-30147f953800',
    module_order: 5,
    title: 'Bone Density (Misch D1–D4) & Implant Selection',
    subtitle: 'Matching drilling protocols, macro-design, and loading times to bone quality',
    category: 'General',
    category_tag: 'Bone & Biomechanics',
    badge: null,
    image_url: 'https://ik.imagekit.io/Belahda/Implantium/Stage2/bone_density.jpg',
    items: [],
    content_data: {
      gauges: [
        {
          id: 'misch_density',
          max: 4,
          min: 1,
          step: 1,
          unit: 'Class',
          label: 'Misch Bone Density Classification (D1 to D4)',
          default_value: 2,
          zones: [
            {
              title: 'D1: Dense Cortical Bone (Oak Wood Feel)',
              status: 'permitted',
              range_min: 1,
              range_max: 1,
              explanation:
                'Found in anterior atrophic mandible (>1250 HU). High primary stability but poor blood supply. Requires profuse external/internal irrigation, slow drilling, and a bone tap/countersink to prevent pressure necrosis.',
            },
            {
              title: 'D2: Thick Cortical + Coarse Trabecular (Pine Wood)',
              status: 'normal',
              range_min: 2,
              range_max: 2,
              explanation:
                'Ideal bone quality (850–1250 HU), common in anterior maxilla and posterior mandible. Excellent blood supply and primary stability. Standard drilling protocol and predictable 3-month loading.',
            },
            {
              title: 'D3: Thin Cortical + Fine Trabecular (Balsa Wood)',
              status: 'permitted',
              range_min: 3,
              range_max: 3,
              explanation:
                'Common in anterior/posterior maxilla (350–850 HU). Requires under-preparation (skipping final drill), tapered self-tapping implant design, and 4–5 months healing.',
            },
            {
              title: 'D4: Fine Trabecular / Very Soft Bone (Styrofoam)',
              status: 'contraindicated',
              range_min: 4,
              range_max: 4,
              explanation:
                'Posterior maxilla (<350 HU). Highest failure risk if overloaded early. Avoid standard twist drills; use osseodensification (Densah burs) or osteotomes, aggressive deep threads, and 6 months submerged healing.',
            },
          ],
        },
      ],
      permitted_summary: [
        'Tapered implants with aggressive thread pitch in D3/D4 bone to maximize lateral bone compression.',
        'Osseodensification (counter-clockwise drilling) in soft maxillary bone to increase bone-to-implant contact.',
        'Minimum insertion torque of 30–35 Ncm if considering immediate provisionalization (non-occlusal).',
      ],
      diagnostic_importance:
        'Bone density determines primary mechanical stability, stress distribution at the crest, drilling speed/torque protocol, and the required healing duration before prosthetic loading.',
      contraindicated_summary: [
        'Immediate occlusal loading in D4 bone or when insertion torque is < 30 Ncm.',
        'Using aggressive tapered implants in D1 dense bone without pre-tapping (causes excessive insertion torque > 50 Ncm and marginal bone necrosis).',
        'Overheating bone above 47°C for > 1 minute during D1 osteotomy.',
      ],
      treatment_planning_rule:
        'Adapt your surgical drills to the bone density seen on CBCT: tap and cool heavily in D1, follow standard sequence in D2, under-prepare in D3, and osseodensify without extracting bone in D4.',
    },
  },
  {
    id: '92f85dbf-bee2-4977-85fa-23d13dcf658a',
    module_order: 5,
    title: 'Age Group & Physiological Considerations',
    subtitle: null,
    category: 'Patient Selection — Systemic Factors',
    category_tag: null,
    badge: 'Systemic Screen',
    image_url: null,
    content_data: null,
    items: [
      {
        term: 'Young Patients (Incomplete Craniofacial Growth)',
        benchmark: 'Wait until cessation of skeletal growth',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2015.jpg',
        alert_level: 'critical',
        clinical_pearl:
          'Ankylosed osseointegrated implants do not erupt or adapt to vertical alveolar growth, causing the implant crown to end up in infraocclusion / supraocclusion discrepancy relative to adjacent natural teeth.',
      },
      {
        term: 'Elderly Patients (Osteoporotic & Healing Profile)',
        benchmark: 'Bone density, infection & slow remodeling',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2014.jpg',
        alert_level: 'warning',
        clinical_pearl:
          'Advanced age is not an absolute contraindication, but requires careful evaluation for (1) osteoporotic trabecular bone architecture, (2) higher susceptibility to infection, and (3) slower bone healing and remodeling rates.',
      },
    ],
  },
  {
    id: 'e59f933c-666f-4ca8-bc9a-56a4ccc34c1b',
    module_order: 6,
    title: 'Substance Abuse & Medical Risk Screening',
    subtitle: null,
    category: 'Patient Selection — Systemic Factors',
    category_tag: null,
    badge: 'Risk Assessment',
    image_url: null,
    content_data: null,
    items: [
      {
        term: 'Tobacco Use (Smoking)',
        benchmark: '~10% higher implant failure rate',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2017.jpg',
        alert_level: 'critical',
        clinical_pearl:
          'Nicotine and vasoconstriction reduce gingival and osseous blood supply, leading to a ~10% increase in failure rate. Strict smoking cessation protocol is required both pre- and post-implant surgery.',
      },
      {
        term: 'Alcohol & Drug Abuse',
        benchmark: 'Synergistic toxicity & impaired healing',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2018.jpg',
        alert_level: 'critical',
        clinical_pearl:
          'Alcohol has a synergistic destructive effect with tobacco, impairs neuromuscular coordination and oral hygiene compliance, and directly interferes with postoperative tissue healing and treatment outcomes.',
      },
      {
        term: 'Systemic & Medical Conditions Checklist',
        benchmark: 'Absolute vs. relative systemic modifiers',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2019.jpg',
        alert_level: 'warning',
        clinical_pearl:
          'Screen thoroughly for: Immunocompromised status, Blood dyscrasias, Ectodermal dysplasia, Erosive lichen planus, Uncontrolled Type 2 diabetes, Active chemotherapy & radiotherapy, Psychiatric disorders, Coronary artery disease, Hypertension, Long-standing steroid therapy, and Neuromuscular disorders.',
      },
    ],
  },
  {
    id: '887b1166-0219-4f7b-a731-38d76ae18609',
    module_order: 7,
    title: 'Saddle Area, Available Bone & Angulation',
    subtitle: null,
    category: 'Patient Selection — Local Factors',
    category_tag: null,
    badge: 'Anatomical & Biomechanical',
    image_url: null,
    content_data: null,
    items: [
      {
        term: '1.2.1. Surgical Access & Interarch Clearance',
        benchmark: 'Adequate mouth opening & instrument clearance',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2021.jpg',
        alert_level: 'warning',
        clinical_pearl:
          'Evaluate sufficient room for implant placement by accounting for implant body length, drill/handpiece head height, restorative component length, and adequate interarch mouth opening.',
      },
      {
        term: '1.2.2. Size of the Saddle Area',
        benchmark: 'Missing teeth count vs. planned implants',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2022.jpg',
        alert_level: 'info',
        clinical_pearl:
          'Assess the mesiodistal edentulous span (single-tooth gap, partially edentulous arch, or completely edentulous ridge) to determine the number of missing teeth and the optimal number and distribution of implants to replace them.',
      },
      {
        term: '1.2.3. Available Bone Dimensions & Minimum Width',
        benchmark: 'Height: 10–20 mm | Width: 3.5–5 mm (≥ 5 mm for 3.75 mm implant)',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2024.jpg',
        alert_level: 'critical',
        clinical_pearl:
          'Evaluate available bone height (10–20 mm), width (3.5–5 mm with at least 2 mm of surrounding bone), length, and angulation. For a 3.75-mm root-form implant, minimum ridge width is 5 mm midfacially and lingually. Greater implant-bone surface area reduces stress concentration and improves prognosis.',
      },
      {
        term: 'Crown-to-Implant Ratio & Axial Loading Alignment',
        benchmark: 'Align implant parallel to crown long axis & occlusal forces',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2025.jpg',
        alert_level: 'warning',
        clinical_pearl:
          'Avoid unfavorable crown-to-implant ratios (e.g., an 11 mm crown over an 11 mm or 8 mm implant creating excessive leverage). Ideally, place the implant aligned with occlusal forces and parallel to the long axis of the clinical restoration.',
      },
      {
        term: '1.2.4. Bone Orientation & Trajectory',
        benchmark: 'Determines spatial placement & angulation of implant body',
        image_url:
          'https://mvzyhmxcokuogcvwbfmv.supabase.co/storage/v1/object/public/Selection/4_Selections_1%20Page%2027.jpg',
        alert_level: 'warning',
        clinical_pearl:
          'Natural alveolar bone resorption alters ridge inclination (such as flared anterior maxillary trabecular trajectories), directly governing the surgical orientation and restorative angulation of the implant body.',
      },
    ],
  },
];

function getAlertStyle(level?: string) {
  const normalized = (level || 'info').toLowerCase();
  if (normalized === 'critical' || normalized === 'contraindicated') {
    return {
      label: normalized === 'contraindicated' ? 'Contraindicated' : 'Critical',
      badgeClass: 'bg-[#FEE2E2] text-[#991B1B] border-[#DC2626]',
      cardBorder: 'border-[#DC2626]/40',
      Icon: ShieldAlert,
      iconClass: 'text-[#DC2626]',
    };
  }
  if (normalized === 'warning' || normalized === 'permitted') {
    return {
      label: normalized === 'permitted' ? 'Permitted' : 'Caution',
      badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]',
      cardBorder: 'border-[#D97706]/40',
      Icon: AlertTriangle,
      iconClass: 'text-[#D97706]',
    };
  }
  if (normalized === 'normal') {
    return {
      label: 'Optimal',
      badgeClass: 'bg-[#D1FAE5] text-[#065F46] border-[#059669]',
      cardBorder: 'border-[#059669]/40',
      Icon: CheckCircle2,
      iconClass: 'text-[#059669]',
    };
  }
  return {
    label: 'Clinical Note',
    badgeClass: 'bg-[#DBEAFE] text-[#0F3460] border-[#0F3460]/30',
    cardBorder: 'border-[#0F3460]/20',
    Icon: Info,
    iconClass: 'text-[#0F3460]',
  };
}

function parseModuleRow(raw: Record<string, unknown>): Stage2ModuleRow {
  let items: Stage2ItemEntry[] = [];
  if (Array.isArray(raw.items)) {
    items = raw.items
      .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
      .map((entry) => ({
        term: typeof entry.term === 'string' ? entry.term : '',
        benchmark: typeof entry.benchmark === 'string' ? entry.benchmark : '',
        alert_level: typeof entry.alert_level === 'string' ? entry.alert_level : 'info',
        clinical_pearl: typeof entry.clinical_pearl === 'string' ? entry.clinical_pearl : '',
        image_url: typeof entry.image_url === 'string' ? entry.image_url : null,
      }))
      .filter((entry) => Boolean(entry.term));
  }

  let content_data: Stage2ContentData | null = null;
  if (raw.content_data && typeof raw.content_data === 'object' && !Array.isArray(raw.content_data)) {
    content_data = raw.content_data as Stage2ContentData;
  }

  return {
    id: String(raw.id ?? ''),
    module_order: Number(raw.module_order ?? 0),
    title: typeof raw.title === 'string' ? raw.title : 'Clinical Module',
    subtitle: typeof raw.subtitle === 'string' ? raw.subtitle : null,
    category: typeof raw.category === 'string' ? raw.category : null,
    category_tag: typeof raw.category_tag === 'string' ? raw.category_tag : null,
    badge: typeof raw.badge === 'string' ? raw.badge : null,
    image_url: typeof raw.image_url === 'string' ? raw.image_url : null,
    items,
    content_data,
  };
}

export async function fetchStage2Modules(): Promise<Stage2ModuleRow[]> {
  try {
    const { data, error } = await supabase
      .from('stage_2_modules')
      .select('*')
      .order('module_order', { ascending: true });

    if (!error && Array.isArray(data) && data.length > 0) {
      return data
        .map((row) => parseModuleRow(row as Record<string, unknown>))
        .sort((a, b) => a.module_order - b.module_order);
    }

    if (error && !error.code && /failed to fetch|network/i.test(error.message || '')) {
      const restUrl = `${SUPABASE_URL}/rest/v1/stage_2_modules?select=*&order=module_order.asc`;
      const response = await fetch(restUrl, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          Accept: 'application/json',
        },
      });
      if (response.ok) {
        const json = (await response.json()) as unknown;
        if (Array.isArray(json) && json.length > 0) {
          return json
            .map((row) => parseModuleRow(row as Record<string, unknown>))
            .sort((a, b) => a.module_order - b.module_order);
        }
      }
    }
  } catch {
    // Fall back seamlessly to built-in Stage 2 modules
  }

  return [...FALLBACK_STAGE2_MODULES].sort((a, b) => a.module_order - b.module_order);
}

interface Stage2ModulesSectionProps {
  modules?: Stage2ModuleRow[];
  sectionTitle?: string;
  sectionSubtitle?: string;
  defaultExpandAll?: boolean;
  hideHeader?: boolean;
}

export const Stage2ModulesSection: React.FC<Stage2ModulesSectionProps> = ({
  modules: controlledModules,
  sectionTitle = 'Stage 2: Pretreatment Evaluation & Patient Selection',
  sectionSubtitle = 'Step-by-step systemic workup, treatment sequence, and clinical image guides ordered from Module 1 to 7',
  defaultExpandAll = false,
  hideHeader = false,
}) => {
  const [internalModules, setInternalModules] = useState<Stage2ModuleRow[]>(() =>
    [...FALLBACK_STAGE2_MODULES].sort((a, b) => a.module_order - b.module_order)
  );
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [gaugeValues, setGaugeValues] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(!controlledModules);

  const modules = useMemo(() => {
    const source = controlledModules ?? internalModules;
    return [...source].sort((a, b) => a.module_order - b.module_order);
  }, [controlledModules, internalModules]);

  useEffect(() => {
    if (controlledModules) {
      setLoading(false);
      return;
    }
    let active = true;
    fetchStage2Modules().then((rows) => {
      if (!active) return;
      setInternalModules(rows);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [controlledModules]);

  useEffect(() => {
    if (modules.length === 0) return;
    if (defaultExpandAll) {
      const next: Record<string, boolean> = {};
      modules.forEach((m) => {
        next[m.id] = true;
      });
      setExpandedIds(next);
    } else {
      const firstItemsModule = modules.find((m) => Array.isArray(m.items) && m.items.length > 0);
      const defaultId = (firstItemsModule ?? modules[0]).id;
      setExpandedIds((prev) =>
        Object.keys(prev).length > 0 ? prev : { [defaultId]: true }
      );
    }
  }, [modules, defaultExpandAll]);

  const allExpanded = useMemo(
    () => modules.length > 0 && modules.every((m) => Boolean(expandedIds[m.id])),
    [modules, expandedIds]
  );

  const toggleModule = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      modules.forEach((m) => {
        next[m.id] = true;
      });
      setExpandedIds(next);
    }
  };

  const resolveGaugeZone = (gauge: Stage2Gauge, value: number): Stage2GaugeZone | undefined => {
    return (
      gauge.zones.find((z) => value >= z.range_min && value <= z.range_max) ??
      gauge.zones[gauge.zones.length - 1]
    );
  };

  return (
    <section dir="ltr" className="space-y-4 text-left">
      {/* Stage 2 Pretreatment Modules Header */}
      {!hideHeader && (
        <div className="bg-[#0F3460] border border-[#F5EFE6]/15 rounded-2xl p-4 sm:p-5 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] text-[#0F3460] flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                  {sectionTitle}
                </h2>
                <p className="text-xs sm:text-sm text-white/80 mt-0.5 leading-relaxed">
                  {sectionSubtitle}
                </p>
              </div>
            </div>

            {modules.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-mono-num font-bold text-[#DBEAFE]">
                  {modules.length} Modules
                </span>
                <button
                  type="button"
                  onClick={toggleExpandAll}
                  className="btn-press min-h-[40px] px-3.5 rounded-xl bg-[#F5EFE6] text-[#0F3460] text-xs font-bold hover:bg-white transition-colors whitespace-nowrap shrink-0"
                >
                  {allExpanded ? 'Collapse All' : 'Expand All'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Accordion List of All stage_2_modules Ordered by module_order ASC */}
      {loading && modules.length === 0 ? (
        <div className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl p-6 text-center text-sm text-[#1E2229]">
          Loading Stage 2 modules...
        </div>
      ) : (
        <div className="space-y-3">
          {modules.map((mod) => {
            const isOpen = Boolean(expandedIds[mod.id]);
            const itemCount = mod.items?.length ?? 0;
            const categoryLabel = mod.category_tag || mod.category || 'Clinical Protocol';
            const contentData = mod.content_data;

            return (
              <article
                key={mod.id}
                className="bg-[#F5EFE6] border border-[#0F3460]/20 rounded-2xl overflow-hidden text-[#1E2229] shadow-sm"
              >
                {/* Accordion Header */}
                <div className="flex items-start sm:items-center justify-between gap-2 p-4 sm:p-5 bg-[#F5EFE6] hover:bg-[#EDE5D8]/60 transition-colors">
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id)}
                    aria-expanded={isOpen}
                    className="flex-1 min-w-0 flex items-start gap-3 text-left"
                  >
                    <span className="mt-0.5 shrink-0 inline-flex items-center justify-center min-w-[32px] h-8 px-2 rounded-lg bg-[#0F3460] text-white font-mono-num text-xs font-extrabold">
                      {mod.module_order}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F3460]">
                          {categoryLabel}
                        </span>
                        {mod.badge && (
                          <span className="px-2 py-0.5 rounded-md bg-[#0F3460]/10 border border-[#0F3460]/20 text-[11px] font-semibold text-[#0F3460]">
                            {mod.badge}
                          </span>
                        )}
                        {itemCount > 0 && (
                          <span className="text-[11px] font-mono-num font-semibold text-[#1E2229]/70">
                            · {itemCount} {itemCount === 1 ? 'Topic' : 'Topics'}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-[#1E2229] leading-snug whitespace-normal break-words">
                        {mod.title}
                      </h3>

                      {mod.subtitle && (
                        <p className="text-xs text-[#1E2229]/75 leading-relaxed whitespace-normal break-words">
                          {mod.subtitle}
                        </p>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakAnatomyTerm(
                          `${mod.title}. ${mod.subtitle || ''}`,
                          true,
                          0.9
                        );
                      }}
                      aria-label={`Pronounce ${mod.title}`}
                      title="Listen in English"
                      className="btn-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl bg-white border border-[#0F3460]/20 text-[#0F3460] hover:bg-[#0F3460] hover:text-white transition-colors"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleModule(mod.id)}
                      aria-label={isOpen ? `Collapse ${mod.title}` : `Expand ${mod.title}`}
                      className="btn-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl bg-[#0F3460] text-white hover:opacity-90 transition-opacity"
                    >
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Accordion Expanded Body */}
                {isOpen && (
                  <div className="border-t border-[#0F3460]/15 p-4 sm:p-5 space-y-4 bg-[#F5EFE6]">
                    {/* Items List Cards */}
                    {mod.items && mod.items.length > 0 && (
                      <div className="space-y-3">
                        {mod.items.map((item, idx) => {
                          const style = getAlertStyle(item.alert_level);
                          const AlertIcon = style.Icon;
                          const hasImage =
                            typeof item.image_url === 'string' && item.image_url.trim().length > 0;

                          return (
                            <div
                              key={`${mod.id}-item-${idx}`}
                              className={`bg-white border ${style.cardBorder} rounded-xl p-4 space-y-2.5`}
                            >
                              {/* Item Title + Alert Badge + Audio */}
                              <div className="flex items-start justify-between gap-2.5">
                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold ${style.badgeClass}`}
                                    >
                                      <AlertIcon className={`w-3.5 h-3.5 shrink-0 ${style.iconClass}`} />
                                      <span>{style.label}</span>
                                    </span>
                                  </div>
                                  <h4 className="text-sm sm:text-base font-bold text-[#1E2229] leading-snug whitespace-normal break-words">
                                    {item.term}
                                  </h4>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    speakAnatomyTerm(
                                      `${item.term}. ${item.benchmark}. ${item.clinical_pearl}`,
                                      true,
                                      0.9
                                    )
                                  }
                                  aria-label={`Pronounce ${item.term}`}
                                  title="Listen in English"
                                  className="btn-press min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center rounded-xl bg-[#F5EFE6] border border-[#0F3460]/20 text-[#0F3460] hover:bg-[#0F3460] hover:text-white transition-colors"
                                >
                                  <Volume2 className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Benchmark Box */}
                              {item.benchmark && (
                                <div className="rounded-xl bg-[#F5EFE6] border border-[#0F3460]/20 px-3.5 py-2.5">
                                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F3460]">
                                    Clinical Benchmark
                                  </div>
                                  <p className="text-xs sm:text-sm font-semibold text-[#1E2229] mt-0.5 whitespace-normal break-words">
                                    {item.benchmark}
                                  </p>
                                </div>
                              )}

                              {/* Clinical Image (strictly between benchmark and clinical_pearl) */}
                              {hasImage && (
                                <img
                                  src={item.image_url!}
                                  alt={item.term}
                                  className="w-full max-h-56 object-contain rounded-xl border border-[#0F3460]/20 bg-[#1E2229] my-2"
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              )}

                              {/* Clinical Pearl Text */}
                              {item.clinical_pearl && (
                                <p className="text-sm text-[#1E2229] leading-relaxed whitespace-normal break-words">
                                  {item.clinical_pearl}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Content Data Rich Modules (Orders 1–5) */}
                    {contentData && (
                      <div className="space-y-4">
                        {mod.image_url && mod.image_url.trim().length > 0 && (
                          <img
                            src={mod.image_url}
                            alt={mod.title}
                            className="w-full max-h-64 object-contain rounded-xl border border-[#0F3460]/20 bg-[#1E2229] my-2"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        )}

                        {contentData.diagnostic_importance && (
                          <div className="bg-white border border-[#0F3460]/20 rounded-xl p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F3460]">
                                <BookOpen className="w-4 h-4 shrink-0" />
                                <span>Diagnostic Importance</span>
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  speakAnatomyTerm(contentData.diagnostic_importance || '', true, 0.9)
                                }
                                aria-label="Listen to diagnostic importance"
                                className="btn-press min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg bg-[#F5EFE6] border border-[#0F3460]/20 text-[#0F3460] hover:bg-[#0F3460] hover:text-white transition-colors"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-sm text-[#1E2229] leading-relaxed whitespace-normal break-words">
                              {contentData.diagnostic_importance}
                            </p>
                          </div>
                        )}

                        {/* Interactive Threshold Gauges */}
                        {contentData.gauges && contentData.gauges.length > 0 && (
                          <div className="space-y-3">
                            {contentData.gauges.map((gauge) => {
                              const gaugeKey = `${mod.id}:${gauge.id}`;
                              const value = gaugeValues[gaugeKey] ?? gauge.default_value;
                              const activeZone = resolveGaugeZone(gauge, value);
                              const zoneStyle = getAlertStyle(activeZone?.status);
                              const ZoneIcon = zoneStyle.Icon;

                              return (
                                <div
                                  key={gaugeKey}
                                  className="bg-white border border-[#0F3460]/20 rounded-xl p-4 space-y-3"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0F3460]">
                                      <SlidersHorizontal className="w-4 h-4 shrink-0" />
                                      <span>{gauge.label}</span>
                                    </span>
                                    <span className="px-2.5 py-1 rounded-lg bg-[#0F3460] text-white font-mono-num text-xs font-bold">
                                      {value} {gauge.unit}
                                    </span>
                                  </div>

                                  <input
                                    type="range"
                                    min={gauge.min}
                                    max={gauge.max}
                                    step={gauge.step}
                                    value={value}
                                    onChange={(e) =>
                                      setGaugeValues((prev) => ({
                                        ...prev,
                                        [gaugeKey]: Number(e.target.value),
                                      }))
                                    }
                                    aria-label={gauge.label}
                                    className="w-full accent-[#0F3460] cursor-pointer"
                                  />

                                  {activeZone && (
                                    <div className={`rounded-xl border p-3 space-y-1.5 ${zoneStyle.badgeClass}`}>
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                                          <ZoneIcon className={`w-4 h-4 shrink-0 ${zoneStyle.iconClass}`} />
                                          <span>{activeZone.title}</span>
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            speakAnatomyTerm(
                                              `${activeZone.title}. ${activeZone.explanation}`,
                                              true,
                                              0.9
                                            )
                                          }
                                          aria-label={`Pronounce ${activeZone.title}`}
                                          className="btn-press min-h-[30px] min-w-[30px] flex items-center justify-center rounded-lg bg-white/80 text-[#0F3460] border border-[#0F3460]/20 hover:bg-[#0F3460] hover:text-white transition-colors"
                                        >
                                          <Volume2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                      <p className="text-xs sm:text-sm leading-relaxed text-[#1E2229] whitespace-normal break-words">
                                        {activeZone.explanation}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Permitted vs Contraindicated Lists */}
                        {(contentData.permitted_summary?.length ||
                          contentData.contraindicated_summary?.length) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {contentData.permitted_summary &&
                              contentData.permitted_summary.length > 0 && (
                                <div className="bg-white border border-[#059669]/40 rounded-xl p-4 space-y-2">
                                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#065F46]">
                                    <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                                    <span>Permitted Conditions</span>
                                  </div>
                                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#1E2229] leading-relaxed">
                                    {contentData.permitted_summary.map((line, i) => (
                                      <li key={i} className="flex items-start gap-2">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
                                        <span className="whitespace-normal break-words">{line}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                            {contentData.contraindicated_summary &&
                              contentData.contraindicated_summary.length > 0 && (
                                <div className="bg-white border border-[#DC2626]/40 rounded-xl p-4 space-y-2">
                                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#991B1B]">
                                    <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
                                    <span>Contraindicated / High Risk</span>
                                  </div>
                                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#1E2229] leading-relaxed">
                                    {contentData.contraindicated_summary.map((line, i) => (
                                      <li key={i} className="flex items-start gap-2">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#DC2626] shrink-0" />
                                        <span className="whitespace-normal break-words">{line}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                          </div>
                        )}

                        {contentData.treatment_planning_rule && (
                          <div className="rounded-xl bg-[#0F3460] text-white p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#DBEAFE]">
                                Clinical Rule
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  speakAnatomyTerm(contentData.treatment_planning_rule || '', true, 0.9)
                                }
                                aria-label="Listen to clinical rule"
                                className="btn-press min-h-[30px] min-w-[30px] flex items-center justify-center rounded-lg bg-[#1E2229] text-white border border-[#F5EFE6]/20 hover:bg-[#F5EFE6] hover:text-[#0F3460] transition-colors"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-xs sm:text-sm leading-relaxed text-white/95 whitespace-normal break-words">
                              {contentData.treatment_planning_rule}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
