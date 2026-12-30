import type { Barrier, Domain, Method, Question, UnknownKind } from './schema';
import { t, REVIEW } from './make';

const UK: Record<string, UnknownKind> = { O: 'observational', E: 'experimental', T: 'theoretical', C: 'computational', M: 'measurement', D: 'data', K: 'conceptual' };
const BR: Record<string, Barrier> = { ob: 'observability', en: 'energy', ts: 'timescale', cx: 'complexity', ds: 'data_scarcity', tg: 'theory_gap', te: 'technology', ae: 'access_ethics', pr: 'precision', df: 'definition' };

/* number | slug | English | Indonesian | unknown kinds | barriers | methods | keywords */
const rows: Record<Domain, string> = {
cosmos: `4|first-stars|How did the first stars and galaxies form?|Bagaimana bintang dan galaksi pertama terbentuk?|OT|ob,te|observation,simulation,spectroscopy|cosmology, galaxies, star formation
5|supermassive-seeds|How did supermassive black holes grow so early?|Bagaimana lubang hitam supermasif tumbuh begitu cepat di awal?|OT|ob,ts|observation,simulation|black holes, galaxies, cosmology
6|fast-radio-bursts|What produces fast radio bursts?|Apa yang menghasilkan semburan radio cepat?|OT|ob,ds|observation,statistics,ml|radio astronomy, transients, machine learning
7|hubble-tension|Why do measurements of the Hubble constant disagree?|Mengapa pengukuran konstanta Hubble tidak sepakat?|M|pr|observation,statistics|cosmology, expansion, supernovae
8|planet-formation|How do planets assemble from dust?|Bagaimana planet tersusun dari debu?|OTC|ts,cx|observation,simulation|exoplanets, star formation, turbulence
9|cosmic-inflation|Did the early universe undergo inflation?|Apakah alam semesta dini mengalami inflasi?|OT|en,ob|observation,theory|cosmology, quantum gravity, gravitational waves
10|ultra-high-energy-rays|Where do the highest-energy cosmic rays come from?|Dari mana sinar kosmik berenergi tertinggi berasal?|O|ds,ob|observation,statistics|cosmic rays, particle physics`,
physics: `15|high-tc|What mechanism produces high-temperature superconductivity?|Mekanisme apa yang menghasilkan superkonduktivitas suhu tinggi?|TC|cx,tg|experiment,theory,simulation|condensed matter, quantum materials
16|neutrino-mass|What gives neutrinos their mass?|Apa yang memberi massa pada neutrino?|ET|pr,en|experiment,theory|neutrinos, particle physics
17|quantum-measurement|What happens in a quantum measurement?|Apa yang terjadi dalam pengukuran kuantum?|KE|df,te|theory,experiment|quantum foundations, information
18|fault-tolerance|Can large fault-tolerant quantum computers be built?|Bisakah komputer kuantum besar yang toleran galat dibangun?|EC|te,cx|experiment,theory|quantum computing, error correction, information
19|glass-transition|What is the nature of the glass transition?|Apa hakikat transisi kaca?|TC|ts,cx|experiment,simulation,theory|condensed matter, complex systems, phase transitions
20|strong-cp|Why does the strong force seem to respect CP symmetry?|Mengapa gaya kuat tampak mematuhi simetri CP?|TM|pr,tg|experiment,theory|CP violation, particle physics, dark matter`,
earth: `21|earthquake-prediction|Can earthquakes be predicted usefully?|Bisakah gempa diprediksi secara berguna?|OD|ob,cx|observation,statistics,ml|earthquakes, forecasting, complex systems
22|deep-earth|What is the composition and dynamics of the deep mantle?|Apa komposisi dan dinamika mantel dalam?|OM|ob|observation,experiment,simulation|mantle, seismology, plate tectonics
23|geodynamo|How does Earth's magnetic field reverse?|Bagaimana medan magnet Bumi berbalik?|TC|ts,cx|simulation,field_survey|geomagnetism, turbulence, fluid dynamics
24|plate-onset|When and how did plate tectonics begin?|Kapan dan bagaimana tektonik lempeng dimulai?|OD|ts,ds|field_survey,chemistry|plate tectonics, early Earth
25|subglacial-life|What do Antarctic subglacial lakes contain?|Apa isi danau subglasial Antarktika?|OE|te,ae|field_survey,genomics,remote_sensing|subglacial lakes, biodiversity, astrobiology
26|ice-sheet-collapse|How quickly can ice sheets lose mass?|Seberapa cepat lapisan es dapat kehilangan massa?|MTC|ts,cx|remote_sensing,simulation|climate, sea level, remote sensing
27|cloud-feedback|How much will clouds amplify or damp warming?|Seberapa besar awan memperkuat atau meredam pemanasan?|CM|cx,pr|simulation,remote_sensing,statistics|climate, turbulence, clouds
28|volcanic-unrest|Which volcanic unrest leads to eruption?|Gejolak vulkanik mana yang berujung letusan?|OD|ds,cx|field_survey,remote_sensing,ml|volcanoes, forecasting, remote sensing
29|soil-microbiome-carbon|How do soil microbes control carbon storage?|Bagaimana mikroba tanah mengendalikan penyimpanan karbon?|DE|cx,ds|genomics,field_survey,statistics|soil, carbon cycle, microbiome, uncertainty
30|tipping-points|Which Earth-system tipping points are near?|Titik kritis sistem Bumi mana yang sudah dekat?|TCM|ts,cx|simulation,statistics,network|climate, tipping points, complex systems`,
ocean: `32|deep-circulation|How will deep ocean circulation change?|Bagaimana sirkulasi laut dalam akan berubah?|OC|ts,ds|observation,simulation|oceanography, climate, circulation
33|vent-ecosystems|How are vent ecosystems connected and recolonised?|Bagaimana ekosistem ventilasi terhubung dan dihuni kembali?|OE|te,ds|field_survey,genomics,network|hydrothermal vents, biodiversity, ecology
34|seabed-unmapped|What features lie on the unmapped seafloor?|Apa saja bentukan di dasar laut yang belum dipetakan?|OD|te,ae|remote_sensing,field_survey|bathymetry, oceanography, remote sensing
35|twilight-zone|How much carbon moves through the ocean twilight zone?|Berapa banyak karbon yang melewati zona senja laut?|MD|ds,cx|sampling,simulation|carbon cycle, oceanography, biodiversity
36|ocean-mixing|What drives mixing in the deep ocean?|Apa yang menggerakkan percampuran di laut dalam?|OT|ob,cx|observation,simulation|turbulence, oceanography, circulation
37|marine-microbes|What do unknown marine microbes do?|Apa peran mikroba laut yang belum dikenal?|DE|cx,ds|genomics,sampling,ml|microbiome, oceanography, machine learning
38|ocean-sound|How does human noise reshape marine life?|Bagaimana kebisingan manusia mengubah kehidupan laut?|OD|ds|observation,statistics,ml|acoustics, marine life, ecology
39|deep-mining-impact|How long does the seabed take to recover from mining?|Berapa lama dasar laut pulih dari penambangan?|EO|ts,ae|experiment,field_survey|biodiversity, seabed mining, ecology
40|indonesian-throughflow|How variable is the Indonesian Throughflow and what does it affect?|Seberapa berubah-ubah Arus Lintas Indonesia dan apa yang dipengaruhinya?|OC|ds,cx|observation,simulation|oceanography, climate, circulation`,
life: `43|protein-dynamics|How do proteins move to carry out their functions?|Bagaimana protein bergerak untuk menjalankan fungsinya?|EC|ts,cx|experiment,simulation,ml|proteins, machine learning, molecular biology
44|development-form|How do cells collectively build body shape?|Bagaimana sel bersama-sama membangun bentuk tubuh?|TE|cx|experiment,simulation,imaging|development, self-organisation, complex systems
45|major-transitions|How did complex cells with nuclei arise?|Bagaimana sel kompleks berinti muncul?|OD|ts,ds|genomics,theory|evolution, early Earth, microbiome
46|genome-function|How much of the genome is functional?|Berapa bagian genom yang fungsional?|KE|df,cx|genomics,experiment,statistics|genomics, evolution
47|antibiotic-evolution|Can the evolution of antibiotic resistance be forecast?|Bisakah evolusi resistansi antibiotik diramalkan?|DC|cx,ds|genomics,experiment,ml|evolution, forecasting, microbiome
48|limits-of-life|What are the physical limits of life?|Apa batas fisik kehidupan?|OE|te,ds|field_survey,experiment|extremophiles, astrobiology, origin of life
49|regeneration|Why can some animals regenerate and others not?|Mengapa sebagian hewan mampu beregenerasi dan lainnya tidak?|ET|cx|genomics,experiment|development, aging, cell biology
50|species-interactions|How do species interaction networks respond to loss?|Bagaimana jaringan interaksi spesies merespons kehilangan?|DT|ds,cx|network,field_survey,statistics|ecology, networks, biodiversity`,
mind: `52|memory-storage|How are long-term memories physically stored?|Bagaimana memori jangka panjang disimpan secara fisik?|ET|cx,ts|experiment,imaging|memory, neuroscience
53|sleep-function|Why do animals sleep?|Mengapa hewan tidur?|ET|cx|experiment,imaging|sleep, neuroscience, evolution
54|neural-code|What is the neural code?|Apa sandi yang dipakai saraf?|TD|cx,tg|experiment,theory,ml|neuroscience, information theory
55|brain-wiring|How does wiring give rise to behaviour?|Bagaimana pengkabelan otak melahirkan perilaku?|DC|cx,te|imaging,network,simulation|connectome, neuroscience, networks
56|neurodegeneration|What triggers common neurodegenerative diseases?|Apa pemicu penyakit neurodegeneratif umum?|ET|ts,cx|experiment,genomics,statistics|neuroscience, aging, proteins
57|learning-efficiency|Why do brains learn from so little data?|Mengapa otak belajar dari data yang begitu sedikit?|TE|tg|experiment,theory,ml|learning, neuroscience, machine learning
58|decision-free-will|How are voluntary decisions formed in the brain?|Bagaimana keputusan sukarela terbentuk di otak?|KE|df,ob|experiment,imaging|decision making, consciousness
59|animal-consciousness|Which animals are conscious?|Hewan mana yang sadar?|KM|df,ob|experiment,theory|consciousness, animal cognition
60|language-origin|How did human language evolve?|Bagaimana bahasa manusia berevolusi?|OD|ts,ds|genomics,theory,field_survey|language, evolution, archaeology`,
math: `68|complexity-limits|What are the true limits of efficient computation?|Apa batas sejati komputasi yang efisien?|TK|tg|proof,theory|computational complexity, algorithms, quantum computing
69|nonlinear-tools|What new mathematics can handle strongly nonlinear systems?|Matematika baru apa yang mampu menangani sistem sangat nonlinear?|TK|tg,cx|theory,proof,simulation|nonlinear systems, turbulence, complex systems
70|theorem-proving|How far can automated theorem proving go, and what will humans understand?|Sejauh mana pembuktian teorema otomatis, dan apa yang dipahami manusia?|CK|cx,df|proof,ml|automated theorem proving, formal verification, machine learning`,
ai: `73|causal-learning|Can machines learn cause and effect from data?|Bisakah mesin belajar sebab-akibat dari data?|TD|tg,ds|ml,statistics,experiment|causality, machine learning
74|reliable-uncertainty|Can models know when they do not know?|Bisakah model tahu kapan ia tidak tahu?|TM|tg|ml,statistics|uncertainty, machine learning, robustness
75|reasoning-emergence|How do reasoning abilities emerge during training?|Bagaimana kemampuan bernalar muncul selama pelatihan?|TE|cx,ae|ml,experiment|learning, interpretability, machine learning
76|alignment-verification|How can we verify that an AI system pursues intended goals?|Bagaimana memverifikasi bahwa sistem AI mengejar tujuan yang dimaksud?|KEM|df,cx|ml,experiment,theory|alignment, interpretability, safety
77|energy-efficient-ai|What are the energy limits of intelligent computation?|Apa batas energi komputasi cerdas?|TE|tg,te|theory,experiment|energy efficiency, information theory, neuroscience
78|scientific-discovery-ai|Can AI generate explanations, not only predictions, in science?|Bisakah AI menghasilkan penjelasan ilmiah, bukan hanya prediksi?|K|df|ml,theory|automated discovery, machine learning, philosophy of science
79|continual-learning|How can models learn continually without forgetting?|Bagaimana model belajar terus tanpa lupa?|TE|tg|ml,experiment|learning, memory, machine learning
80|multi-agent-behaviour|How do collectives of AI agents behave?|Bagaimana perilaku kumpulan agen AI?|EC|cx|ml,simulation,network|multi-agent, complex systems, safety`,
past: `81|human-dispersal|By which routes and when did humans first reach island Southeast Asia and Australia?|Lewat jalur mana dan kapan manusia pertama mencapai Asia Tenggara kepulauan dan Australia?|OD|ds,ts|field_survey,genomics|archaeology, human evolution, sea level
82|homo-floresiensis|Where did Homo floresiensis come from?|Dari mana asal Homo floresiensis?|O|ds|field_survey,imaging|archaeology, human evolution
83|lost-scripts|Can undeciphered scripts such as Linear A be read?|Bisakah aksara tak terbaca seperti Linear A dipecahkan?|DC|ds|statistics,ml|language, archaeology, machine learning
84|megalith-builders|How and why were early megalithic sites built?|Bagaimana dan mengapa situs megalitik awal dibangun?|OK|ds,ts|field_survey,remote_sensing|archaeology, remote sensing
85|hidden-settlements|How many ancient settlements lie hidden under forest and soil?|Berapa banyak permukiman kuno tersembunyi di bawah hutan dan tanah?|OD|te,ae|remote_sensing,field_survey,ml|archaeology, remote sensing, machine learning
86|bronze-age-collapse|What caused the Late Bronze Age collapse?|Apa penyebab keruntuhan Zaman Perunggu Akhir?|DK|ds,cx|field_survey,statistics,network|history, climate, complex systems
87|agriculture-origins|Why did farming arise independently in several places?|Mengapa pertanian muncul mandiri di beberapa tempat?|OK|ds,ts|field_survey,genomics,statistics|archaeology, climate, evolution
88|ancient-population|How large were past populations?|Seberapa besar populasi masa lampau?|DM|ds|statistics,field_survey|history, demography, uncertainty
89|submerged-landscapes|What human history lies on drowned coastlines?|Sejarah manusia apa yang ada di garis pantai yang tenggelam?|OD|te,ae|remote_sensing,field_survey|archaeology, sea level, bathymetry
90|ancient-knowledge-transmission|How did technologies spread between ancient societies?|Bagaimana teknologi menyebar antarmasyarakat kuno?|DK|ds,cx|network,statistics,chemistry|history, networks, archaeology`,
complex: `91|emergence|What makes emergent behaviour predictable or not?|Apa yang membuat perilaku emergen dapat atau tak dapat diprediksi?|KT|df,cx|theory,simulation|emergence, complex systems, information theory
92|network-cascades|Why do some failures cascade through networks?|Mengapa sebagian kegagalan merambat lewat jaringan?|TD|cx,ds|network,simulation,statistics|networks, resilience, complex systems
93|epidemic-forecast|How far ahead can epidemics be forecast?|Sejauh mana wabah bisa diramalkan ke depan?|DT|ds,cx|statistics,network,ml|epidemics, forecasting, networks
94|ecosystem-resilience|What determines whether an ecosystem recovers?|Apa yang menentukan pulih tidaknya suatu ekosistem?|TE|ts,cx|field_survey,simulation,statistics|ecology, resilience, tipping points
95|financial-crises|Can systemic financial crises be anticipated?|Bisakah krisis keuangan sistemik diantisipasi?|DT|cx,ds|statistics,network|economics, networks, forecasting
96|collective-behaviour|How do animal groups make collective decisions?|Bagaimana kelompok hewan membuat keputusan bersama?|ET|cx|experiment,simulation,imaging|collective behaviour, networks, decision making
97|cooperation|How does large-scale cooperation persist?|Bagaimana kerja sama skala besar bertahan?|TE|cx|theory,experiment,network|cooperation, evolution, networks
98|city-scaling|Why do cities follow regular scaling patterns?|Mengapa kota mengikuti pola penskalaan yang teratur?|TD|cx,ds|statistics,theory,network|cities, scaling, complex systems
99|information-spread|What governs the spread of information and misinformation?|Apa yang mengatur penyebaran informasi dan misinformasi?|DT|ae,cx|network,ml,statistics|information, networks, epidemics
100|early-warning|Are there universal early-warning signals before abrupt change?|Adakah sinyal peringatan dini universal sebelum perubahan mendadak?|TD|tg,ds|statistics,simulation,network|tipping points, complex systems, forecasting`,
};

