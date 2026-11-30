export function formatAnatomySpeechText(rawText: string): string {
  return rawText
    .replace(/\*/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/≤/g, ' less than or equal to ')
    .replace(/≥/g, ' at least ')
    .replace(/</g, ' less than ')
    .replace(/>/g, ' greater than ')
    .replace(/(^|\s)n\.n\.(?=\s|$|[,;])/gi, '$1nerves')
    .replace(/(^|\s)a\.(?=\s|$|[,;])/gi, '$1artery')
    .replace(/(^|\s)n\.(?=\s|$|[,;])/gi, '$1nerve')
    .replace(/(^|\s)m\.(?=\s|$|[,;])/gi, '$1muscle')
    .replace(/(^|\s)l\.(?=\s|$|[,;])/gi, '$1ligament')
    .replace(/(^|\s)v\.(?=\s|$|[,;])/gi, '$1vein')
    .replace(/\bMI\b/g, 'Myocardial Infarction')
    .replace(/\bCVA\b/g, 'Cerebrovascular Accident')
    .replace(/\bIAN\b/g, 'Inferior Alveolar Nerve')
    .replace(/\bMRONJ\b/g, 'Medication Related Osteonecrosis of the Jaw')
    .replace(/\bNcm\b/gi, 'Newton centimeters')
    .replace(/\bHU\b/g, 'Hounsfield units')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickPreferredEnglishVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  const voices = synth.getVoices();
  if (!voices || voices.length === 0) return null;

  const enUs = voices.find(
    (v) => v.lang.toLowerCase() === 'en-us' || v.lang.toLowerCase().startsWith('en-us')
  );
  if (enUs) return enUs;

  const enGb = voices.find(
    (v) => v.lang.toLowerCase() === 'en-gb' || v.lang.toLowerCase().startsWith('en-gb')
  );
  if (enGb) return enGb;

  return voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? null;
}

export function stopAnatomySpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors on restricted platforms
  }
}

export function speakAnatomyTerm(rawText: string, enabled = true, rate = 0.9): void {
  if (!enabled) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const spokenText = formatAnatomySpeechText(rawText);
  if (!spokenText) return;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1;

    const voice = pickPreferredEnglishVoice(synth);
    if (voice) {
      utterance.voice = voice;
    }

    synth.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported environments
  }
}
