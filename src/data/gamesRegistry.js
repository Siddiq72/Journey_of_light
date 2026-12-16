/**
 * Modular registry for educational mini-games.
 * Future games added here automatically populate HomeHub and /play/:gameId.
 *
 * Expected game entry shape:
 * {
 *   id: string,
 *   title: string,
 *   description: string,
 *   ageGroups: string[], // e.g. ['ages-4-6', 'ages-7-9']
 *   categories: string[], // e.g. ['quran-duas', 'daily-habits', 'prophets-seerah']
 *   thumbnail?: string,
 *   icon?: string,
 *   starReward?: number,
 * }
 */
export const gamesRegistry = [];