const NOTE = t('Not yet reviewed. Treat the framing as a candidate question; the atlas has not checked the current literature.', 'Belum ditinjau. Perlakukan rumusannya sebagai pertanyaan kandidat; atlas belum memeriksa literatur terkini.');
const SCOPE = t('No status assessment has been made.', 'Belum ada penilaian status.');

function make(domain: Domain, row: string): Question {
  const [n, slug, en, id, uk, br, methods, kw] = row.split('|');
  return {
    id: slug, n: Number(n), slug, domain, alsoDomains: [], tier: 'candidate',
    title: t(en, id), formulation: t(en, id), statuses: ['unreviewed'], statusNote: NOTE, statusScope: SCOPE, statusRefs: [],
    reviewed: null, history: [], known: [], unknown: [], hypotheses: [], evidence: [], barriers: [], resolve: [], opportunities: [],
    unknownKinds: [...uk].map(c => UK[c]), barrierTypes: br.split(',').map(c => BR[c]), methods: methods.split(',') as Method[],
    keywords: kw.split(', '), datasets: [],
  };
}

const parsed = (Object.keys(rows) as Domain[]).flatMap(d => rows[d].split('\n').map(r => make(d, r)));

/* Mathematics entries whose status was checked against sources on 2026-12-31. */
const checked = (n: number, slug: string, en: string, id: string, fEn: string, fId: string, statuses: Question['statuses'], noteEn: string, noteId: string, refs: string[], kw: string, extra: Partial<Question> = {}): Question => ({
  ...make('math', `${n}|${slug}|${en}|${id}|T|tg|proof,theory|${kw}`),
  formulation: t(fEn, fId), statuses, statusNote: t(noteEn, noteId), statusScope: t('Status check only; this is not a full review of the topic.', 'Hanya pemeriksaan status; bukan tinjauan lengkap topik.'),
  statusRefs: refs, reviewed: REVIEW, history: [{ date: REVIEW, statuses, note: t(noteEn, noteId) }], ...extra,
});

