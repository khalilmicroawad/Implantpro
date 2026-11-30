import type { ClinicalStepSeverity } from '../types/implant';

export interface ClinicalDetailPayload {
  heading: string;
  badge: string;
  severity: ClinicalStepSeverity;
  detail: string;
  categoryLabel?: string;
  speakTerm?: string;
}

export const CLINICAL_TERM_GLOSSARY: Record<string, ClinicalDetailPayload> = {
  'iv bisphosphonates': {
    heading: 'IV Bisphosphonates',
    badge: 'High MRONJ Risk · Absolute',
    severity: 'critical',
    categoryLabel: 'Contraindications & Triage',
    speakTerm: 'Intravenous Bisphosphonates',
    detail:
      'Why it matters: Intravenous antiresorptive therapy (such as zoledronic acid) severely suppresses bone remodeling and angiogenesis in the jaws, creating a high risk of Medication-Related Osteonecrosis of the Jaw (MRONJ). What to do: Elective dental implants are contraindicated; coordinate with the patient’s physician and consider non-surgical prosthetic alternatives.',
  },
  'recent mi <6m': {
    heading: 'Recent MI or CVA (< 6 Months)',
    badge: 'Delay ≥ 6 Months · Absolute',
    severity: 'critical',
    categoryLabel: 'Contraindications & Triage',
    speakTerm: 'Recent Myocardial Infarction or Stroke less than 6 months',
    detail:
      'Why it matters: Patients within 6 months of a Myocardial Infarction (MI) or Cerebrovascular Accident (CVA) carry high risk of re-infarction, arrhythmia, and instability under surgical stress or epinephrine. What to do: Defer all elective implant surgery until at least 6 months post-event and obtain written medical clearance from the cardiologist.',
  },
  'head/neck radiotherapy': {
    heading: 'Head & Neck Radiotherapy',
    badge: 'Osteoradionecrosis Risk',
    severity: 'critical',
    categoryLabel: 'Contraindications & Triage',
    detail:
      'Why it matters: High-dose jaw irradiation (> 50 Gy) causes endarteritis, hypocellularity, and hypovascular bone that struggles to osseointegrate and may develop osteoradionecrosis. What to do: Avoid standard elective placement in irradiated bone unless cleared by an oncology surgical team with strict hyperbaric/atraumatic protocols.',
  },
  'hba1c ≤ 7.0%': {
    heading: 'Glycemic Control (HbA1c ≤ 7.0%)',
    badge: 'HbA1c ≤ 7.0% Target',
    severity: 'caution',
    categoryLabel: 'Contraindications & Triage',
    speakTerm: 'Hemoglobin A1C less than or equal to 7.0 percent',
    detail:
      'Why it matters: Uncontrolled diabetes impairs neutrophil function, delays collagen synthesis, and reduces bone-to-implant contact during osseointegration. What to do: Verify a recent HbA1c lab value ≤ 7.0% before surgery; if elevated, refer to the physician for glycemic stabilization first.',
  },
  'smoking cessation protocol': {
    heading: 'Smoking Cessation Protocol',
    badge: 'Relative Contraindication',
    severity: 'caution',
    categoryLabel: 'Contraindications & Triage',
    detail:
      'Why it matters: Nicotine induces peripheral vasoconstriction, reduces gingival blood flow, and doubles early implant failure and peri-implantitis rates (especially > 10 cigarettes/day). What to do: Enforce a strict cessation protocol starting at least 1–2 weeks pre-op and continuing 4–8 weeks post-op.',
  },
  'oral bisphosphonates': {
    heading: 'Oral Bisphosphonates',
    badge: 'Relative Risk · Medical Consult',
    severity: 'caution',
    categoryLabel: 'Contraindications & Triage',
    detail:
      'Why it matters: Long-term oral bisphosphonates (> 3–4 years, especially with steroids) increase MRONJ risk, though far lower than IV dosing. What to do: Document exact drug duration, obtain physician consultation regarding risk/benefit or drug holiday, use atraumatic surgery, and achieve tension-free primary closure.',
  },
  'tooth-to-implant safety zone': {
    heading: 'Tooth-to-Implant Safety Zone',
    badge: '≥ 1.5 mm Clearance',
    severity: 'safe',
    categoryLabel: 'Clinical Space Rules',
    detail:
      'Why it matters: Placing an implant closer than 1.5 mm to an adjacent natural root compromises the interproximal bone crest and causes loss of the interdental papilla. What to do: Always preserve at least 1.5 mm horizontally between the implant shoulder and each neighboring tooth root.',
  },
  'implant-to-implant spacing': {
    heading: 'Implant-to-Implant Spacing',
    badge: '≥ 3.0 mm Between Fixtures',
    severity: 'info',
    categoryLabel: 'Clinical Space Rules',
    detail:
      'Why it matters: Two adjacent implants each undergo ~1.3–1.5 mm of lateral biologic width remodeling; if placed closer than 3.0 mm apart, their bone loss zones overlap and flatten the interimplant bone peak. What to do: Maintain at least 3.0 mm of horizontal bone between adjacent implant bodies.',
  },
  'total mesiodistal width': {
    heading: 'Minimum Horizontal Ridge Gap',
    badge: '≥ 7.0 mm Total Width',
    severity: 'info',
    categoryLabel: 'Clinical Space Rules',
    detail:
      'Why it matters: A standard 4.0 mm diameter implant needs 1.5 mm safety clearance on both mesial and distal sides (1.5 + 4.0 + 1.5 = 7.0 mm). What to do: Measure the edentulous span on models/CBCT; if < 7.0 mm, choose a narrow-diameter implant or consider orthodontic space opening.',
  },
  'interocclusal clearance': {
    heading: 'Vertical Interocclusal Clearance',
    badge: '7–8 mm Minimum Height',
    severity: 'caution',
    categoryLabel: 'Clinical Space Rules',
    detail:
      'Why it matters: Insufficient vertical space leaves too little room for the abutment screw height, crown thickness, and occlusal material, causing porcelain fracture or screw loosening. What to do: Confirm 7–8 mm from the alveolar crest to the opposing occlusal plane prior to surgery.',
  },
  'inferior alveolar canal': {
    heading: 'Inferior Alveolar Canal Safety Zone',
    badge: '2.0 mm Above Roof',
    severity: 'critical',
    categoryLabel: 'CBCT Safety Margins',
    detail:
      'Why it matters: Surgical drills have a sharp apical tip (up to 0.5–1.0 mm beyond the nominal depth marking), and mechanical compression or thermal injury near the Inferior Alveolar Nerve causes temporary or permanent lip paresthesia. What to do: Always stop the osteotomy and fixture apex at least 2.0 mm superior to the CBCT canal roof.',
  },
  'countersink + tap': {
    heading: 'D1 Dense Cortical Protocol (Countersink + Tap)',
    badge: 'D1 Bone · > 1250 HU',
    severity: 'info',
    categoryLabel: 'Bone Density Modification',
    detail:
      'Why it matters: D1 bone (typically anterior mandible) has thick, avascular cortical bone that generates excessive friction heat and seating torque (> 50 Ncm), risking pressure necrosis. What to do: Use the Countersink drill at the crest and pre-thread the osteotomy with a Bone Tap under copious chilled saline irrigation.',
  },
  'undersized osteotomy (-0.5 mm)': {
    heading: 'D4 Soft Trabecular Protocol (Undersized Osteotomy)',
    badge: 'D4 Bone · < 350 HU',
    severity: 'caution',
    categoryLabel: 'Bone Density Modification',
    detail:
      'Why it matters: D4 bone (typically posterior maxilla) has minimal cortex and sparse trabeculae, leading to low primary stability if drilled to full diameter. What to do: Skip the Countersink, undersize the final twist drill by 0.5 mm (or use osseodensification), and seat a tapered implant gently to achieve 25–35 Ncm stability.',
  },
  '2g amoxicillin': {
    heading: 'Pre-op Prophylactic Antibiotic',
    badge: '2g Amoxicillin · 1 Hr Prior',
    severity: 'safe',
    categoryLabel: 'Pre-op Protocol',
    detail:
      'Why it matters: A single high loading dose reaches peak tissue concentration right before incision, significantly lowering early bacterial contamination and implant loss. What to do: Administer 2 g Amoxicillin orally 1 hour before surgery (or 600 mg Clindamycin for penicillin-allergic patients).',
  },
  '0.12% chlorhexidine rinse': {
    heading: 'Intraoral Antiseptic Rinse',
    badge: '0.12% CHX · 60 Seconds',
    severity: 'safe',
    categoryLabel: 'Pre-op Protocol',
    detail:
      'Why it matters: Pre-incision chlorhexidine immediately cuts intraoral salivary bacterial counts by > 90%, protecting the open osteotomy from oral flora. What to do: Have the patient rinse thoroughly with 15 mL of 0.12% Chlorhexidine for 60 seconds immediately before draping and incision.',
  },
  'surgical guide verification': {
    heading: 'Surgical Guide Seating Verification',
    badge: 'Pre-Incision Check',
    severity: 'info',
    categoryLabel: 'Pre-op Protocol',
    detail:
      'Why it matters: Even a 1 mm rocking or incomplete seating of a tooth-supported surgical guide translates into several millimeters of angular deviation at the implant apex. What to do: Inspect full seating through every buccal inspection window on adjacent cusps before touching bone.',
  },
  cbct: {
    heading: 'CBCT 3D Cross-Sectional Imaging',
    badge: '3D Diagnostic Standard',
    severity: 'info',
    categoryLabel: 'Pre-op Assessment',
    detail:
      'Why it matters: Unlike 2D panoramic X-rays (which distort height by 15–25% and hide ridge width), CBCT gives exact 1:1 buccolingual width, bone density, and nerve/sinus anatomy. What to do: Measure ridge width (≥ 6.0 mm), available height, and vital structure margins on cross-sectional slices before ordering implants.',
  },
  'lance bur': {
    heading: 'Lance Bur (Cortical Marker)',
    badge: '800–1,000 RPM',
    severity: 'info',
    categoryLabel: 'Surgical Kit',
    detail:
      'Why it matters: A sharp pointed Lance Bur breaks through dense cortical bone at the exact planned mesiodistal and buccolingual point without skidding off sloped ridges. What to do: Penetrate 2–3 mm into the cortex at 800–1,000 RPM under continuous saline irrigation.',
  },
  'pilot drill': {
    heading: '2.0 mm Pilot Drill',
    badge: '2.0 mm · Working Depth',
    severity: 'info',
    categoryLabel: 'Surgical Kit',
    detail:
      'Why it matters: The 2.0 mm Pilot Drill establishes the permanent 3D angulation and final depth of the osteotomy. What to do: Drill with gentle intermittent pumping motions under heavy saline irrigation, aligning with the surgical guide or adjacent teeth.',
  },
  'paralleling pin': {
    heading: 'Paralleling Pin & Alignment Check',
    badge: 'After 2.0 mm Pilot',
    severity: 'safe',
    categoryLabel: 'Surgical Kit',
    detail:
      'Why it matters: Angulation errors are easiest to correct right after the thin 2.0 mm Pilot Drill before wider drills remove additional bone. What to do: Seat the Paralleling Pin and check mesiodistal and buccolingual parallelism from both facial and occlusal views (plus radiograph if near roots/nerve).',
  },
  'depth gauge': {
    heading: 'Calibrated Depth Gauge',
    badge: 'Verify 4 Bone Walls',
    severity: 'info',
    categoryLabel: 'Surgical Kit',
    detail:
      'Why it matters: Confirms the exact osteotomy depth matches the planned implant length and detects any hidden buccal/lingual fenestration or sinus perforation early. What to do: Sound the base and all four walls of the osteotomy gently before placing the fixture.',
  },
  countersink: {
    heading: 'Crestal Countersink Drill',
    badge: 'D1 Cortical Relief',
    severity: 'caution',
    categoryLabel: 'Surgical Kit',
    detail:
      'Why it matters: Relieves dense crestal cortical collar stress in D1 bone so the implant neck seats flush without inducing marginal bone necrosis. What to do: Use only in dense D1/D2 bone; avoid countersinking in soft D3/D4 bone where crestal cortex provides crucial primary stability.',
  },
  'bone tap': {
    heading: 'Bone Tap (Pre-Threading)',
    badge: 'Dense D1 Bone Only',
    severity: 'caution',
    categoryLabel: 'Surgical Kit',
    detail:
      'Why it matters: Cuts clean internal screw threads into hard D1 cortical bone so the implant does not bind or exceed 50 Ncm insertion torque. What to do: Run at slow speed (15–20 RPM) with reverse exit in D1 bone only.',
  },
  physiodispenser: {
    heading: 'Physiodispenser Calibration',
    badge: '20:1 Contra-Angle',
    severity: 'info',
    categoryLabel: 'Surgical Setup',
    detail:
      'Why it matters: Standard restorative handpieces lack torque control and overheat bone. A 20:1 surgical contra-angle delivers high torque at controlled RPM with sterile saline cooling. What to do: Confirm 20:1 ratio, prime sterile 0.9% saline pump, and set 800–1,200 RPM for drilling vs 20–25 RPM for insertion.',
  },
  'torque wrench': {
    heading: 'Calibrated Torque Wrench',
    badge: '30–45 Ncm Target',
    severity: 'safe',
    categoryLabel: 'Surgical Setup',
    detail:
      'Why it matters: Verifies final primary stability precisely without stripping bone threads or under-seating prosthetic abutment screws. What to do: Use the surgical ratchet to confirm 30–45 Ncm final seating torque, and later torque final prosthetic screws to 30–35 Ncm.',
  },
  'saline irrigation': {
    heading: 'Chilled Sterile Saline Irrigation',
    badge: '< 47°C Thermal Limit',
    severity: 'critical',
    categoryLabel: 'Thermal Bone Protection',
    detail:
      'Why it matters: Bone necrosis occurs if temperature exceeds 47°C for 1 minute, causing fibrous encapsulation instead of osseointegration. What to do: Use external/internal chilled 0.9% sterile saline at maximum flow and pump the drill in/out every 3–4 seconds.',
  },
  'insertion torque': {
    heading: 'Implant Insertion Torque',
    badge: '30–45 Ncm Ideal',
    severity: 'safe',
    categoryLabel: 'Implant Insertion',
    detail:
      'Why it matters: Insertion torque reflects mechanical primary stability at placement; < 20 Ncm risks micromotion, while > 50 Ncm causes cortical pressure necrosis. What to do: Seat slowly at 20–25 RPM and aim for 30–45 Ncm final seating torque.',
  },
  'crestal incision': {
    heading: 'Mid-Crestal Incision',
    badge: 'Bisect Keratinized Tissue',
    severity: 'safe',
    categoryLabel: 'Flap Design',
    detail:
      'Why it matters: Splitting the band of keratinized mucosa evenly preserves firm attached tissue on both buccal and lingual/palatal sides of the future crown. What to do: Incise cleanly down to bone in one confident stroke with a fresh 15C blade.',
  },
  '15c blade': {
    heading: 'No. 15C Surgical Blade',
    badge: 'Precision Micro-Incision',
    severity: 'info',
    categoryLabel: 'Flap Design',
    detail:
      'Why it matters: The narrower, elongated tip of a 15C blade navigates interdental papillae and sulcular crevices cleanly without tearing thin soft tissue. What to do: Hold perpendicular to bone during crestal and sulcular incisions, and replace if dull.',
  },
  'mucoperiosteal flap': {
    heading: 'Full-Thickness Mucoperiosteal Flap',
    badge: 'Clean Subperiosteal Lift',
    severity: 'safe',
    categoryLabel: 'Flap Design',
    detail:
      'Why it matters: Elevating periosteum cleanly intact preserves the vascular plexus inside the flap and prevents bleeding or ragged tissue healing. What to do: Keep the periosteal elevator firmly against cortical bone while reflecting buccally and lingually.',
  },
  'keratinized mucosa': {
    heading: 'Keratinized Mucosa Band',
    badge: '≥ 2.0 mm Facial Width',
    severity: 'safe',
    categoryLabel: 'Soft Tissue Biology',
    detail:
      'Why it matters: At least 2.0 mm of firm keratinized gingiva around an implant resists brushing trauma, plaque accumulation, and peri-implant mucositis. What to do: Preserve keratinized tissue via mid-crestal incision or apically reposition it buccally.',
  },
  'periosteal release': {
    heading: 'Periosteal Scoring Release',
    badge: '1.0 mm Passive Closure',
    severity: 'caution',
    categoryLabel: 'Flap Design',
    detail:
      'Why it matters: Closing a flap under tension tears sutures, restricts capillary blood flow, and leads to wound dehiscence or membrane exposure. What to do: Score the inner periosteum ~1 mm deep apical to the mucogingival junction until the flap rests passively across the ridge.',
  },
  'trapezoidal flap': {
    heading: 'Trapezoidal (2-Vertical Release) Flap',
    badge: 'Divergent Broad Base',
    severity: 'info',
    categoryLabel: 'Flap Design',
    detail:
      'Why it matters: Ensures the apical base of the flap is wider than the crestal margin so blood supply reaches the flap edge without ischemia. What to do: Place vertical releases at tooth line angles (1.5 mm away from papillae) angled divergently toward the vestibule.',
  },
  'primary stability': {
    heading: 'Primary Mechanical Stability',
    badge: '≥ 30 Ncm for 1-Stage',
    severity: 'safe',
    categoryLabel: 'Implant Insertion',
    detail:
      'Why it matters: Micromotion > 150 µm during early healing converts bone cells into fibrous scar tissue instead of osseointegration. What to do: Verify ≥ 30 Ncm torque before placing a Healing Abutment; otherwise submerge beneath a Cover Screw.',
  },
  'cover screw': {
    heading: 'Cover Screw (Two-Stage Submerged)',
    badge: 'Use if Torque < 25 Ncm',
    severity: 'caution',
    categoryLabel: 'Component Selection',
    detail:
      'Why it matters: Protects low-stability implants or grafted sites from tongue/chewing forces during the 8–12 week osseointegration phase. What to do: Hand-tighten to 10–15 Ncm and close the flap tension-free over the Cover Screw.',
  },
  'healing abutment': {
    heading: 'Healing Abutment (One-Stage)',
    badge: 'Use if Torque ≥ 30 Ncm',
    severity: 'safe',
    categoryLabel: 'Component Selection',
    detail:
      'Why it matters: Shapes the gingival emergence cuff during bone healing and avoids a second uncovery surgery when primary stability is strong. What to do: Seat flush (confirm no trapped bone/tissue), hand-tighten to 10–15 Ncm, and suture mucosa snugly around the collar.',
  },
  osseointegration: {
    heading: 'Biological Osseointegration',
    badge: '8–12 Weeks Healing',
    severity: 'info',
    categoryLabel: 'Healing Biology',
    detail:
      'Why it matters: Direct structural and functional connection between living bone and the titanium surface transitions primary mechanical stability into permanent biological stability. What to do: Allow 8–12 weeks (longer for grafted or soft D4 sites) before final prosthetic loading.',
  },
  ptfe: {
    heading: 'Non-Resorbable PTFE Suture',
    badge: '4-0 / 5-0 Monofilament',
    severity: 'safe',
    categoryLabel: 'Suturing Protocol',
    detail:
      'Why it matters: Smooth monofilament PTFE does not wick oral bacteria into the surgical wound (unlike braided silk/polyglactin) and feels soft against the cheek. What to do: Use 4-0 or 5-0 PTFE for implant and GBR closure and remove at 7–14 days.',
  },
  'monofilament nylon': {
    heading: 'Monofilament Nylon Suture',
    badge: '5-0 Non-Wicking',
    severity: 'info',
    categoryLabel: 'Suturing Protocol',
    detail:
      'Why it matters: Single-strand nylon provides crisp knot security and low tissue reactivity without bacterial wicking along the thread. What to do: Place 3–4 mm bites and schedule removal within 7–14 days.',
  },
  'horizontal mattress': {
    heading: 'Horizontal Mattress Suture',
    badge: 'Resists Flap Tension',
    severity: 'safe',
    categoryLabel: 'Suturing Protocol',
    detail:
      'Why it matters: Everts connective tissue edges together and distributes tension away from the delicate incision margin. What to do: Place Horizontal Mattress sutures 3–4 mm from the crestal edge first, then refine edges with Simple Interrupted sutures.',
  },
  'simple interrupted': {
    heading: 'Simple Interrupted Suture',
    badge: '3–4 mm Spacing',
    severity: 'info',
    categoryLabel: 'Suturing Protocol',
    detail:
      'Why it matters: Precisely aligns papillae and crestal margins independently so if one knot loosens, the rest of the wound stays closed. What to do: Space bites 3–4 mm apart and confirm zero tissue blanching.',
  },
  'open-tray impression': {
    heading: 'Open-Tray (Direct) Impression',
    badge: 'Multi-Unit / > 15° Angle',
    severity: 'info',
    categoryLabel: 'Prosthetics',
    detail:
      'Why it matters: Prevents impression distortion when unscrewing angled or multiple splinted copings because the coping stays embedded in the rigid impression material. What to do: Splint copings together if needed, unscrew through the tray window after setting, and verify fit with a radiograph.',
  },
  'closed-tray impression': {
    heading: 'Closed-Tray (Transfer) Impression',
    badge: 'Single Parallel Implant',
    severity: 'info',
    categoryLabel: 'Prosthetics',
    detail:
      'Why it matters: Simple, fast workflow for single implants or limited interarch opening in posterior regions. What to do: Seat coping, take impression, then unscrew coping from mouth and re-seat accurately into the analog before pouring.',
  },
  'scan body': {
    heading: 'Intraoral Digital Scan Body',
    badge: 'Hand-Tight + X-Ray Check',
    severity: 'info',
    categoryLabel: 'Prosthetics',
    detail:
      'Why it matters: Captures exact 3D implant hex timing and depth digitally without tray distortion. What to do: Ensure no soft tissue pinches beneath the Scan Body, tighten hand-tight only, and capture the flat index face cleanly.',
  },
  'titanium base': {
    heading: 'Titanium Base (Ti-Base)',
    badge: 'Metal-to-Metal Interface',
    severity: 'safe',
    categoryLabel: 'Prosthetics',
    detail:
      'Why it matters: A machined titanium connection prevents zirconia-on-titanium wear and screw channel fracture at the implant platform. What to do: Bond the ceramic crown extraorally onto the Ti-Base and clean all excess resin cement prior to intraoral seating.',
  },
  'screw-retained': {
    heading: 'Screw-Retained Prosthesis',
    badge: 'Zero Subgingival Cement',
    severity: 'safe',
    categoryLabel: 'Prosthetics',
    detail:
      'Why it matters: Eliminates residual subgingival cement—one of the top preventable causes of peri-implantitis—and allows easy crown retrieval for hygiene or screw check. What to do: Prefer Screw-Retained whenever screw access emerges through the cingulum or central fossa.',
  },
  'cement-retained': {
    heading: 'Cement-Retained Prosthesis',
    badge: 'Strict Margin Control',
    severity: 'caution',
    categoryLabel: 'Prosthetics',
    detail:
      'Why it matters: Residual cement pushed subgingivally triggers rapid bone loss around the implant collar. What to do: Only use when facial angulation prevents screw access, keep custom abutment margins ≤ 0.5–1.0 mm subgingival, and take a post-cementation radiograph.',
  },
  'implant-protected occlusion': {
    heading: 'Implant-Protected Occlusion',
    badge: '12 µm Shimstock · 0° Lateral',
    severity: 'critical',
    categoryLabel: 'Occlusion & Maintenance',
    detail:
      'Why it matters: Natural teeth have a periodontal ligament that cushions 25–100 µm; rigid osseointegrated implants take full overload if contacts are heavy or lateral. What to do: Adjust occlusion so 12 µm Shimstock slides out on light bite, holds on heavy clenching, and has zero lateral excursive contact.',
  },
  'peri-implantitis': {
    heading: 'Peri-Implantitis Prevention & Recall',
    badge: '6-Month Recall · ≤ 0.2 mm/yr',
    severity: 'caution',
    categoryLabel: 'Occlusion & Maintenance',
    detail:
      'Why it matters: Plaque biofilm and occlusal overload cause progressive saucer-shaped bone loss around implant threads that is difficult to regenerate once established. What to do: Schedule 6-month hygiene recalls using plastic/titanium curettes and annual probing/radiographic baseline checks.',
  },
  'osseodensification': {
    heading: 'CCW Osseodensification Drilling',
    badge: 'Soft D3/D4 Bone Boost',
    severity: 'safe',
    categoryLabel: 'Drilling Protocols',
    detail:
      'Why it matters: Running specialized densifying burs counter-clockwise compacts soft trabecular bone along the osteotomy walls rather than excavating it, increasing primary stability. What to do: Use at 800–1,200 RPM in CCW mode with heavy saline irrigation in soft posterior maxilla sites.',
  },
};

export function resolveClinicalTermDetail(
  rawTerm: string,
  fallbackContext?: { badge?: string; detail?: string; categoryLabel?: string }
): ClinicalDetailPayload {
  const key = rawTerm.trim().toLowerCase();
  if (CLINICAL_TERM_GLOSSARY[key]) {
    return CLINICAL_TERM_GLOSSARY[key];
  }

  // Try partial match on glossary keys
  const partialEntry = Object.entries(CLINICAL_TERM_GLOSSARY).find(
    ([glossaryKey]) => key.includes(glossaryKey) || glossaryKey.includes(key)
  );
  if (partialEntry) {
    return partialEntry[1];
  }

  return {
    heading: rawTerm.trim(),
    badge: fallbackContext?.badge || 'Clinical Concept',
    severity: 'info',
    categoryLabel: fallbackContext?.categoryLabel || 'Clinical Curriculum',
    detail:
      fallbackContext?.detail ||
      `Clinical Note: Always verify ${rawTerm.trim()} against CBCT 3D measurements, sterile surgical protocol, and bone density guidelines prior to osteotomy or prosthetic loading.`,
  };
}
