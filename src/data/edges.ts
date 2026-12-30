import type { Edge, EdgeType } from './schema';
import { t } from './make';

const TY: Record<string, EdgeType> = { req: 'requires', met: 'shares_method', obs: 'depends_on_observation', tec: 'requires_technology', evi: 'evidence_for', fw: 'same_framework', cmp: 'competing', int: 'interdisciplinary' };
const ST = { d: 'documented', p: 'plausible', s: 'speculative' } as const;

/* source > target | type | status | references | English | Indonesian
   For "req" and "obs"/"tec", the SOURCE is the question that needs the TARGET. For "evi", progress on the source informs the target. */
const rows = `
dark-matter>dark-energy|fw|d|planck18|Both are components of the ΛCDM model fitted to the same data.|Keduanya komponen model ΛCDM yang dicocokkan pada data yang sama.
dark-matter>first-stars|req|d|bertone18 planck18|Standard models of early galaxy formation depend on how dark matter clusters.|Model baku pembentukan galaksi awal bergantung pada cara materi gelap menggumpal.
dark-matter>strong-cp|evi|p|bertone18|Axions are proposed both for dark matter and for the strong CP problem.|Aksion diusulkan sekaligus untuk materi gelap dan masalah CP kuat.
dark-matter>quantum-gravity|int|s||Some proposals link dark matter to gravity beyond general relativity.|Sebagian usulan mengaitkan materi gelap dengan gravitasi di luar relativitas umum.
supermassive-seeds>dark-matter|req|p||Growth scenarios assume a dark-matter halo history.|Skenario pertumbuhan mengasumsikan riwayat halo materi gelap.
neutrino-mass>dark-matter|evi|p|canetti12|Heavier neutrino states have been proposed as dark-matter candidates.|Keadaan neutrino lebih berat pernah diusulkan sebagai kandidat materi gelap.
dark-energy>hubble-tension|fw|d|hubble21|Explanations of the Hubble tension often modify the dark sector.|Penjelasan ketegangan Hubble sering mengubah sektor gelap.
hubble-tension>dark-energy|evi|d|hubble21|Resolving the tension constrains models of cosmic acceleration.|Menuntaskan ketegangan itu membatasi model percepatan kosmik.
dark-energy>quantum-gravity|req|p|weinberg89|The size of vacuum energy is tied to how quantum fields gravitate.|Besar energi vakum terkait cara medan kuantum bergravitasi.
cosmic-inflation>quantum-gravity|req|p||A complete account of inflation's origin likely involves high-energy gravity.|Penjelasan lengkap asal inflasi kemungkinan melibatkan gravitasi energi tinggi.
cosmic-inflation>first-stars|evi|p|planck18|Initial fluctuations set the starting conditions for structure.|Fluktuasi awal menentukan kondisi mula struktur.
bh-information>quantum-gravity|req|d|almheiri21|Resolving the paradox fully requires a quantum description of gravity.|Menuntaskan paradoks sepenuhnya memerlukan deskripsi kuantum gravitasi.
bh-information>quantum-gravity|evi|d|penington20|Information calculations are a consistency test for quantum gravity.|Perhitungan informasi menjadi uji konsistensi gravitasi kuantum.
bh-information>fault-tolerance|met|p|almheiri21|Quantum error-correction ideas are used to describe black-hole interiors.|Gagasan koreksi galat kuantum dipakai untuk menggambarkan interior lubang hitam.
fault-tolerance>quantum-gravity|int|s|willow24|Better quantum devices might one day simulate toy gravity models.|Perangkat kuantum yang lebih baik mungkin kelak menyimulasikan model mainan gravitasi.
quantum-gravity>quantum-measurement|fw|p|bose17|Both concern what quantum superposition means for macroscopic systems.|Keduanya menyangkut arti superposisi kuantum bagi sistem makroskopik.
baryon-asymmetry>neutrino-mass|req|p|canetti12|Leptogenesis relies on the origin of neutrino mass.|Leptogenesis bertumpu pada asal massa neutrino.
baryon-asymmetry>strong-cp|met|p||Both are probed by precision electric-dipole-moment experiments.|Keduanya diselidiki lewat eksperimen presisi momen dipol listrik.
baryon-asymmetry>cosmic-inflation|req|p|canetti12|The asymmetry must arise after inflation dilutes earlier matter.|Asimetri harus muncul setelah inflasi mengencerkan materi sebelumnya.
ultra-high-energy-rays>quantum-gravity|evi|p|amelino13|High-energy particles over long distances test some quantum-spacetime effects.|Partikel energi tinggi berjarak jauh menguji sebagian efek ruang-waktu kuantum.
fast-radio-bursts>quantum-gravity|evi|s|amelino13|Arrival-time studies of distant transients can bound propagation effects.|Studi waktu tiba transien jauh dapat membatasi efek perambatan.
turbulence>navier-stokes|fw|d|sreeni97 clay_list|Same equations; the mathematical and physical questions are different.|Persamaannya sama; pertanyaan matematis dan fisikanya berbeda.
turbulence>nonlinear-tools|req|p|sreeni97|A first-principles theory may need new methods for nonlinear systems.|Teori prinsip pertama mungkin memerlukan metode baru untuk sistem nonlinear.
cloud-feedback>turbulence|req|d|duraisamy19|Cloud processes are turbulent and unresolved in climate models.|Proses awan bersifat turbulen dan tak terurai dalam model iklim.
ocean-mixing>turbulence|req|p|sreeni97|Deep mixing is produced by small-scale turbulence.|Percampuran dalam dihasilkan turbulensi skala kecil.
deep-circulation>ocean-mixing|req|p||Overturning circulation depends on how water mixes upward.|Sirkulasi balik bergantung pada cara air bercampur ke atas.
indonesian-throughflow>ocean-mixing|req|p||Water properties in the throughflow are reshaped by mixing.|Sifat air pada arus lintas dibentuk ulang oleh percampuran.
indonesian-throughflow>deep-circulation|evi|p||Inter-ocean exchange is part of the global circulation.|Pertukaran antarsamudra adalah bagian sirkulasi global.
geodynamo>turbulence|req|p||Core flow that generates the field is turbulent.|Aliran inti yang membangkitkan medan bersifat turbulen.
planet-formation>turbulence|req|p||Turbulence affects how dust grains collide in disks.|Turbulensi memengaruhi tumbukan butir debu di cakram.
habitability>planet-formation|req|p||Water delivery and orbit depend on formation history.|Pasokan air dan orbit bergantung pada riwayat pembentukan.
habitability>origin-of-life|req|p|schwiet18|Judging where life could arise depends on knowing how it starts.|Menilai di mana kehidupan bisa muncul bergantung pada cara ia bermula.
origin-of-life>habitability|evi|p|martin08|Plausible origin environments guide which worlds to study.|Lingkungan asal yang masuk akal memandu dunia mana yang dipelajari.
origin-of-life>deep-ocean-life|obs|p|martin08 corliss79|Vent hypotheses draw on observations of deep vent systems.|Hipotesis ventilasi bersandar pada pengamatan sistem ventilasi dalam.
origin-of-life>plate-onset|req|p||The tectonic setting of early Earth shapes available environments.|Tatanan tektonik Bumi purba menentukan lingkungan yang tersedia.
origin-of-life>limits-of-life|met|p||Both use chemistry of extreme environments.|Keduanya memakai kimia lingkungan ekstrem.
major-transitions>origin-of-life|fw|p||Both reconstruct early evolution from sparse records.|Keduanya merekonstruksi evolusi awal dari rekaman jarang.
subglacial-life>habitability|evi|p|subglacial22|Ice-covered lakes are studied as analogues for icy moons.|Danau bawah es dipelajari sebagai analog bulan es.
subglacial-life>limits-of-life|evi|p|subglacial22|Isolated cold water tests what life tolerates.|Air dingin terisolasi menguji batas ketahanan hidup.
limits-of-life>habitability|evi|p||Known extremes bound where life might persist.|Batas ekstrem yang dikenal membatasi di mana hidup mungkin bertahan.
deep-ocean-life>seabed-unmapped|obs|d|seabed26 bell25|Habitat mapping underpins where to sample.|Pemetaan habitat mendasari lokasi pengambilan sampel.
deep-ocean-life>vent-ecosystems|fw|d|ramirez10|Vents are one of the deep-sea habitat types.|Ventilasi adalah salah satu tipe habitat laut dalam.
deep-mining-impact>deep-ocean-life|req|d|rabone23|Impacts cannot be assessed without knowing what lives there.|Dampak tak bisa dinilai tanpa mengetahui isinya.
twilight-zone>marine-microbes|req|p||Carbon transfer depends on microbial processing.|Transfer karbon bergantung pada pengolahan mikroba.
marine-microbes>deep-ocean-life|met|p||Environmental DNA methods serve both.|Metode DNA lingkungan melayani keduanya.
ocean-sound>deep-ocean-life|met|s||Passive acoustics could complement visual surveys.|Akustik pasif dapat melengkapi survei visual.
deep-ocean-life>distribution-shift|int|p|geirhos20|Image classifiers meet new sites and unseen taxa.|Pengklasifikasi citra bertemu lokasi baru dan takson asing.
hidden-settlements>distribution-shift|int|p|wilds|Detection models must transfer between landscapes.|Model deteksi harus berpindah antarbentang alam.
submerged-landscapes>seabed-unmapped|obs|p|seabed26|Drowned coasts need high-resolution bathymetry.|Pesisir tenggelam memerlukan batimetri resolusi tinggi.
human-dispersal>submerged-landscapes|obs|p||Sites along former coasts may now be underwater.|Situs di pesisir lama mungkin kini terendam.
homo-floresiensis>human-dispersal|evi|p||Island arrivals inform dispersal ability and timing.|Kedatangan di pulau memberi petunjuk kemampuan dan waktu penyebaran.
lost-scripts>language-origin|int|s||Both study language from incomplete traces.|Keduanya mempelajari bahasa dari jejak tak lengkap.
hidden-settlements>ancient-population|evi|p||Settlement counts inform population estimates.|Jumlah permukiman memberi dasar taksiran penduduk.
bronze-age-collapse>network-cascades|int|p||Collapse can be studied as a cascade through trade networks.|Keruntuhan dapat dipelajari sebagai rambatan dalam jaringan dagang.
agriculture-origins>tipping-points|int|s||Both ask how climate change reorganises systems.|Keduanya menanyakan bagaimana perubahan iklim menata ulang sistem.
megalith-builders>ancient-knowledge-transmission|evi|p||Building techniques are one trace of exchange.|Teknik bangunan adalah salah satu jejak pertukaran.
ancient-knowledge-transmission>information-spread|int|p||Diffusion models apply to both.|Model difusi berlaku untuk keduanya.
aging>neurodegeneration|evi|p|lopez23|Age is a major risk factor for neurodegeneration.|Usia adalah faktor risiko utama neurodegenerasi.
neurodegeneration>protein-dynamics|req|p||Misfolded proteins feature in several diseases.|Protein salah lipat muncul pada beberapa penyakit.
regeneration>aging|evi|p||Repair capacity is relevant to age-related decline.|Kapasitas perbaikan relevan bagi penurunan terkait usia.
genome-function>aging|evi|p|horvath13|Regulatory marks used by aging clocks depend on genome function.|Tanda regulasi pada jam penuaan bergantung pada fungsi genom.
development-form>regeneration|req|p||Regrowth reuses developmental programmes.|Pertumbuhan kembali memakai ulang program perkembangan.
antibiotic-evolution>epidemic-forecast|met|p||Both forecast evolving populations.|Keduanya meramalkan populasi yang berevolusi.
species-interactions>ecosystem-resilience|req|p||Recovery depends on interaction structure.|Pemulihan bergantung pada struktur interaksi.
soil-microbiome-carbon>cloud-feedback|fw|p||Both are major uncertainties in climate projection.|Keduanya ketidakpastian besar dalam proyeksi iklim.
protein-dynamics>distribution-shift|int|p|alphafold21|Structure predictors must generalise to unfamiliar proteins.|Prediktor struktur harus berlaku pada protein yang asing.
consciousness>neural-code|req|p|koch16|Explaining experience likely depends on how brains represent information.|Menjelaskan pengalaman kemungkinan bergantung pada cara otak merepresentasikan informasi.
consciousness>animal-consciousness|evi|p|seth22|Theories imply different answers for other species.|Teori yang berbeda mengimplikasikan jawaban berbeda bagi spesies lain.
consciousness>decision-free-will|fw|p||Both probe awareness and agency.|Keduanya menyelidiki kesadaran dan agensi.
memory-storage>neural-code|req|p||Stored content is read through neural activity.|Isi tersimpan dibaca lewat aktivitas saraf.
sleep-function>memory-storage|evi|p||Sleep is studied for its role in memory.|Tidur dikaji perannya dalam memori.
brain-wiring>neural-code|evi|p||Connectivity constrains possible codes.|Konektivitas membatasi sandi yang mungkin.
learning-efficiency>neural-code|req|p||Understanding learning needs knowledge of representation.|Memahami pembelajaran perlu pengetahuan tentang representasi.
learning-efficiency>distribution-shift|evi|p|geirhos20|Contrasts between human and model learning suggest remedies.|Perbedaan belajar manusia dan model mengisyaratkan perbaikan.
continual-learning>memory-storage|int|p||Memory consolidation inspires methods against forgetting.|Konsolidasi memori mengilhami metode melawan lupa.
interpretability>neural-code|met|p|olah20|Circuit analysis resembles methods for reading neurons.|Analisis sirkuit menyerupai metode membaca neuron.
interpretability>consciousness|int|s|tononi16|Knowing mechanisms might allow theories to be applied to AI.|Memahami mekanisme mungkin memungkinkan teori diterapkan pada AI.
distribution-shift>interpretability|req|p|geirhos20|Diagnosing shortcuts benefits from knowing what a model uses.|Mendiagnosis jalan pintas terbantu bila tahu apa yang dipakai model.
alignment-verification>interpretability|req|p|olah20|Verifying goals may require inspecting mechanisms.|Memverifikasi tujuan mungkin perlu memeriksa mekanisme.
alignment-verification>distribution-shift|req|p||Behaviour tested in one setting must hold in others.|Perilaku yang diuji di satu kondisi harus bertahan di kondisi lain.
reliable-uncertainty>distribution-shift|fw|d|ovadia19|Uncertainty quality is evaluated under shift.|Mutu ketidakpastian dievaluasi saat terjadi pergeseran.
causal-learning>distribution-shift|evi|p||Causal structure is proposed as a route to robust transfer.|Struktur kausal diusulkan sebagai jalan alih-guna yang tangguh.
reasoning-emergence>interpretability|req|p||Explaining emergence needs a view inside the model.|Menjelaskan kemunculan butuh pandangan ke dalam model.
scientific-discovery-ai>interpretability|req|p|wang23|Explanations from AI require understanding what it learned.|Penjelasan dari AI memerlukan pemahaman atas apa yang dipelajarinya.
energy-efficient-ai>neural-code|int|s||Brains are a reference for efficient computation.|Otak menjadi acuan komputasi hemat energi.
multi-agent-behaviour>collective-behaviour|int|p||Models of animal groups may transfer to agent collectives.|Model kelompok hewan mungkin berlaku bagi kumpulan agen.
multi-agent-behaviour>alignment-verification|req|p||Collective behaviour complicates verification.|Perilaku kolektif mempersulit verifikasi.
p-vs-np>complexity-limits|fw|d|fortnow09|P versus NP is the central case of this broader question.|P versus NP adalah kasus pusat pertanyaan yang lebih luas ini.
theorem-proving>p-vs-np|req|p|cook71|Worst-case proof search is bounded by computational complexity.|Pencarian bukti kasus terburuk dibatasi kompleksitas komputasi.
theorem-proving>riemann|evi|d|clay_news26|The announced result was formally verified.|Hasil yang diumumkan diverifikasi secara formal.
riemann>bsd|fw|p||Both concern the zeros or behaviour of L-functions.|Keduanya menyangkut nol atau perilaku fungsi-L.
collatz>nonlinear-tools|req|s|tao22|A proof may need new tools for discrete dynamics.|Pembuktian mungkin perlu alat baru untuk dinamika diskret.
yang-mills>quantum-gravity|fw|p||Rigorous quantum field theory underlies both.|Teori medan kuantum yang ketat mendasari keduanya.
hodge>yang-mills|met|s||Geometric methods are used in both areas.|Metode geometri dipakai di kedua bidang.
high-tc>nonlinear-tools|int|s||Strongly correlated systems resist standard approximations.|Sistem berkorelasi kuat sulit ditangani aproksimasi baku.
glass-transition>emergence|evi|p||Collective slowing is an example of emergent behaviour.|Perlambatan kolektif adalah contoh perilaku emergen.
emergence>consciousness|int|s||Some accounts treat experience as emergent.|Sebagian pandangan menganggap pengalaman bersifat emergen.
network-cascades>epidemic-forecast|met|p||Contagion models describe both.|Model penularan menggambarkan keduanya.
information-spread>epidemic-forecast|met|p||Spreading processes share mathematics.|Proses penyebaran berbagi matematika.
financial-crises>network-cascades|req|p||Systemic risk arises from linked failures.|Risiko sistemik timbul dari kegagalan berantai.
early-warning>tipping-points|evi|p||Warning signals would apply to Earth-system thresholds.|Sinyal peringatan akan berlaku pada ambang sistem Bumi.
early-warning>ecosystem-resilience|evi|p||Slowing recovery is a candidate signal.|Pemulihan yang melambat adalah kandidat sinyal.
tipping-points>ice-sheet-collapse|req|p||Ice sheets are a candidate tipping element.|Lapisan es adalah kandidat unsur kritis.
tipping-points>deep-circulation|req|p||Overturning circulation is a candidate tipping element.|Sirkulasi balik adalah kandidat unsur kritis.
ice-sheet-collapse>subglacial-life|met|p|subglacial22|Radar and altimetry survey both.|Radar dan altimetri menyurvei keduanya.
earthquake-prediction>deep-earth|req|p||Stress conditions depend on subsurface structure.|Kondisi tegangan bergantung pada struktur bawah permukaan.
earthquake-prediction>early-warning|int|s||Searches for precursors resemble early-warning research.|Pencarian prekursor menyerupai riset peringatan dini.
volcanic-unrest>earthquake-prediction|met|p||Both interpret seismic precursors.|Keduanya menafsirkan prekursor seismik.
plate-onset>deep-earth|req|p||Onset depends on mantle temperature and dynamics.|Permulaannya bergantung pada suhu dan dinamika mantel.
cooperation>collective-behaviour|fw|p||Both study coordination among individuals.|Keduanya mengkaji koordinasi antarindividu.
city-scaling>network-cascades|met|p||Network models are used for both.|Model jaringan dipakai untuk keduanya.
`.trim();

export const edges: Edge[] = rows.split('\n').map(line => {
  const [pair, ty, st, refs, en, id] = line.split('|');
  const [source, target] = pair.split('>');
  return { source, target, type: TY[ty], status: ST[st as keyof typeof ST], refs: refs ? refs.split(' ') : [], explanation: t(en, id) };
});
