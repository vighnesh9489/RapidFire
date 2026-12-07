/**
 * Rapid Fire - Gaming Trivia Question Bank
 *
 * Stored purely as data (array of objects) so questions can be
 * expanded, shuffled, or swapped without touching UI or timer logic.
 */

(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.RapidFireQuestions = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const QUESTIONS = [
    {
      id: "g1",
      category: "Sandbox",
      question: "In Minecraft, which block is required to build the frame of a Nether Portal?",
      options: ["Bedrock", "Obsidian", "Crying Netherite", "Deepslate"],
      correctIndex: 1,
      explanation: "A Nether Portal frame requires at least 10 blocks of Obsidian lit with flint and steel.",
    },
    {
      id: "g2",
      category: "Retro Classics",
      question: "What was Mario's original name in the 1981 arcade game Donkey Kong?",
      options: ["Plumber Pete", "Jumpman", "Luigi Sr.", "Red Cap"],
      correctIndex: 1,
      explanation: "Mario debuted as Jumpman in Donkey Kong before being renamed after Nintendo's warehouse landlord.",
    },
    {
      id: "g3",
      category: "Action Adventure",
      question: "Who is the main playable hero in The Legend of Zelda series?",
      options: ["Zelda", "Ganondorf", "Link", "Impa"],
      correctIndex: 2,
      explanation: "Link is the hero you control, while Zelda is the princess of Hyrule.",
    },
    {
      id: "g4",
      category: "Arcade",
      question: "How many ghosts chase Pac-Man in the original 1980 arcade game?",
      options: ["3", "4", "5", "6"],
      correctIndex: 1,
      explanation: "Four ghosts—Blinky, Pinky, Inky, and Clyde—patrol the maze.",
    },
    {
      id: "g5",
      category: "Consoles",
      question: "Which company released the original PlayStation console in 1994?",
      options: ["Sega", "Nintendo", "Sony", "Atari"],
      correctIndex: 2,
      explanation: "Sony launched the original PlayStation in Japan in December 1994.",
    },
    {
      id: "g6",
      category: "RPG",
      question: "Which Pokémon is number 0001 in the National Pokédex?",
      options: ["Pikachu", "Charmander", "Squirtle", "Bulbasaur"],
      correctIndex: 3,
      explanation: "Bulbasaur holds the #0001 spot at the very start of the Pokédex.",
    },
    {
      id: "g7",
      category: "Puzzle",
      question: "Who created the classic falling-blocks puzzle game Tetris?",
      options: ["Shigeru Miyamoto", "Alexey Pajitnov", "Hideo Kojima", "Toru Iwatani"],
      correctIndex: 1,
      explanation: "Software engineer Alexey Pajitnov designed Tetris in 1984.",
    },
    {
      id: "g8",
      category: "Sci-Fi",
      question: "In Portal, what is the name of the AI that oversees the Aperture Science test chambers?",
      options: ["SHODAN", "CORTANA", "GLaDOS", "HAL"],
      correctIndex: 2,
      explanation: "GLaDOS (Genetic Lifeform and Disk Operating System) runs the Enrichment Center.",
    },
    {
      id: "g9",
      category: "Open World RPG",
      question: "What does Geralt of Rivia name every horse he rides in The Witcher 3?",
      options: ["Shadowmere", "Epona", "Roach", "Torrent"],
      correctIndex: 2,
      explanation: "Geralt calls all of his horses Roach, regardless of the horse.",
    },
    {
      id: "g10",
      category: "Esports",
      question: "In League of Legends, how many players are on each team in a standard Summoner's Rift match?",
      options: ["4", "5", "6", "7"],
      correctIndex: 1,
      explanation: "Summoner's Rift is a 5v5 mode: Top, Jungle, Mid, Bot (ADC), and Support.",
    },
    {
      id: "g11",
      category: "Action RPG",
      question: "Which studio developed Dark Souls, Bloodborne, and Elden Ring?",
      options: ["Capcom", "FromSoftware", "Square Enix", "Bethesda"],
      correctIndex: 1,
      explanation: "FromSoftware created the Soulsborne series and co-created Elden Ring.",
    },
    {
      id: "g12",
      category: "FPS",
      question: "What is Master Chief's Spartan tag number in the Halo series?",
      options: ["042", "117", "255", "343"],
      correctIndex: 1,
      explanation: "Master Chief Petty Officer John-117 is the iconic Spartan-II super-soldier.",
    },
  ];

  return { QUESTIONS };
});
