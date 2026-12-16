import type { L } from '../i18n/types';

const l = (en: string, fil: string): L => ({ en, fil });

export interface SafetyBlock {
  id: string;
  title: L;
  body: L[];
}

/** Onboarding step 5 and the Settings safety page. */
export const SAFETY: SafetyBlock[] = [
  {
    id: 'what',
    title: l('What the pelvic floor is', 'Ano ang pelvic floor'),
    body: [
      l(
        'A group of muscles at the base of your pelvis that helps support the bladder and bowel (and uterus, if you have one) and helps with bladder and bowel control.',
        'Grupo ng mga kalamnan sa ibabang bahagi ng balakang na tumutulong suportahan ang pantog at bituka (at matris, kung mayroon) at tumutulong sa kontrol ng pantog at bituka.',
      ),
    ],
  },
  {
    id: 'engage',
    title: l('How to engage gently', 'Paano gumamit nang banayad'),
    body: [
      l('Imagine stopping yourself from passing wind. Squeeze and lift inward and upward with gentle effort.', 'Isipin na pinipigilan mo ang pag-utot. Pisilin at iangat papasok at pataas nang banayad.'),
      l('Keep your buttocks, thighs and belly relaxed. Never push down.', 'Panatilihing relaks ang puwit, hita at tiyan. Huwag kailanman umiri pababa.'),
    ],
  },
  {
    id: 'release',
    title: l('How to release completely', 'Paano bumitaw nang lubos'),
    body: [l('After each squeeze, let go fully and rest for at least as long as you squeezed.', 'Pagkatapos ng bawat pisil, bitawan nang lubos at magpahinga nang kahit kasinghaba ng pagpisil.')],
  },
  {
    id: 'breathe',
    title: l('Breathe normally', 'Huminga nang normal'),
    body: [l('Never hold your breath. Keep breathing quietly throughout.', 'Huwag pigilan ang hininga. Patuloy na huminga nang tahimik.')],
  },
  {
    id: 'stop',
    title: l('When to stop', 'Kailan hihinto'),
    body: [
      l('Stop if you feel pain or discomfort, or if exercises make your symptoms worse.', 'Huminto kung may sakit o hindi komportable, o kung lumalala ang sintomas dahil sa ehersisyo.'),
      l('Exercise with an empty bladder. Do not practise by stopping your urine flow.', 'Mag-ehersisyo nang walang laman ang pantog. Huwag magsanay sa pamamagitan ng pagpigil ng ihi.'),
      l('Do not add extra repetitions or double up after a missed day.', 'Huwag magdagdag ng ulit o magdoble pagkatapos ng nakaligtaang araw.'),
    ],
  },
  {
    id: 'caution',
    title: l('When strengthening may not be right', 'Kapag maaaring hindi angkop ang pagpapalakas'),
    body: [
      l(
        'Pelvic floor strengthening may be unsuitable if your muscles are already overly tight, if you have pelvic pain, or with certain medical conditions.',
        'Maaaring hindi angkop ang pagpapalakas ng pelvic floor kung sobrang higpit na ng kalamnan, kung may sakit sa balakang, o may ilang kondisyong medikal.',
      ),
      l(
        'Please get advice from a qualified pelvic health professional first if you have pelvic pain, difficulty relaxing, recent surgery, a catheter, are pregnant or recovering after birth, or have a relevant medical condition.',
        'Humingi muna ng payo sa kwalipikadong pelvic health professional kung may sakit sa balakang, hirap mag-relaks, kamakailang operasyon, catheter, buntis o nagpapagaling pagkatapos manganak, o may kaugnay na kondisyong medikal.',
      ),
    ],
  },
];

