import type { L } from '../i18n/types';

export interface ArticleSection {
  heading?: L;
  paragraphs?: L[];
  bullets?: L[];
}

export interface Article {
  id: string;
  title: L;
  summary: L;
  minutes: number;
  sections: ArticleSection[];
  refs: string[];
}

const l = (en: string, fil: string): L => ({ en, fil });

export const ARTICLES: Article[] = [
  {
    id: 'what-are-kegels',
    title: l('What are Kegel exercises?', 'Ano ang Kegel exercises?'),
    summary: l('A short introduction to pelvic floor muscle training.', 'Maikling pagpapakilala sa pagsasanay ng kalamnan ng pelvic floor.'),
    minutes: 2,
    sections: [
      {
        paragraphs: [
          l(
            'Kegel exercises, also called pelvic floor muscle exercises or training, involve gently squeezing and lifting the muscles at the base of the pelvis, holding briefly, then fully relaxing them.',
            'Ang Kegel exercises, tinatawag ding pelvic floor muscle exercises o training, ay ang banayad na pagpisil at pag-angat ng mga kalamnan sa ibabang bahagi ng balakang, panandaliang paghawak, saka lubos na pagre-relaks.',
          ),
          l(
            'Health organisations describe them as a way to support bladder and bowel control. People of any sex can do them, and they can be done lying down, sitting or standing.',
            'Inilalarawan ito ng mga organisasyong pangkalusugan bilang paraan upang suportahan ang kontrol sa pantog at bituka. Magagawa ito ng sinuman, at magagawa nang nakahiga, nakaupo o nakatayo.',
          ),
        ],
      },
      {
        heading: l('What to expect', 'Ano ang aasahan'),
        bullets: [
          l('Changes are gradual. Sources commonly mention several weeks to a few months of regular practice.', 'Unti-unti ang pagbabago. Karaniwang binabanggit ng mga sanggunian ang ilang linggo hanggang ilang buwan ng regular na pagsasanay.'),
          l('Technique matters more than the number of repetitions.', 'Mas mahalaga ang teknik kaysa sa dami ng pag-uulit.'),
          l('They are not right for everyone. Some people need to learn to relax these muscles first.', 'Hindi ito angkop sa lahat. May mga taong kailangang matutong i-relaks muna ang mga kalamnang ito.'),
        ],
      },
      {
        paragraphs: [
          l(
            'Kegel 28 is an educational habit-building tool. It cannot diagnose a condition or measure your muscle strength.',
            'Ang Kegel 28 ay pang-edukasyong kasangkapan sa pagbuo ng gawi. Hindi nito kayang mag-diagnose ng kondisyon o sukatin ang lakas ng iyong kalamnan.',
          ),
        ],
      },
    ],
    refs: ['niddk-kegel', 'cc-kegel', 'medlineplus'],
  },
  {
    id: 'anatomy',
    title: l('Understanding pelvic floor anatomy', 'Pag-unawa sa anatomiya ng pelvic floor'),
    summary: l('Where the muscles are and what they do.', 'Kung nasaan ang mga kalamnan at ano ang ginagawa nila.'),
    minutes: 3,
    sections: [
      {
        paragraphs: [
          l(
            'The pelvic floor is a layer of muscles and connective tissue that spans the bottom of the pelvis, from the pubic bone at the front to the tailbone (coccyx) at the back, and between the sitting bones.',
            'Ang pelvic floor ay patong ng mga kalamnan at connective tissue sa ilalim ng balakang, mula sa buto ng pubis sa harap hanggang sa tailbone (coccyx) sa likod, at sa pagitan ng mga buto ng upuan.',
          ),
          l(
            'It is often described as a hammock or sling. It helps support the bladder and bowel, and in people with a uterus, the uterus as well.',
            'Madalas itong inilalarawan bilang duyan. Tumutulong itong suportahan ang pantog at bituka, at sa mga may matris, pati ang matris.',
          ),
        ],
      },
      {
        heading: l('What the muscles do', 'Ano ang ginagawa ng mga kalamnan'),
        bullets: [
          l('Support the pelvic organs.', 'Sinusuportahan ang mga organ sa balakang.'),
          l('Help keep the openings closed, and relax to let urine and stool pass.', 'Tumutulong panatilihing sarado ang mga daanan, at nagre-relaks para makadaan ang ihi at dumi.'),
          l('Work with breathing and the deep abdominal and back muscles.', 'Kasabay na gumagana ng paghinga at ng malalalim na kalamnan ng tiyan at likod.'),
          l('Play a role in sexual function.', 'May papel sa sekswal na paggana.'),
        ],
      },
      {
        paragraphs: [
          l(
            'Because they must both tighten and relax, healthy pelvic floor muscles are not just strong: they are also able to let go fully.',
            'Dahil kailangan nilang humigpit at mag-relaks, ang malusog na pelvic floor ay hindi lang malakas: kaya rin nitong lubos na bumitaw.',
          ),
        ],
      },
    ],
    refs: ['cc-pfd', 'cc-kegel', 'niddk-kegel'],
  },
  {
    id: 'identify',
    title: l('How to identify the correct muscles', 'Paano matukoy ang tamang kalamnan'),
    summary: l('Gentle ways to find the pelvic floor without straining.', 'Mga banayad na paraan para mahanap ang pelvic floor nang hindi pinipilit.'),
    minutes: 3,
    sections: [
      {
        bullets: [
          l('Imagine stopping yourself from passing wind. The muscles that tighten and lift are the pelvic floor.', 'Isipin na pinipigilan mo ang pag-utot. Ang mga kalamnang humihigpit at umaangat ay ang pelvic floor.'),
          l('Imagine stopping the flow of urine — but only imagine it. Repeatedly stopping urine mid-flow is not recommended, as it can affect bladder emptying.', 'Isipin ang pagpigil ng daloy ng ihi — pero isipin lang. Hindi inirerekomenda ang paulit-ulit na pagpigil ng ihi habang umiihi dahil maaaring maapektuhan ang pag-ubos ng laman ng pantog.'),
          l('The feeling is an inward and upward lift, mostly felt inside, with little visible movement.', 'Ang pakiramdam ay pag-angat papasok at pataas, karaniwang nararamdaman sa loob, na halos walang nakikitang galaw.'),
        ],
      },
      {
        heading: l('Checks', 'Mga pagsusuri'),
        bullets: [
          l('Your buttocks, thighs and belly stay relaxed.', 'Relaks ang puwit, hita at tiyan.'),
          l('You can keep breathing normally.', 'Kaya mong patuloy na huminga nang normal.'),
          l('Nothing pushes downward or bulges.', 'Walang tumutulak pababa o umuumbok.'),
        ],
      },
      {
        paragraphs: [
          l(
            'If you cannot feel anything, or are unsure, a pelvic health physiotherapist or clinician can check your technique, sometimes using biofeedback.',
            'Kung wala kang maramdaman, o hindi ka sigurado, masusuri ng pelvic health physiotherapist o clinician ang iyong teknik, minsan gamit ang biofeedback.',
          ),
        ],
      },
    ],
    refs: ['niddk-kegel', 'mayo-men', 'mayo-women', 'cc-howto'],
  },
  {
    id: 'men',
    title: l('Kegel exercises for men', 'Kegel exercises para sa mga lalaki'),
    summary: l('What men should know about pelvic floor training.', 'Ang dapat malaman ng mga lalaki tungkol sa pagsasanay ng pelvic floor.'),
    minutes: 3,
    sections: [
      {
        paragraphs: [
          l(
            'Men have pelvic floor muscles too. They surround the urethra and back passage and support the bladder and bowel. The prostate sits just below the bladder.',
            'May pelvic floor din ang mga lalaki. Pinalilibutan nito ang urethra at puwitan at sinusuportahan ang pantog at bituka. Nasa ilalim lang ng pantog ang prostate.',
          ),
          l(
            'Health sources describe pelvic floor exercises as possibly helpful for men with urine leakage, including dribbling after urinating, and they are often recommended around prostate surgery under clinical guidance.',
            'Inilalarawan ng mga sanggunian ang ehersisyo sa pelvic floor bilang posibleng makatulong sa mga lalaking may tagas ng ihi, kasama ang pagtulo pagkatapos umihi, at madalas itong inirerekomenda kaugnay ng operasyon sa prostate sa ilalim ng klinikal na gabay.',
          ),
        ],
      },
      {
        heading: l('Finding the muscles', 'Paghanap ng kalamnan'),
        bullets: [
          l('Imagine stopping yourself from passing wind, and from passing urine.', 'Isipin na pinipigilan mo ang pag-utot, at ang pag-ihi.'),
          l('Some men notice a slight lift at the base of the penis and a drawing-in around the back passage.', 'Napapansin ng ilang lalaki ang bahagyang pag-angat sa puno ng ari at paghila papasok sa paligid ng puwitan.'),
          l('Keep the buttocks, thighs and belly relaxed.', 'Panatilihing relaks ang puwit, hita at tiyan.'),
        ],
      },
      {
        paragraphs: [
          l(
            'If you have had prostate surgery, have pelvic pain, or use a catheter, follow your care team’s instructions before using any exercise program.',
            'Kung naoperahan ka sa prostate, may sakit sa balakang, o gumagamit ng catheter, sundin ang tagubilin ng iyong care team bago gumamit ng anumang programa ng ehersisyo.',
          ),
        ],
      },
    ],
    refs: ['mayo-men', 'nbt-men', 'pogp-men', 'niddk-kegel'],
  },
  {
    id: 'women',
    title: l('Kegel exercises for women', 'Kegel exercises para sa mga babae'),
    summary: l('What women should know about pelvic floor training.', 'Ang dapat malaman ng mga babae tungkol sa pagsasanay ng pelvic floor.'),
    minutes: 3,
    sections: [
      {
        paragraphs: [
          l(
            'In women the pelvic floor supports the bladder, uterus and bowel, and surrounds the urethra, vagina and back passage.',
            'Sa mga babae, sinusuportahan ng pelvic floor ang pantog, matris at bituka, at pinalilibutan ang urethra, puwerta at puwitan.',
          ),
          l(
            'Pregnancy, childbirth, menopause, chronic coughing, constipation and higher body weight are commonly listed as factors that can affect these muscles.',
            'Karaniwang nakalista ang pagbubuntis, panganganak, menopause, matagal na ubo, constipation at mas mataas na timbang bilang mga salik na maaaring makaapekto sa mga kalamnang ito.',
          ),
        ],
      },
      {
        heading: l('Finding the muscles', 'Paghanap ng kalamnan'),
        bullets: [
          l('Imagine stopping yourself from passing wind and from passing urine at the same time.', 'Isipin na sabay mong pinipigilan ang pag-utot at ang pag-ihi.'),
          l('You may feel a gentle squeeze and lift around the vagina and back passage.', 'Maaaring maramdaman ang banayad na pisil at angat sa paligid ng puwerta at puwitan.'),
          l('Keep the buttocks, thighs and belly relaxed and keep breathing.', 'Panatilihing relaks ang puwit, hita at tiyan at patuloy na huminga.'),
        ],
      },
      {
        heading: l('Pregnancy and after birth', 'Pagbubuntis at pagkatapos manganak'),
        paragraphs: [
          l(
            'Pelvic floor exercises are often recommended during pregnancy and after birth, but recovery differs for everyone. After a birth, a caesarean, or any pelvic surgery, check with your midwife, doctor or physiotherapist about when and how to start.',
            'Madalas inirerekomenda ang ehersisyo sa pelvic floor habang buntis at pagkatapos manganak, pero iba-iba ang paggaling ng bawat isa. Pagkatapos manganak, ng caesarean, o anumang operasyon sa balakang, magtanong sa iyong midwife, doktor o physiotherapist kung kailan at paano magsisimula.',
          ),
        ],
      },
    ],
    refs: ['mayo-women', 'nbt-women', 'pogp-women', 'cc-kegel'],
  },
  {
    id: 'breathing',
    title: l('Proper breathing', 'Tamang paghinga'),
    summary: l('Why you should never hold your breath during a squeeze.', 'Bakit hindi mo dapat pigilan ang hininga habang pumipisil.'),
    minutes: 2,
    sections: [
      {
        paragraphs: [
          l(
            'The pelvic floor works together with the diaphragm. As you breathe in, the pelvic floor naturally lowers and softens a little; as you breathe out, it gently rises.',
            'Magkasamang gumagana ang pelvic floor at ang diaphragm. Habang humihinga papasok, natural na bahagyang bumababa at lumalambot ang pelvic floor; habang bumubuga, marahan itong umaangat.',
          ),
          l(
            'Holding your breath while squeezing increases pressure inside the abdomen, which works against the lift you are trying to make.',
            'Ang pagpigil ng hininga habang pumipisil ay nagpapataas ng presyon sa loob ng tiyan, na sumasalungat sa pag-angat na sinusubukan mo.',
          ),
        ],
      },
      {
        bullets: [
          l('Breathe normally and quietly throughout.', 'Huminga nang normal at tahimik sa buong ehersisyo.'),
          l('Some people find it easier to start a squeeze on an out-breath.', 'Mas madali sa ilan na simulan ang pisil habang bumubuga.'),
          l('If you notice your breath catching, shorten the hold.', 'Kung napapansin mong napipigil ang hininga, paikliin ang hawak.'),
          l('Never force or exaggerate breathing.', 'Huwag pilitin o palakihin ang paghinga.'),
        ],
      },
    ],
    refs: ['mayo-men', 'mayo-women', 'cc-howto'],
  },
  {
    id: 'relaxation',
    title: l('Complete muscle relaxation', 'Lubos na pagre-relaks ng kalamnan'),
    summary: l('Letting go is half of every exercise.', 'Kalahati ng bawat ehersisyo ang pagbitaw.'),
    minutes: 3,
    sections: [
      {
        paragraphs: [
          l(
            'After each squeeze, let the muscles return fully to rest before the next one. A good guide is to relax for at least as long as you squeezed.',
            'Pagkatapos ng bawat pisil, hayaang lubos na bumalik sa pahinga ang kalamnan bago ang susunod. Magandang gabay ang mag-relaks nang kahit kasinghaba ng pagpisil.',
          ),
          l(
            'Some people have pelvic floor muscles that are already too tight (sometimes called a hypertonic or overactive pelvic floor). For them, strengthening can make symptoms worse, and learning to relax comes first.',
            'May mga taong sobrang higpit na ang pelvic floor (minsan tinatawag na hypertonic o overactive na pelvic floor). Para sa kanila, maaaring lumala ang sintomas sa pagpapalakas, at una ang pag-aaral na mag-relaks.',
          ),
        ],
      },
      {
        heading: l('A simple relaxation practice', 'Simpleng pagsasanay sa pagre-relaks'),
        bullets: [
          l('Lie down with knees bent and supported.', 'Humiga nang nakabaluktot at nakasuporta ang tuhod.'),
          l('Breathe in slowly and let the belly rise.', 'Huminga nang mabagal at hayaang umangat ang tiyan.'),
          l('Imagine the pelvic floor softening and widening slightly as you breathe in.', 'Isipin na lumalambot at bahagyang lumuluwag ang pelvic floor habang humihinga papasok.'),
          l('Let the jaw, shoulders, belly and buttocks feel heavy.', 'Hayaang bumigat ang panga, balikat, tiyan at puwit.'),
        ],
      },
    ],
    refs: ['cc-hypertonic', 'cc-pfd'],
  },
  {
    id: 'mistakes',
    title: l('Common mistakes', 'Karaniwang pagkakamali'),
    summary: l('Six habits that make exercises less effective.', 'Anim na gawing nagpapahina sa bisa ng ehersisyo.'),
    minutes: 2,
    sections: [
      {
        bullets: [
          l('Holding the breath. Keep breathing normally.', 'Pagpigil ng hininga. Patuloy na huminga nang normal.'),
          l('Squeezing the buttocks. The lift should happen inside.', 'Pagpisil ng puwit. Sa loob dapat nangyayari ang pag-angat.'),
          l('Tightening the thighs. Let the legs stay loose.', 'Paghigpit ng hita. Hayaang maluwag ang binti.'),
          l('Pulling the belly in hard. A slight natural tightening of the lower belly is fine; bracing is not.', 'Malakas na paghila ng tiyan. Ayos ang bahagyang natural na paghigpit ng ibabang tiyan; hindi ang matinding pagpigil.'),
          l('Bearing down or pushing. This is the opposite of a Kegel and should be avoided.', 'Pag-iri o pagtulak pababa. Kabaligtaran ito ng Kegel at dapat iwasan.'),
          l('Not relaxing between squeezes. Always let go completely.', 'Hindi pagre-relaks sa pagitan ng pisil. Laging bumitaw nang lubos.'),
        ],
      },
      {
        paragraphs: [
          l('Doing more repetitions to "catch up" is also a mistake. Too much can tire or over-tighten the muscles.', 'Pagkakamali rin ang paggawa ng mas maraming ulit para "makahabol". Ang sobra ay maaaring makapagpapagod o makapagpahigpit nang labis sa kalamnan.'),
        ],
      },
    ],
    refs: ['niddk-kegel', 'mayo-men', 'cc-kegel'],
  },
  {
    id: 'overtraining',
    title: l('Signs of overtraining', 'Mga senyales ng sobrang pagsasanay'),
    summary: l('More is not better. Know when to ease off.', 'Hindi mas mabuti ang mas marami. Alamin kung kailan magbabawas.'),
    minutes: 2,
    sections: [
      {
        paragraphs: [
          l(
            'Pelvic floor muscles can get tired like any other muscle. Health sources note that doing too many Kegels can lead to muscles that are too tense, or to straining when using the toilet.',
            'Napapagod din ang pelvic floor gaya ng ibang kalamnan. Ayon sa mga sanggunian, ang sobrang dami ng Kegel ay maaaring magdulot ng sobrang tensyon sa kalamnan, o pag-iri kapag gumagamit ng banyo.',
          ),
        ],
      },
      {
        heading: l('Ease off and consider advice if you notice', 'Magbawas at isaalang-alang ang payo kung mapapansin mo'),
        bullets: [
          l('Pain or aching in the pelvis, back passage, genitals or lower back.', 'Sakit o kirot sa balakang, puwitan, ari o ibabang likod.'),
          l('Difficulty starting to urinate, or feeling you have not emptied fully.', 'Hirap simulan ang pag-ihi, o pakiramdam na hindi naubos ang laman.'),
          l('New or worse constipation or straining.', 'Bago o lumalalang constipation o pag-iri.'),
          l('Pain during or after sex.', 'Sakit habang o pagkatapos makipagtalik.'),
          l('Symptoms that get worse rather than better.', 'Sintomas na lumalala sa halip na bumuti.'),
        ],
      },
      {
        paragraphs: [
          l('Use Kegel 28’s easier settings, take recovery days, or switch to relaxation sessions. Never double up after a missed day.', 'Gamitin ang mas madaling setting ng Kegel 28, magpahinga, o lumipat sa relaxation sessions. Huwag kailanman doblehin pagkatapos ng nakaligtaang araw.'),
        ],
      },
    ],
    refs: ['cc-kegel', 'niddk-kegel', 'cc-hypertonic'],
  },
  {
    id: 'professional',
    title: l('When to seek professional advice', 'Kailan kukuha ng propesyonal na payo'),
    summary: l('Situations where personal guidance matters.', 'Mga sitwasyon kung saan mahalaga ang personal na gabay.'),
    minutes: 2,
    sections: [
      {
        paragraphs: [
          l(
            'A doctor, nurse continence advisor or pelvic health physiotherapist can assess your pelvic floor and tailor exercises to you. Please seek advice before or alongside this program if any of these apply:',
            'Masusuri ng doktor, nurse continence advisor o pelvic health physiotherapist ang iyong pelvic floor at maiaangkop ang ehersisyo sa iyo. Humingi ng payo bago o kasabay ng programang ito kung alinman dito ang naaangkop:',
          ),
        ],
        bullets: [
          l('Pelvic, genital, rectal or bladder pain.', 'Sakit sa balakang, ari, puwit o pantog.'),
          l('Difficulty relaxing the pelvic floor, or a feeling of constant tightness.', 'Hirap i-relaks ang pelvic floor, o pakiramdam ng palaging paninikip.'),
          l('Recent surgery in the pelvic area, including prostate or gynaecological surgery.', 'Kamakailang operasyon sa balakang, kasama ang prostate o gynecological na operasyon.'),
          l('Catheter use.', 'Paggamit ng catheter.'),
          l('Pregnancy or recovery after giving birth.', 'Pagbubuntis o paggaling pagkatapos manganak.'),
          l('Blood in urine or stool, a feeling of bulging or heaviness, or sudden changes in bladder or bowel habits.', 'Dugo sa ihi o dumi, pakiramdam ng umbok o bigat, o biglang pagbabago sa gawi ng pantog o bituka.'),
          l('Neurological conditions, or any condition your clinician has told you affects these muscles.', 'Mga kondisyong neurological, o anumang kondisyong sinabi ng iyong clinician na nakaaapekto sa mga kalamnang ito.'),
          l('No improvement, or worse symptoms, after a few months of regular practice.', 'Walang pagbuti, o lumalalang sintomas, pagkatapos ng ilang buwang regular na pagsasanay.'),
        ],
      },
    ],
    refs: ['niddk-kegel', 'cc-pfd', 'cc-hypertonic', 'nbt-women', 'nbt-men'],
  },
  {
    id: 'faq',
    title: l('Frequently asked questions', 'Mga madalas itanong'),
    summary: l('Quick answers about practice and the app.', 'Mabilis na sagot tungkol sa pagsasanay at sa app.'),
    minutes: 3,
    sections: [
      {
        heading: l('How often should I practise?', 'Gaano kadalas ako dapat magsanay?'),
        paragraphs: [
          l(
            'Recommendations vary between sources, often a few short sets spread through the day. Kegel 28 offers one short guided session a day. Doing less, with good technique, is better than doing more poorly.',
            'Iba-iba ang rekomendasyon ng mga sanggunian, madalas ay ilang maiikling set sa buong araw. Nag-aalok ang Kegel 28 ng isang maikling gabay na session bawat araw. Mas mabuti ang mas kaunti na may mahusay na teknik kaysa mas marami na mali.',
          ),
        ],
      },
      {
        heading: l('Will I see results in 28 days?', 'Makikita ko ba ang resulta sa loob ng 28 araw?'),
        paragraphs: [
          l(
            'Not necessarily. The 28 days are for learning technique and building a habit. Sources describe changes over weeks to months, and results differ from person to person.',
            'Hindi tiyak. Ang 28 araw ay para matutunan ang teknik at bumuo ng gawi. Inilalarawan ng mga sanggunian ang pagbabago sa loob ng ilang linggo hanggang buwan, at iba-iba ang resulta sa bawat tao.',
          ),
        ],
      },
      {
        heading: l('I missed a day. What now?', 'Nakaligtaan ko ang isang araw. Ano na?'),
        paragraphs: [l('Simply continue with the next day. Never double up.', 'Ituloy lang ang susunod na araw. Huwag kailanman doblehin.')],
      },
      {
        heading: l('Can I practise while urinating?', 'Puwede ba akong magsanay habang umiihi?'),
        paragraphs: [l('No. Practise with an empty bladder, and do not routinely stop the flow of urine.', 'Hindi. Magsanay nang walang laman ang pantog, at huwag palagiang pigilan ang daloy ng ihi.')],
      },
      {
        heading: l('Does the app measure my muscles?', 'Sinusukat ba ng app ang aking kalamnan?'),
        paragraphs: [l('No. It guides timing and tracks the sessions you complete. It cannot measure contractions or strength.', 'Hindi. Ginagabayan nito ang timing at sinusubaybayan ang mga natapos na session. Hindi nito kayang sukatin ang pisil o lakas.')],
      },
      {
        heading: l('Is my data private?', 'Pribado ba ang aking data?'),
        paragraphs: [l('Yes. There is no account, no analytics and no server. Your progress stays on this device unless you export it.', 'Oo. Walang account, walang analytics at walang server. Nasa device na ito ang iyong progreso maliban kung i-export mo.')],
      },
    ],
    refs: ['niddk-kegel', 'cc-kegel', 'mayo-women', 'mayo-men'],
  },
];

