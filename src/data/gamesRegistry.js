import SpinWheelQuizGame, { SpinWheelThumbnail } from '../games/SpinWheelQuizGame';
import TamilQuizGame, { TamilQuizThumbnail } from '../games/TamilQuizGame';

/**
 * Modular registry for educational mini-games.
 * Registered games automatically populate HomeHub and /play/:gameId.
 */
export const gamesRegistry = [
  {
    id: 'tamil-islamic-quiz',
    title: 'புதிர் வினாடி வினா',
    subtitle: 'Islamic Knowledge Quiz',
    description:
      'நபிமார்கள், திருக்குர்ஆன், கடமைகள், துஆக்கள் மற்றும் நற்பண்புகளை அறியும் 32 தமிழ் வினாடி வினா கேள்விகள்.',
    ageGroup: '10+',
    category: 'Quran & Duas',
    ageGroups: ['ages-10-plus'],
    categories: ['quran-duas'],
    icon: 'quiz',
    thumbnailComponent: TamilQuizThumbnail,
    component: TamilQuizGame,
  },
  {
    id: 'tamil-spin-wheel-quiz',
    title: 'இஸ்லாமிய அறிவுப் புதிர் சுழல் சக்கரம்',
    subtitle: 'Islamic Knowledge Spin Wheel',
    description:
      '8 வண்ணப் பிரிவுகளைக் கொண்ட சுழல் சக்கரத்தைச் சுழற்றி கேள்விகளுக்குப் பதிலளித்து இரட்டை போனஸ் நட்சத்திரங்களைப் பெறுங்கள்!',
    ageGroup: '10+',
    category: 'Quran & Duas',
    ageGroups: ['ages-10-plus'],
    categories: ['quran-duas'],
    icon: 'casino',
    thumbnailComponent: SpinWheelThumbnail,
    component: SpinWheelQuizGame,
  },
];
