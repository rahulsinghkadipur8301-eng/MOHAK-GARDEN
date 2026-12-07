import heroOasisImg from '../Illuminated Skyline Residential Oasis.png';
import emblemGoldImg from '../Mohak Garden City Luxury Emblem.png';
import aerialSevenTowersImg from '../Screenshot 2026-12-07 at 3.41.23\u202fAM.png';
import clubhouseEveningImg from '../Screenshot 2026-12-07 at 3.41.46\u202fAM.png';
import podiumTopDownImg from '../Screenshot 2026-12-07 at 3.42.04\u202fAM.png';
import courtyardGardenImg from '../Screenshot 2026-12-07 at 3.42.17\u202fAM.png';
import clubhouseDayImg from '../Screenshot 2026-12-07 at 3.42.34\u202fAM.png';

import videoTownshipWalkthrough from '../SaveVid.Net_AQNwBiJzzk85eoY6sKPr12YADtVnQptb9z6SRrU0hjojan534CAxcifkrH_IPwohQwbOJFsBVjB0nF8uJ0Pf7K8YTVwA7oIzeTjk0VY.mp4';
import videoConstructionProgress from '../SaveVid.Net_AQNelHlnDwzSOUZMaqrnuuV3chwBV0QMnPx2YU75_3a2xBuLIuIJ-dbWPgcxN8cNNVRLkpl5RQPSd1hocX8wMRLj0OmYcO8s2MUckm0.mp4';
import videoChannelPartnerMeet from '../SaveVid.Net_AQPotOl-P8NdqHHjA74fHwsY5CsUadI4rgPD4Aa4SpNKuFo2zREnYXamp5viy_Lphu1xE1sKN6OH_C73s5TQZ0akcjNkzjpfBtOlPS8.mp4';
import videoGrandLaunchHighlights from '../SaveVid.Net_AQOqx_ZbwATCwcmjhdrNbGd9na_8qxOiajLxxYfh6yCOUHOQEYk_Rr5lQ09uLiR5fmC_sr0IJyAKntJ45Vt17NhxqKd27a8XEn2LPUU.mp4';

export const PROJECT_MEDIA = {
  heroOasis: heroOasisImg,
  emblemGold: emblemGoldImg,
  officialLogo: '/assets/aistudio/Screenshot_2026-12-07_at_3.44.22_AM_56d42100.png',
  floorPlanPdf: '/assets/aistudio/MOHAK_CITY_VIRAR_E_BLOCK_FURNITURE_LAYOUT_cf423f1a.pdf',
  aerialSevenTowers: aerialSevenTowersImg,
  clubhouseEvening: clubhouseEveningImg,
  podiumTopDown: podiumTopDownImg,
  courtyardGarden: courtyardGardenImg,
  clubhouseDay: clubhouseDayImg,
  videos: {
    townshipWalkthrough: videoTownshipWalkthrough,
    constructionProgress: videoConstructionProgress,
    channelPartnerMeet: videoChannelPartnerMeet,
    grandLaunchHighlights: videoGrandLaunchHighlights,
  },
  videoPosters: {
    townshipWalkthrough: '/assets/posters/reel-township.jpg',
    constructionProgress: '/assets/posters/reel-construction.jpg',
    channelPartnerMeet: '/assets/posters/reel-partner-meet.jpg',
    grandLaunchHighlights: '/assets/posters/reel-launch-event.jpg',
  },
} as const;
