import videoTownshipWalkthrough from '../SaveVid.Net_AQNwBiJzzk85eoY6sKPr12YADtVnQptb9z6SRrU0hjojan534CAxcifkrH_IPwohQwbOJFsBVjB0nF8uJ0Pf7K8YTVwA7oIzeTjk0VY.mp4';
import videoConstructionProgress from '../SaveVid.Net_AQNelHlnDwzSOUZMaqrnuuV3chwBV0QMnPx2YU75_3a2xBuLIuIJ-dbWPgcxN8cNNVRLkpl5RQPSd1hocX8wMRLj0OmYcO8s2MUckm0.mp4';
import videoChannelPartnerMeet from '../SaveVid.Net_AQPotOl-P8NdqHHjA74fHwsY5CsUadI4rgPD4Aa4SpNKuFo2zREnYXamp5viy_Lphu1xE1sKN6OH_C73s5TQZ0akcjNkzjpfBtOlPS8.mp4';
import videoGrandLaunchHighlights from '../SaveVid.Net_AQOqx_ZbwATCwcmjhdrNbGd9na_8qxOiajLxxYfh6yCOUHOQEYk_Rr5lQ09uLiR5fmC_sr0IJyAKntJ45Vt17NhxqKd27a8XEn2LPUU.mp4';

export const PROJECT_MEDIA = {
  heroOasis: '/assets/optimized/hero-oasis.webp',
  heroOasisMobile: '/assets/optimized/hero-oasis-mobile.webp',
  emblemGold: '/assets/optimized/official-logo.webp',
  officialLogo: '/assets/optimized/official-logo.webp',
  floorPlanPdf: '/assets/aistudio/MOHAK_CITY_VIRAR_E_BLOCK_FURNITURE_LAYOUT_cf423f1a.pdf',
  aerialSevenTowers: '/assets/optimized/aerial-seven-towers.webp',
  clubhouseEvening: '/assets/optimized/clubhouse-evening.webp',
  podiumTopDown: '/assets/optimized/podium-topdown.webp',
  courtyardGarden: '/assets/optimized/courtyard-garden.webp',
  clubhouseDay: '/assets/optimized/clubhouse-day.webp',
  videos: {
    townshipWalkthrough: videoTownshipWalkthrough,
    constructionProgress: videoConstructionProgress,
    channelPartnerMeet: videoChannelPartnerMeet,
    grandLaunchHighlights: videoGrandLaunchHighlights,
  },
  videoPosters: {
    townshipWalkthrough: '/assets/optimized/poster-township.webp',
    constructionProgress: '/assets/optimized/poster-construction.webp',
    channelPartnerMeet: '/assets/optimized/poster-partner-meet.webp',
    grandLaunchHighlights: '/assets/optimized/poster-launch-event.webp',
  },
} as const;
