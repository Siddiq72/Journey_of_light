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
];