export const candidates: Question[] = [
  ...parsed,
  checked(63, 'bsd', 'Do elliptic curves reveal their rational points through an L-function?', 'Apakah kurva eliptik menyingkap titik rasionalnya lewat fungsi-L?',
    'Birch and Swinnerton-Dyer conjecture: the rank of an elliptic curve over the rationals equals the order of vanishing of its L-function at s = 1.', 'Konjektur Birch dan Swinnerton-Dyer: rank kurva eliptik atas bilangan rasional sama dengan orde kenolan fungsi-L-nya di s = 1.',
    ['claimed_resolution'], 'Clay lists it as “Active”; its 23 December 2026 update mentions a document proposing a formally verified solution. Not settled.', 'Clay mencantumkannya “Active”; pembaruan 23 Desember 2026 menyebut dokumen yang mengusulkan solusi terverifikasi formal. Belum tuntas.', ['clay_list', 'clay_news26'], 'number theory, elliptic curves, formal verification'),
  checked(64, 'hodge', 'Which shapes inside a space come from algebraic equations?', 'Bentuk mana di dalam suatu ruang yang berasal dari persamaan aljabar?',
    'Hodge conjecture: on a smooth complex projective variety, every rational Hodge class is a rational combination of classes of algebraic cycles.', 'Konjektur Hodge: pada varietas projektif kompleks mulus, setiap kelas Hodge rasional adalah kombinasi rasional kelas siklus aljabar.',
    ['open'], 'Listed as unsolved by the Clay Mathematics Institute on 31 December 2026.', 'Tercantum belum terpecahkan oleh Clay Mathematics Institute per 31 Desember 2026.', ['clay_list'], 'algebraic geometry, topology'),
  checked(65, 'navier-stokes', 'Do smooth fluid flows always stay smooth?', 'Apakah aliran fluida yang mulus selalu tetap mulus?',
    'Navier–Stokes existence and smoothness: in three dimensions, do smooth solutions of the incompressible equations exist for all time, or can they break down?', 'Eksistensi dan kemulusan Navier–Stokes: dalam tiga dimensi, apakah solusi mulus persamaan tak termampatkan ada untuk semua waktu, atau bisa rusak?',
    ['claimed_resolution'], 'A finite-time breakdown with a smooth external force was announced by OpenAI on 8 September 2026 and is not peer reviewed. Clay lists the problem as “Active”. The unforced case is not decided by that claim, and it does not solve turbulence.', 'Kerusakan dalam waktu hingga dengan gaya luar mulus diumumkan OpenAI pada 8 September 2026 dan belum ditelaah sejawat. Clay mencantumkannya “Active”. Kasus tanpa gaya tidak diputuskan klaim itu, dan klaim itu tidak memecahkan turbulensi.', ['clay_list', 'openai_ns'], 'nonlinear systems, turbulence, fluid dynamics'),
  checked(66, 'yang-mills', 'Why do force-carrying fields acquire a mass gap?', 'Mengapa medan pembawa gaya memperoleh celah massa?',
    'Yang–Mills existence and mass gap: construct quantum Yang–Mills theory rigorously in four dimensions and prove it has a positive mass gap.', 'Eksistensi Yang–Mills dan celah massa: bangun teori Yang–Mills kuantum secara ketat di empat dimensi dan buktikan adanya celah massa positif.',
    ['open'], 'Listed as unsolved by the Clay Mathematics Institute on 31 December 2026.', 'Tercantum belum terpecahkan oleh Clay Mathematics Institute per 31 Desember 2026.', ['clay_list'], 'particle physics, quantum field theory'),
  checked(67, 'collatz', 'Does the Collatz sequence always reach 1?', 'Apakah barisan Collatz selalu mencapai 1?',
    'For every positive integer n, does repeatedly applying n → n/2 (even) or 3n+1 (odd) eventually reach 1?', 'Untuk setiap bilangan bulat positif n, apakah penerapan berulang n → n/2 (genap) atau 3n+1 (ganjil) akhirnya mencapai 1?',
    ['open'], 'No proof is established. Computation has checked large ranges and a partial result covers “almost all” starting values in a technical sense.', 'Belum ada bukti. Komputasi telah memeriksa rentang besar dan hasil parsial mencakup “hampir semua” nilai awal dalam arti teknis.', ['tao22', 'barina21', 'barina25'], 'number theory, dynamical systems, nonlinear systems'),
];
