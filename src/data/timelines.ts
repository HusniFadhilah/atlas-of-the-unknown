import { t } from './make';
import type { L } from './schema';

export const STAGES: L[] = [
  t('Initial question', 'Pertanyaan awal'), t('Early observations', 'Pengamatan awal'), t('Competing explanations', 'Penjelasan yang bersaing'),
  t('Technological advances', 'Kemajuan teknologi'), t('Key evidence', 'Bukti kunci'), t('Scientific acceptance', 'Penerimaan ilmiah'), t('Remaining questions', 'Pertanyaan tersisa'),
];

export interface Timeline { id: string; title: L; steps: { when: string; text: L; refs: string[] }[] }
const s = (when: string, refs: string, en: string, id: string) => ({ when, refs: refs ? refs.split(' ') : [], text: t(en, id) });

export const timelines: Timeline[] = [
  { id: 'plates', title: t('Plate tectonics', 'Tektonik lempeng'), steps: [
    s('1910s', '', 'Why do the coasts of distant continents seem to fit together?', 'Mengapa garis pantai benua yang berjauhan tampak saling pas?'),
    s('1912', '', 'Wegener argues for continental drift from fossils, rocks and past climates.', 'Wegener berargumen tentang hanyutan benua dari fosil, batuan, dan iklim purba.'),
    s('1920s–1950s', '', 'Drift is disputed; fixed-continent accounts dominate and no accepted driving mechanism exists.', 'Hanyutan diperdebatkan; pandangan benua tetap mendominasi dan belum ada mekanisme penggerak yang diterima.'),
    s('1950s', '', 'Sonar seafloor mapping and marine magnetometers reveal ridges and magnetic stripes.', 'Pemetaan sonar dan magnetometer laut menyingkap punggungan dan pola garis magnetik.'),
    s('1963', 'vine63', 'Vine and Matthews explain magnetic anomalies by seafloor spreading with field reversals.', 'Vine dan Matthews menjelaskan anomali magnetik lewat pemekaran dasar laut dan pembalikan medan.'),
    s('1967–1970s', 'mckenzie67', 'Rigid plates on a sphere give a quantitative theory that becomes consensus.', 'Lempeng tegar pada bola memberi teori kuantitatif yang menjadi konsensus.'),
    s('Today', '', 'When did plate tectonics begin, and what drives its details?', 'Kapan tektonik lempeng bermula, dan apa yang menggerakkan rinciannya?'),
  ] },
  { id: 'germs', title: t('Germ theory', 'Teori kuman'), steps: [
    s('Antiquity–1800s', '', 'What causes contagious disease and putrefaction?', 'Apa penyebab penyakit menular dan pembusukan?'),
    s('1840s–1850s', '', 'Handwashing and water-source investigations link practices to disease.', 'Cuci tangan dan penyelidikan sumber air mengaitkan praktik dengan penyakit.'),
    s('mid-1800s', '', 'Miasma (bad air) competes with contagion by living agents.', 'Teori miasma (udara buruk) bersaing dengan penularan oleh agen hidup.'),
    s('1800s', '', 'Better microscopes, staining and pure-culture methods.', 'Mikroskop, pewarnaan, dan biakan murni yang lebih baik.'),
    s('1867–1882', 'lister67 koch82', 'Antiseptic surgery, then Koch’s identification of the tuberculosis bacterium.', 'Bedah antiseptik, lalu identifikasi bakteri tuberkulosis oleh Koch.'),
    s('1880s–1900s', '', 'Microbial causation becomes mainstream medicine.', 'Penyebab mikroba menjadi arus utama kedokteran.'),
    s('Today', '', 'How do host, microbiome and environment shape who falls ill?', 'Bagaimana inang, mikrobioma, dan lingkungan menentukan siapa yang sakit?'),
  ] },
  { id: 'dna', title: t('The structure of DNA', 'Struktur DNA'), steps: [
    s('1800s–1940s', '', 'What carries hereditary information?', 'Apa pembawa informasi keturunan?'),
    s('1944', 'avery44', 'Avery and colleagues find the transforming substance in bacteria is DNA.', 'Avery dkk. menemukan zat transformasi pada bakteri adalah DNA.'),
    s('1940s–1952', 'hershey52', 'Protein versus DNA; phage experiments strengthen the case for DNA.', 'Protein versus DNA; eksperimen fag menguatkan DNA.'),
    s('early 1950s', 'franklin53 wilkins53', 'X-ray diffraction of DNA fibres.', 'Difraksi sinar-X serat DNA.'),
    s('1953', 'watson53 franklin53 wilkins53', 'The double-helix model, published alongside diffraction evidence from Franklin, Gosling, Wilkins and colleagues.', 'Model heliks ganda, terbit bersama bukti difraksi dari Franklin, Gosling, Wilkins, dan rekan.'),
    s('1958', 'meselson58', 'Semi-conservative replication confirmed; the model becomes foundational.', 'Replikasi semikonservatif dikonfirmasi; model menjadi fondasi.'),
    s('Today', '', 'How is genome function organised and regulated?', 'Bagaimana fungsi genom diatur?'),
  ] },
  { id: 'gw', title: t('Gravitational waves', 'Gelombang gravitasi'), steps: [
    s('1916', '', 'Does general relativity predict waves of spacetime?', 'Apakah relativitas umum memprediksi gelombang ruang-waktu?'),
    s('1975', 'hulse75', 'A binary pulsar is discovered; its orbit later decays as radiation predicts.', 'Pulsar biner ditemukan; orbitnya kemudian menyusut sesuai prediksi radiasi.'),
    s('1920s–1960s', '', 'Physicists debate whether the waves are physical or coordinate artefacts.', 'Fisikawan berdebat apakah gelombangnya fisik atau artefak koordinat.'),
    s('1970s–2010s', '', 'Kilometre-scale laser interferometers reach the needed sensitivity.', 'Interferometer laser skala kilometer mencapai kepekaan yang diperlukan.'),
    s('2015–2016', 'ligo16', 'Direct detection of a binary black-hole merger.', 'Deteksi langsung penggabungan lubang hitam biner.'),
    s('2017', 'ligo17', 'A neutron-star merger seen in waves and light consolidates the field.', 'Penggabungan bintang neutron terlihat lewat gelombang dan cahaya, mengukuhkan bidang ini.'),
    s('Today', '', 'Is there a primordial background, and does gravity deviate from theory?', 'Adakah latar primordial, dan apakah gravitasi menyimpang dari teori?'),
  ] },
  { id: 'exoplanets', title: t('Exoplanets', 'Eksoplanet'), steps: [
    s('Antiquity–1900s', '', 'Do other stars have planets?', 'Apakah bintang lain punya planet?'),
    s('1988', 'campbell88', 'Radial-velocity searches report tentative substellar companions.', 'Pencarian kecepatan radial melaporkan pendamping substelar tentatif.'),
    s('1990s', '', 'Are signals planets, brown dwarfs or stellar activity?', 'Apakah sinyalnya planet, katai cokelat, atau aktivitas bintang?'),
    s('1990s–2009', '', 'Precise spectrographs and space photometry.', 'Spektrograf presisi dan fotometri antariksa.'),
    s('1992, 1995', 'wolszczan92 mayor95', 'Planets around a pulsar, then around a Sun-like star.', 'Planet di sekitar pulsar, lalu di sekitar bintang mirip Matahari.'),
    s('2000s', 'nasa_ea', 'Thousands of confirmations make exoplanets routine.', 'Ribuan konfirmasi menjadikan eksoplanet hal biasa.'),
    s('Today', 'schwiet18', 'Which are habitable, and could we recognise life?', 'Mana yang layak huni, dan bisakah kita mengenali kehidupan?'),
  ] },
  { id: 'stars', title: t('What stars are made of', 'Susunan bintang'), steps: [
    s('1835', '', 'Can the composition of stars ever be known?', 'Mungkinkah susunan bintang diketahui?'),
    s('1859–1900s', '', 'Spectral lines identify elements in the Sun and stars.', 'Garis spektrum mengenali unsur di Matahari dan bintang.'),
    s('early 1900s', '', 'Many assume stellar composition resembles Earth’s.', 'Banyak yang menganggap susunan bintang mirip Bumi.'),
    s('1910s–1920s', '', 'Ionisation theory connects line strength to temperature.', 'Teori ionisasi menghubungkan kekuatan garis dengan suhu.'),
    s('1925', 'payne25', 'Payne’s analysis indicates hydrogen and helium are extremely abundant.', 'Analisis Payne menunjukkan hidrogen dan helium sangat melimpah.'),
    s('1929', 'russell29', 'Further work, including Russell’s, brings acceptance of hydrogen dominance.', 'Kajian lanjutan, termasuk Russell, membawa penerimaan dominasi hidrogen.'),
    s('Today', '', 'How were the elements distributed across cosmic history?', 'Bagaimana unsur tersebar sepanjang sejarah kosmik?'),
  ] },
];