export function getArticle(id: string): Article | undefined {
  return ARTICLES.find((a) => a.id === id);
}

export const TIPS: L[] = [
  l('Empty your bladder before you practise.', 'Umihi muna bago magsanay.'),
  l('Relax for at least as long as you squeeze.', 'Mag-relaks nang kahit kasinghaba ng pagpisil.'),
  l('Keep breathing. If your breath catches, shorten the hold.', 'Patuloy na huminga. Kung napipigil ang hininga, paikliin ang hawak.'),
  l('The movement is small and inside. Your buttocks should stay soft.', 'Maliit at nasa loob ang galaw. Dapat manatiling malambot ang puwit.'),
  l('Linking practice to a daily habit, like brushing your teeth, can help you remember.', 'Makatutulong na iugnay ang pagsasanay sa araw-araw na gawi, gaya ng pagsisipilyo, para hindi makalimutan.'),
  l('Missed a day? Just continue. No catching up needed.', 'Nakaligtaan ang isang araw? Ituloy lang. Hindi kailangang humabol.'),
  l('Stop if you feel pain. Gentle effort is enough.', 'Huminto kung may sakit. Sapat na ang banayad na pagsisikap.'),
  l('Never push down. A Kegel always lifts up and in.', 'Huwag umiri pababa. Laging pataas at papasok ang Kegel.'),
  l('Lying down is the easiest position. Standing is the hardest.', 'Pinakamadali ang nakahiga. Pinakamahirap ang nakatayo.'),
  l('Quality beats quantity. Ten good squeezes beat thirty rushed ones.', 'Mas mahalaga ang kalidad kaysa dami. Mas mabuti ang sampung maayos na pisil kaysa tatlumpung minadali.'),
  l('Recovery days are part of training.', 'Bahagi ng pagsasanay ang mga araw ng pahinga.'),
  l('If relaxing feels hard, choose a relaxation session today.', 'Kung mahirap mag-relaks, pumili ng relaxation session ngayon.'),
  l('A pelvic health physiotherapist can check your technique.', 'Masusuri ng pelvic health physiotherapist ang iyong teknik.'),
  l('Your progress is private and stays on this device.', 'Pribado ang iyong progreso at nasa device na ito.'),
];

export function tipForDate(d: Date): L {
  const start = new Date(d.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86400000);
  return TIPS[dayOfYear % TIPS.length]!;
}
