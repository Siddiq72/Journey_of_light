import ArabicConnectColorGame, { ArabicConnectThumbnail } from '../games/ArabicConnectColorGame';
import GoodDeedsWheelGame, { GoodDeedsWheelThumbnail } from '../games/GoodDeedsWheelGame';
import IslamicJourneyMapGame, { JourneyMapThumbnail } from '../games/IslamicJourneyMapGame';
import IslamicPathBoardGame, { PathBoardThumbnail } from '../games/IslamicPathBoardGame';
import IslamicRiddlesGame, { IslamicRiddlesThumbnail } from '../games/IslamicRiddlesGame';
import MosqueColoringGame, { MosqueColoringThumbnail } from '../games/MosqueColoringGame';
import MosqueJigsawGame, { MosqueJigsawThumbnail } from '../games/MosqueJigsawGame';
import SpinWheelQuizGame, { SpinWheelThumbnail } from '../games/SpinWheelQuizGame';
import SpotDifferenceGame, { SpotDifferenceThumbnail } from '../games/SpotDifferenceGame';
import TamilMatchingGame, { MatchingGameThumbnail } from '../games/TamilMatchingGame';
import TamilQuizGame, { TamilQuizThumbnail } from '../games/TamilQuizGame';
import TamilTrumpCardsGame, { TrumpCardsThumbnail } from '../games/TamilTrumpCardsGame';
import TamilWordGames, { TamilWordGamesThumbnail } from '../games/TamilWordGames';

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
  {
    id: 'tamil-matching-game',
    title: 'பொருத்துக விளையாட்டு',
    subtitle: 'Islamic Line Matching',
    description:
      'இஸ்லாத்தின் ஐம்பெரும் கடமைகள் மற்றும் நபிமார்களின் அடையாளங்களைக் கோடுகள் இணைத்துப் பொருத்தி மகிழுங்கள்!',
    ageGroup: '4-6',
    category: 'Daily Habits',
    ageGroups: ['ages-4-6'],
    categories: ['daily-habits', 'prophets-seerah'],
    icon: 'conversion_path',
    thumbnailComponent: MatchingGameThumbnail,
    component: TamilMatchingGame,
  },
  {
    id: 'tamil-trump-cards',
    title: 'இஸ்லாமிய டிரம்ப் கார்டு',
    subtitle: 'Islamic Trump Cards',
    description:
      'திருக்குர்ஆன் சூராக்கள், நபிமார்கள் மற்றும் கலீஃபாக்கள் அட்டைகளின் பண்புகளை ஒப்பிட்டு வெல்லுங்கள்!',
    ageGroup: '7-9',
    category: 'Quran & Duas',
    ageGroups: ['ages-7-9'],
    categories: ['quran-duas', 'prophets-seerah'],
    icon: 'style',
    thumbnailComponent: TrumpCardsThumbnail,
    component: TamilTrumpCardsGame,
  },
  {
    id: 'tamil-journey-map',
    title: 'வாழ்க்கை வரலாற்றுப் பயண வரைபடம்',
    subtitle: 'Seerah & Prophets Journey Map',
    description:
      'நபிகளாரின் 7 முக்கிய வாழ்க்கைப் படிகள் மற்றும் 25 நபிமார்களின் வரலாற்றுப் பாதையில் பயணித்து நட்சத்திரங்களை வெல்லுங்கள்!',
    ageGroup: '7-9',
    category: 'Prophets & Seerah',
    ageGroups: ['ages-7-9'],
    categories: ['prophets-seerah'],
    icon: 'map',
    thumbnailComponent: JourneyMapThumbnail,
    component: IslamicJourneyMapGame,
  },
  {
    id: 'good-deeds-wheel',
    title: 'நன்மை சக்கரம்',
    subtitle: 'Good Deeds Wheel',
    description:
      '10 அழகிய நற்செயல்களைக் கொண்ட சக்கரத்தைச் சுழற்றி தினமும் ஒரு நற்செயல் செய்து நட்சத்திரம் பெறுங்கள்!',
    ageGroup: '4-6',
    category: 'Daily Habits',
    ageGroups: ['ages-4-6'],
    categories: ['daily-habits'],
    icon: 'volunteer_activism',
    thumbnailComponent: GoodDeedsWheelThumbnail,
    component: GoodDeedsWheelGame,
  },
  {
    id: 'islamic-path-board',
    title: 'இஸ்லாமிய பரமபதம்',
    subtitle: 'Path to Jannah Board Game',
    description:
      'பகடை இல்லாமல் நற்செயல் அட்டைகள் மற்றும் தமிழ் கேள்விகள் மூலம் 1 முதல் 100 வரை முன்னேறும் இஸ்லாமியப் பரமபதம்!',
    ageGroup: '7-9',
    category: 'Daily Habits',
    ageGroups: ['ages-7-9'],
    categories: ['daily-habits'],
    icon: 'route',
    thumbnailComponent: PathBoardThumbnail,
    component: IslamicPathBoardGame,
  },
  {
    id: 'arabic-connect-color',
    title: 'அரபி எழுத்துக்களை இணைத்து வண்ணம் தீட்டுவோம்',
    subtitle: 'Arabic Connect-the-Dots & Coloring',
    description:
      'ا முதல் ي வரையிலான 28 அரபி எழுத்துக்களை வரிசையாக இணைத்துப் பிறை மற்றும் நட்சத்திரத்திற்கு வண்ணம் தீட்டுங்கள்!',
    ageGroup: '4-6',
    category: 'Arabic',
    ageGroups: ['ages-4-6'],
    categories: ['quran-duas'],
    icon: 'draw',
    thumbnailComponent: ArabicConnectThumbnail,
    component: ArabicConnectColorGame,
  },
  {
    id: 'tamil-word-games',
    title: 'தமிழ் வார்த்தை விளையாட்டுகள்',
    subtitle: 'Word Search & Word Scramble',
    description:
      '8×8 தமிழ் வார்த்தை தேடல் மற்றும் கலைந்த எழுத்துக்களை வரிசைப்படுத்தும் இரு சுவாரசியமான தமிழ் சொல் விளையாட்டுகள்!',
    ageGroup: '7-9',
    category: 'Quran & Duas',
    ageGroups: ['ages-7-9'],
    categories: ['quran-duas', 'daily-habits'],
    icon: 'spellcheck',
    thumbnailComponent: TamilWordGamesThumbnail,
    component: TamilWordGames,
  },
  {
    id: 'islamic-riddles-puzzles',
    title: 'இஸ்லாமியப் புதிர் & விடுகதை விளையாட்டு',
    subtitle: 'Islamic Riddles, Picture Combos & Number Puzzles',
    description:
      'பட விடுகதைகள், பட இணைப்பு மற்றும் எண் புதிர்கள் அடங்கிய 60 மதிப்பெண் தமிழ் சிந்தனை விளையாட்டு!',
    ageGroup: '7-9',
    category: 'Prophets & Seerah',
    ageGroups: ['ages-7-9'],
    categories: ['prophets-seerah'],
    icon: 'psychology',
    thumbnailComponent: IslamicRiddlesThumbnail,
    component: IslamicRiddlesGame,
  },
  {
    id: 'mosque-jigsaw-puzzle',
    title: 'பள்ளிவாசல் புதிர்',
    subtitle: 'Mosque Jigsaw Puzzle',
    description:
      '3×3 பள்ளிவாசல் படத் துண்டுகளைச் சரியாகப் பொருத்தி முழுமையான அழகிய பள்ளிவாசலை உருவாக்குங்கள்!',
    ageGroup: '4-6',
    category: 'Daily Habits',
    ageGroups: ['ages-4-6'],
    categories: ['daily-habits'],
    icon: 'extension',
    thumbnailComponent: MosqueJigsawThumbnail,
    component: MosqueJigsawGame,
  },
  {
    id: 'mosque-coloring-book',
    title: 'பள்ளிவாசல் வண்ணம் தீட்டுவோம்',
    subtitle: 'Mosque Coloring Book',
    description:
      'பள்ளிவாசலின் குவிமாடம், மினாராக்கள், பிறை மற்றும் தோட்டத்திற்குப் பிடித்த வண்ணங்களைத் தீட்டிச் சேமியுங்கள்!',
    ageGroup: '4-6',
    category: 'Daily Habits',
    ageGroups: ['ages-4-6'],
    categories: ['daily-habits'],
    icon: 'palette',
    thumbnailComponent: MosqueColoringThumbnail,
    component: MosqueColoringGame,
  },
  {
    id: 'spot-the-difference',
    title: 'படத்தில் வித்தியாசம் கண்டுபிடி',
    subtitle: 'Spot the Difference (7 Clues)',
    description:
      'பள்ளிவாசலின் இரு படங்களுக்கும் இடையே மறைந்திருக்கும் 7 வித்தியாசங்களைக் கூர்ந்து பார்த்துக் கண்டுபிடியுங்கள்!',
    ageGroup: '4-6',
    category: 'Daily Habits',
    ageGroups: ['ages-4-6'],
    categories: ['daily-habits'],
    icon: 'search',
    thumbnailComponent: SpotDifferenceThumbnail,
    component: SpotDifferenceGame,
  },
];
