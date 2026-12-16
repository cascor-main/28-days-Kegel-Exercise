import { TextToSpeech } from '@capacitor-community/text-to-speech';

// Android WebView has no usable speechSynthesis, so the app uses the system
// text-to-speech engine through a plugin instead.
let languages: string[] = [];

export function loadNativeVoices() {
  TextToSpeech.getSupportedLanguages()
    .then((r) => {
      languages = r.languages.map((l) => l.toLowerCase());
    })
    .catch(() => {
      languages = [];
    });
}

export const nativeHasLanguage = (prefixes: string[]) => languages.some((l) => prefixes.some((p) => l.startsWith(p)));

export function nativeSpeak(text: string, lang: string, rate: number) {
  void TextToSpeech.stop()
    .catch(() => undefined)
    .then(() => TextToSpeech.speak({ text, lang, rate, pitch: 1, volume: 1 }))
    .catch(() => undefined);
}

export function nativeStopSpeech() {
  void TextToSpeech.stop().catch(() => undefined);
}