export const DISCLAIMER: L[] = [
  l(
    'Kegel 28 is an educational wellness tool. It does not diagnose, treat, cure or prevent any disease or condition, and it is not a medical device.',
    'Ang Kegel 28 ay pang-edukasyong kasangkapan para sa kalusugan. Hindi ito nag-diagnose, gumagamot, nagpapagaling o pumipigil sa anumang sakit o kondisyon, at hindi ito medical device.',
  ),
  l(
    'The 28-day schedule is a habit-building and learning plan. It has not been clinically validated as a treatment and does not guarantee results within 28 days or at all.',
    'Ang 28-araw na iskedyul ay plano sa pagbuo ng gawi at pag-aaral. Hindi ito klinikal na napatunayan bilang lunas at hindi nito ginagarantiya ang resulta sa loob ng 28 araw o kahit kailan.',
  ),
  l(
    'The anatomical animations are simplified educational illustrations, not exact anatomical drawings. They are pending review by a qualified pelvic health clinician.',
    'Ang mga animation ng anatomiya ay pinasimpleng larawang pang-edukasyon, hindi eksaktong guhit ng anatomiya. Naghihintay ang mga ito ng pagsusuri ng kwalipikadong pelvic health clinician.',
  ),
  l(
    'The app cannot measure muscle contractions or strength. Always follow advice from your own doctor, nurse or physiotherapist, and stop exercising if you feel pain.',
    'Hindi kayang sukatin ng app ang pisil o lakas ng kalamnan. Laging sundin ang payo ng sarili mong doktor, nurse o physiotherapist, at huminto kung may sakit.',
  ),
];

export const PRIVACY: L[] = [
  l('Kegel 28 has no accounts, no advertising, no analytics and no tracking.', 'Walang account, walang advertising, walang analytics at walang tracking ang Kegel 28.'),
  l(
    'Your settings, sessions and notes are stored only in this browser on this device (local storage and IndexedDB). Nothing is sent to a server.',
    'Ang iyong setting, session at tala ay naka-imbak lamang sa browser na ito sa device na ito (local storage at IndexedDB). Walang ipinapadala sa server.',
  ),
  l(
    'Voice guidance uses your device’s built-in speech engine. Reminders are shown by your browser or your calendar app.',
    'Gumagamit ang gabay na boses ng built-in na speech engine ng iyong device. Ipinapakita ng browser o calendar app ang mga paalala.',
  ),
  l(
    'You can export your data as a file, import it on another device, or delete everything at any time from Settings.',
    'Maaari mong i-export ang data bilang file, i-import sa ibang device, o burahin ang lahat anumang oras mula sa Settings.',
  ),
  l(
    'If you open a reference link in the Learn section, that website will receive your visit like any other website.',
    'Kung bubuksan mo ang link ng sanggunian sa Learn, matatanggap ng website na iyon ang iyong pagbisita gaya ng anumang website.',
  ),
];

export const LICENSES: { name: string; license: string; url: string }[] = [
  { name: 'Artwork, animations, icons and lesson videos', license: 'Original to Kegel 28 (MIT, same as the source code)', url: '' },
  { name: 'Manrope typeface (via @fontsource-variable/manrope)', license: 'SIL Open Font License 1.1', url: 'https://github.com/sharanda/manrope' },
  { name: 'Inter typeface (via @fontsource-variable/inter)', license: 'SIL Open Font License 1.1', url: 'https://github.com/rsms/inter' },
  { name: 'React, React DOM', license: 'MIT', url: 'https://github.com/facebook/react' },
  { name: 'Lucide icons (lucide-react)', license: 'ISC', url: 'https://github.com/lucide-icons/lucide' },
  { name: 'Motion for React', license: 'MIT', url: 'https://github.com/motiondivision/motion' },
  { name: 'Dexie.js', license: 'Apache-2.0', url: 'https://github.com/dexie/Dexie.js' },
  { name: 'Zustand', license: 'MIT', url: 'https://github.com/pmndrs/zustand' },
  { name: 'Workbox (via vite-plugin-pwa)', license: 'MIT', url: 'https://github.com/GoogleChrome/workbox' },
];
