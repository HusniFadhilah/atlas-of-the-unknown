import { t } from '../make';

/* Well-known places, curator-entered and rounded to about 0.1–1°. Not a survey of all sites. */
export const vents: [string, number, number][] = [
  ['TAG', 26, -45], ['Lost City', 30, -42], ['Rainbow', 36, -34], ['Snake Pit', 23, -45], ['Galápagos Rift', 1, -86], ['East Pacific Rise 9°50′N', 10, -104],
  ['East Pacific Rise 21°N', 21, -109], ['Endeavour Segment', 48, -129], ['Axial Seamount', 46, -130], ['Kairei', -25, 70], ['Longqi', -38, 50],
  ['East Scotia Ridge', -58, -30], ['Beebe', 18, -82], ['Loki’s Castle', 74, 8], ['Aurora (Gakkel Ridge)', 83, -6], ['Okinawa Trough', 25, 124], ['PACMANUS', -4, 152],
];
export const researchSites: { name: string; lat: number; lon: number; kind: 'station' | 'timeseries' | 'institute' }[] = [
  { name: 'McMurdo Station', lat: -77.8, lon: 166.7, kind: 'station' }, { name: 'Amundsen–Scott South Pole Station', lat: -89.9, lon: 0, kind: 'station' },
  { name: 'Vostok Station', lat: -78.5, lon: 106.8, kind: 'station' }, { name: 'Concordia Station', lat: -75.1, lon: 123.3, kind: 'station' },
  { name: 'Rothera Research Station', lat: -67.6, lon: -68.1, kind: 'station' }, { name: 'Station ALOHA', lat: 22.75, lon: -158, kind: 'timeseries' },
  { name: 'Bermuda Atlantic Time-series (BATS)', lat: 31.7, lon: -64.2, kind: 'timeseries' }, { name: 'Porcupine Abyssal Plain observatory', lat: 49, lon: -16.5, kind: 'timeseries' },
  { name: 'MBARI', lat: 36.8, lon: -121.8, kind: 'institute' }, { name: 'Woods Hole Oceanographic Institution', lat: 41.5, lon: -70.7, kind: 'institute' },
];
export const seabedMapped = [
  { year: 2017, pct: 6 }, { year: 2024, pct: 26.1 }, { year: 2025, pct: 27.3 }, { year: 2026, pct: 28.7 },
];
export const coverageStates = [
  { id: 'unobserved', name: t('Unobserved', 'Belum diamati'), text: t('No direct observation is known. Absence of data is not absence of features.', 'Tidak diketahui ada pengamatan langsung. Ketiadaan data bukan ketiadaan objek.') },
  { id: 'insufficient', name: t('Insufficiently surveyed', 'Kurang disurvei'), text: t('Some observations exist, too sparse for conclusions.', 'Ada sebagian pengamatan, terlalu jarang untuk disimpulkan.') },
  { id: 'unavailable', name: t('Data unavailable to this atlas', 'Data tidak tersedia di atlas ini'), text: t('Coverage data may exist but is not included here.', 'Data cakupan mungkin ada tetapi tidak disertakan di sini.') },
  { id: 'restricted', name: t('Restricted', 'Dibatasi'), text: t('Access or publication is limited by law, ownership or site protection.', 'Akses atau publikasi dibatasi hukum, kepemilikan, atau perlindungan situs.') },
  { id: 'lowres', name: t('Limited resolution', 'Resolusi terbatas'), text: t('Covered only coarsely, for example depth predicted from satellite gravity.', 'Hanya tercakup secara kasar, misalnya kedalaman yang diprediksi dari gravitasi satelit.') },
];
