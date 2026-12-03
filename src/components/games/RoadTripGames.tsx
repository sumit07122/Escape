'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';
import {
  Sparkles,
  Trophy,
  Flame,
  RotateCcw,
  CheckCircle2,
  Share2,
  Music2,
  HelpCircle,
  Dice5,
  Heart,
  Compass,
  ArrowRight,
  Volume2,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

// ==========================================
// 1. MOUNTAIN BINGO TILES (4x4 = 16 TILES)
// ==========================================
interface BingoTile {
  id: number;
  text: string;
  icon: string;
}

const BINGO_TILES: BingoTile[] = [
  { id: 0, text: 'First snow-capped peak in sight', icon: '🏔️' },
  { id: 1, text: 'Highway dhaba hot chai & pakore', icon: '☕' },
  { id: 2, text: 'Driver turns up 90s Bollywood banger', icon: '🎶' },
  { id: 3, text: 'Someone starts Antakshari in row 3', icon: '🎤' },
  { id: 4, text: 'Turquoise Parvati River spotted', icon: '🌊' },
  { id: 5, text: 'Hot Maggi at roadside mountain view', icon: '🍜' },
  { id: 6, text: 'Ears pop climbing the ghats', icon: '👂' },
  { id: 7, text: 'Phone network drops to Emergency', icon: '📶' },
  { id: 8, text: 'Someone sleeping with sunglasses on', icon: '🕶️' },
  { id: 9, text: 'Misty mountain selfie out the window', icon: '📸' },
  { id: 10, text: 'Someone passes snacks to next row', icon: '🥨' },
  { id: 11, text: "Truck with 'Horn OK Please' ahead", icon: '🚚' },
  { id: 12, text: 'Cold mountain breeze through bus vent', icon: '❄️' },
  { id: 13, text: 'Kasol pine cedar aroma in the air', icon: '🌲' },
  { id: 14, text: 'Atal Tunnel milestone countdown', icon: '🛣️' },
  { id: 15, text: 'Kasol wooden suspension bridge seen', icon: '🌉' },
];

// ==========================================
// 2. HIMACHAL TRIVIA QUESTIONS
// ==========================================
interface TriviaQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  funFact: string;
}

const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    id: 1,
    question: 'Which sacred river flows right alongside the camps and cafes in Kasol?',
    options: ['Beas River', 'Parvati River', 'Sutlej River', 'Ravi River'],
    correctAnswer: 1,
    funFact:
      'The Parvati River originates from the ManTalai Glacier and flows through the entire Parvati Valley before meeting the Beas at Bhuntar.',
  },
  {
    id: 2,
    question:
      'What is the world-famous spiritual site near Kasol renowned for natural boiling sulfur springs?',
    options: [
      'Manikaran Sahib Gurudwara',
      'Hadimba Temple',
      'Vashisht Hot Baths',
      'Bijli Mahadev',
    ],
    correctAnswer: 0,
    funFact:
      'The sulfur water at Manikaran Sahib is so naturally hot that langar rice, dal, and kheer are cooked directly in the natural spring pools!',
  },
  {
    id: 3,
    question:
      "Atal Tunnel, which connects Manali to Lahaul Valley, is the world's longest highway tunnel above 10,000 feet. How long is it?",
    options: ['5.2 km', '9.02 km', '12.4 km', '7.1 km'],
    correctAnswer: 1,
    funFact:
      'At 9.02 km (5.6 miles), Atal Tunnel bypasses the dangerous Rohtang Pass, cutting travel time by nearly 4 hours through solid Pir Panjal rock.',
  },
  {
    id: 4,
    question:
      'Which ancient 16th-century wooden pagoda temple in Manali is built around a natural cave surrounded by giant cedar trees?',
    options: [
      'Manu Temple',
      'Hadimba Temple (Dhungari)',
      'Gauri Shankar Temple',
      'Vashisht Temple',
    ],
    correctAnswer: 1,
    funFact:
      'Hadimba Temple was built in 1553 CE by Raja Bahadur Singh. It features intricate carved wooden reliefs of animals, deities, and cosmic dancers.',
  },
  {
    id: 5,
    question:
      'What is the traditional Himachali steamed bread stuffed with poppy seeds, walnuts, and served with pure hot desi ghee?',
    options: ['Siddu', 'Madra', 'Tudkiya Bhath', 'Dhaam'],
    correctAnswer: 0,
    funFact:
      'Siddu is the soul food of Himachal! Yeast-fermented wheat dough stuffed with spices, nuts, or daal, steamed to perfection in mountain winters.',
  },
  {
    id: 6,
    question:
      'Solang Valley in Manali is famous for winter sports. Which of these activities is Solang most celebrated for?',
    options: [
      'Scuba Diving',
      'Snow Skiing & Tube Sledging',
      'Desert Safari',
      'Cave Spelunking',
    ],
    correctAnswer: 1,
    funFact:
      'Solang Valley transforms into a giant natural ski bowl during December to February, hosting thousands of students and winter adventure athletes.',
  },
  {
    id: 7,
    question:
      'Kasol is fondly nicknamed by backpackers and international travellers as the...',
    options: [
      'Little Amsterdam of India',
      'Little Greece of the East',
      'Mini Israel of India',
      'Switzerland of North India',
    ],
    correctAnswer: 2,
    funFact:
      "Because of its scenic tranquillity and vibrant international culture, Hebrew signboards and authentic shakshuka / hummus cafes dot Kasol's streets.",
  },
  {
    id: 8,
    question:
      'Which stunning waterfall near Vashisht village in Manali involves a scenic 45-minute pine-forest trek?',
    options: [
      'Jogini Waterfall',
      'Jana Waterfall',
      'Rahala Waterfall',
      'Bhagsunag Waterfall',
    ],
    correctAnswer: 0,
    funFact:
      'Jogini Falls cascades from 150 feet through cedar pine woods. Local legend holds the waters sacred to the village Yoginis (mountain spirits).',
  },
];

// ==========================================
// 3. ANTAKSHARI & BUS ICEBREAKER DATA
// ==========================================
interface AntakshariChallenge {
  letter: string;
  hindiLetter: string;
  rule: string;
  sampleHits: string;
}

const ANTAKSHARI_CHALLENGES: AntakshariChallenge[] = [
  {
    letter: 'M',
    hindiLetter: 'म',
    rule: '90s Bollywood Duet Challenge! Row Left vs Row Right.',
    sampleHits: 'Mehndi Laga Ke Rakhna, Mere Rang Mein Rangne Wali, Maahi Ve',
  },
  {
    letter: 'D',
    hindiLetter: 'द / ड',
    rule: 'Mashup Round! Sing 2 songs continuously within 30 seconds without stopping.',
    sampleHits: 'Dil Diyan Gallan, Deewana Hua Badal, Dil Se Re',
  },
  {
    letter: 'K',
    hindiLetter: 'क',
    rule: 'Mountain / Travel Vibe Only! Songs about journeys, rain, or hills.',
    sampleHits: 'Khaabon Ke Parindey, Kya Mujhe Pyaar Hai, Kabira',
  },
  {
    letter: 'S',
    hindiLetter: 'स',
    rule: 'Crowd Chorus Round! The entire bus must join in on the chorus.',
    sampleHits: 'Sooraj Dooba Hain, Senorita, Suraj Hua Maddham',
  },
  {
    letter: 'R',
    hindiLetter: 'र',
    rule: 'Retro Golden Hits (Kishore, Rafi, Lata, or RD Burman bangers).',
    sampleHits: 'Roop Tera Mastana, Rimjhim Gire Sawan, Raat Kali Ek Khwab Mein',
  },
  {
    letter: 'P',
    hindiLetter: 'प',
    rule: 'High-Energy Party / Punjabi Anthem! Get the coach vibrating.',
    sampleHits: 'Proper Patola, Phir Se Ud Chala, Pehla Nasha',
  },
  {
    letter: 'T',
    hindiLetter: 'त / ट',
    rule: 'College Nostalgia Anthem! The song that reminds you of campus.',
    sampleHits: 'Tum Se Hi, Tera Yaar Hoon Main, Tu Aake Dekhle',
  },
  {
    letter: 'B',
    hindiLetter: 'ब',
    rule: 'Rapid Fire! If a team hesitates for 5 seconds, they pass the AUX.',
    sampleHits: 'Badtameez Dil, Balam Pichkari, Baar Baar Dekho',
  },
  {
    letter: 'A',
    hindiLetter: 'अ / आ',
    rule: 'Romantic Acoustic Track! Soft voiceover round as the bus cruises.',
    sampleHits: 'Apna Bana Le, Aankhon Mein Teri, Agar Tum Saath Ho',
  },
  {
    letter: 'Y',
    hindiLetter: 'य',
    rule: 'Friendship & Road Trip Anthem! Dedicated to your bus row partner.',
    sampleHits: 'Yaaron Dosti Badi Hi Haseen Hai, Yeh Jawaani Hai Deewani, Yun Hi Chala Chal',
  },
];

const ICEBREAKER_PROMPTS = [
  '🎧 AUX Cord Pass: Play the one song that defined your first semester of college!',
  "🤫 Truth: What is your craziest college bunk / proxy story your parents don't know about?",
  '🚌 Dare: Do your most dramatic impression of the tourist bus driver honking at mountain hairpin turns!',
  '🔥 Hot Seat: The passenger sitting in the row directly across has 30 seconds to ask you ANY question!',
  '😴 Most Likely To: Point to who on this bus is most likely to sleep through the Kasol sunrise!',
  '🥨 Snack Tax: Pass your favorite snack or chips packet to someone sitting two rows ahead!',
  '🏔️ Would You Rather: Take an icy dip in freezing Parvati River or spend 24 hours without phone internet in Solang?',
  '👑 Squad Confession: Who in your group is the designated mom/dad of the trip who packed all the medicine?',
  '✨ Mountain Wish: What is the #1 thing you want to do the moment we reach Kasol riverside camps?',
  '💃 Antakshari Penalty: Sing the high-pitch chorus of any Bollywood song right now or give your seat window for 30 mins!',
];

export default function RoadTripGames() {
  const [activeTab, setActiveTab] = useState<'bingo' | 'trivia' | 'wheel'>('bingo');

  // ==========================================
  // BINGO STATE
  // ==========================================
  const [checkedTiles, setCheckedTiles] = useState<number[]>([]);
  const [bingoCelebration, setBingoCelebration] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('himalayan_bus_bingo');
        if (saved) setCheckedTiles(JSON.parse(saved));
      } catch {}
    }
  }, []);

  const handleToggleTile = (id: number) => {
    setCheckedTiles((prev) => {
      let next: number[];
      if (prev.includes(id)) {
        next = prev.filter((item) => item !== id);
      } else {
        next = [...prev, id];
        // Trigger small celebration if reaching multiple lines
        // Trigger celebration if reaching multiple lines
        if (next.length === 4 || next.length === 8 || next.length === 12 || next.length === 16) {
          setBingoCelebration(true);
          try {
            confetti({ particleCount: next.length === 16 ? 150 : 75, spread: 70, origin: { y: 0.65 } });
          } catch {}
          toast.success(
            next.length === 16
              ? 'FULL HOUSE! You completed every Mountain Bingo milestone!'
              : `Bingo Milestone! ${next.length}/16 spotted on the road!`
          );
          setTimeout(() => setBingoCelebration(false), 3500);
        }
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('himalayan_bus_bingo', JSON.stringify(next));
      }
      return next;
    });
  };

  const handleResetBingo = () => {
    setCheckedTiles([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('himalayan_bus_bingo');
    }
  };

  // ==========================================
  // TRIVIA STATE
  // ==========================================
  const [currentTriviaIdx, setCurrentTriviaIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [triviaScore, setTriviaScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const handleSelectOption = (idx: number) => {
    if (selectedAnswer !== null) return; // Already answered
    setSelectedAnswer(idx);
    setShowResult(true);

    const isCorrect = idx === TRIVIA_QUESTIONS[currentTriviaIdx].correctAnswer;
    if (isCorrect) {
      setTriviaScore((s) => s + 1);
      setStreak((st) => st + 1);
      toast.success('Spot on! +1 Mountain Lore Point');
    } else {
      setStreak(0);
      toast.info('Not quite! Check the mountain fun fact below.');
    }
  };

  const handleNextTrivia = () => {
    setShowResult(false);
    setSelectedAnswer(null);
    if (currentTriviaIdx + 1 < TRIVIA_QUESTIONS.length) {
      setCurrentTriviaIdx((prev) => prev + 1);
    } else {
      setQuizFinished(true);
      try {
        confetti({ particleCount: 110, spread: 80, origin: { y: 0.6 } });
      } catch {}
    }
  };

  const handleRestartTrivia = () => {
    setCurrentTriviaIdx(0);
    setSelectedAnswer(null);
    setTriviaScore(0);
    setStreak(0);
    setShowResult(false);
    setQuizFinished(false);
  };

  // ==========================================
  // WHEEL & ICEBREAKER STATE
  // ==========================================
  const [wheelMode, setWheelMode] = useState<'antakshari' | 'icebreaker'>('antakshari');
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<AntakshariChallenge | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);

  const handleSpinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);

    setTimeout(() => {
      if (wheelMode === 'antakshari') {
        const rand =
          ANTAKSHARI_CHALLENGES[
            Math.floor(Math.random() * ANTAKSHARI_CHALLENGES.length)
          ];
        setSelectedChallenge(rand);
      } else {
        const rand =
          ICEBREAKER_PROMPTS[Math.floor(Math.random() * ICEBREAKER_PROMPTS.length)];
        setSelectedPrompt(rand);
      }
      setIsSpinning(false);
    }, 700);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#163C32]/10 border border-[#163C32]/20 text-xs font-bold text-[#163C32] uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5 text-[#D87945]" />
          <span>Road Trip Companion • Kasol & Manali Highway</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#171918]">
          Bus Cabin Games & Activities
        </h1>
        <p className="text-xs sm:text-sm text-[#646864] max-w-lg mx-auto">
          Play along the 14-hour highway journey with your row neighbours! Spot mountain milestones, battle in Antakshari, and test your Himachal lore.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center justify-center gap-2 p-1.5 bg-[#F7F5EF] rounded-2xl border border-[#D8D2C4] max-w-md mx-auto">
        <button
          type="button"
          onClick={() => setActiveTab('bingo')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'bingo'
              ? 'bg-[#163C32] text-white shadow-xs'
              : 'text-[#646864] hover:text-[#171918]'
          }`}
        >
          <span>🏔️ Bus Bingo</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
            {checkedTiles.length}/16
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('trivia')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'trivia'
              ? 'bg-[#163C32] text-white shadow-xs'
              : 'text-[#646864] hover:text-[#171918]'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Quiz Lore</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('wheel')}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'wheel'
              ? 'bg-[#163C32] text-white shadow-xs'
              : 'text-[#646864] hover:text-[#171918]'
          }`}
        >
          <Dice5 className="w-3.5 h-3.5" />
          <span>Antakshari</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: MOUNTAIN BUS BINGO                                */}
      {/* ======================================================== */}
      <AnimatePresence mode="wait">
        {activeTab === 'bingo' && (
          <motion.div
            key="bingo"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="bg-white rounded-3xl p-5 sm:p-7 border border-[#D8D2C4] shadow-xs space-y-6"
          >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#D8D2C4] pb-4">
            <div>
              <span className="text-[10px] font-bold text-[#D87945] uppercase tracking-wider block">
                ROAD TRIP BINGO (4x4 CARD)
              </span>
              <h2 className="text-xl font-black text-[#171918]">
                Spot & Tap Mountain Milestones
              </h2>
              <p className="text-xs text-[#646864]">
                Tap tiles as you spot them outside the window or inside the coach. Saves automatically!
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetBingo}
                className="px-3 py-1.5 rounded-xl border border-[#D8D2C4] hover:bg-stone-50 text-[11px] font-bold text-[#646864] flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `I'm playing Mountain Bus Bingo on the Himalayan Escape Kasol & Manali road trip! 🏔️ I've checked ${checkedTiles.length}/16 milestones so far! Can you beat me? https://himalaya-escape.vercel.app/games`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1"
              >
                <Share2 className="w-3 h-3" />
                <span>Share WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Celebration Toast */}
          {bingoCelebration && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-emerald-500/20 border-2 border-[#D87945] text-center animate-bounce">
              <span className="text-base font-black text-[#163C32] block">
                🎉 BINGO COMBO UNLOCKED!
              </span>
              <span className="text-xs font-semibold text-[#171918]">
                You've locked {checkedTiles.length}/16 spots. Tell row 3 to step up their game!
              </span>
            </div>
          )}

          {/* Bingo Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {BINGO_TILES.map((tile) => {
              const isChecked = checkedTiles.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleToggleTile(tile.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between min-h-[100px] cursor-pointer group ${
                    isChecked
                      ? 'bg-[#163C32] border-[#163C32] text-white shadow-sm scale-[0.99]'
                      : 'bg-[#F7F5EF]/70 hover:bg-[#F7F5EF] border-[#D8D2C4] text-[#171918]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{tile.icon}</span>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                        isChecked
                          ? 'bg-[#d87945] text-white'
                          : 'border border-[#D8D2C4] group-hover:border-[#163C32]'
                      }`}
                    >
                      {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </span>
                  </div>
                  <p
                    className={`text-xs font-bold leading-tight mt-2 ${
                      isChecked ? 'text-white' : 'text-[#171918]'
                    }`}
                  >
                    {tile.text}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Progress Footnote */}
          <div className="p-4 rounded-2xl bg-[#F7F5EF] border border-[#D8D2C4] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#D87945]" />
              <span className="font-bold text-[#171918]">
                Milestone Progress: {checkedTiles.length} of 16 Spotted ({Math.round(
                  (checkedTiles.length / 16) * 100
                )}%)
              </span>
            </div>
            <span className="text-[11px] text-[#646864]">
              First row to blackout gets Aux cord control for 1 hour!
            </span>
          </div>
        </motion.div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: HIMACHAL TRIVIA QUIZ                             */}
      {/* ======================================================== */}
      {activeTab === 'trivia' && (
        <motion.div
          key="trivia"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="bg-white rounded-3xl p-5 sm:p-7 border border-[#D8D2C4] shadow-xs space-y-6"
        >
          {!quizFinished ? (
            <div className="space-y-5">
              {/* Question Header & Streak */}
              <div className="flex items-center justify-between border-b border-[#D8D2C4] pb-3 text-xs">
                <span className="font-bold text-[#D87945] uppercase tracking-wider">
                  Question {currentTriviaIdx + 1} of {TRIVIA_QUESTIONS.length}
                </span>
                <div className="flex items-center gap-2">
                  {streak > 1 && (
                    <span className="px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 font-extrabold flex items-center gap-1 animate-pulse">
                      <Flame className="w-3.5 h-3.5 fill-orange-500" />
                      <span>{streak} Streak!</span>
                    </span>
                  )}
                  <span className="font-black text-[#163C32]">
                    Score: {triviaScore}
                  </span>
                </div>
              </div>

              {/* Question */}
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-black text-[#171918] leading-tight">
                  {TRIVIA_QUESTIONS[currentTriviaIdx].question}
                </h2>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {TRIVIA_QUESTIONS[currentTriviaIdx].options.map((option, idx) => {
                  const isSelected = selectedAnswer === idx;
                  const isCorrect =
                    idx === TRIVIA_QUESTIONS[currentTriviaIdx].correctAnswer;
                  const showFeedback = selectedAnswer !== null;

                  let btnStyle =
                    'bg-[#F7F5EF] border-[#D8D2C4] text-[#171918] hover:border-[#163C32]';
                  if (showFeedback) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-600 border-emerald-600 text-white font-bold';
                    } else if (isSelected && !isCorrect) {
                      btnStyle = 'bg-red-500 border-red-500 text-white font-bold';
                    } else {
                      btnStyle = 'bg-stone-100 border-stone-200 text-stone-400 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={showFeedback}
                      onClick={() => handleSelectOption(idx)}
                      className={`p-4 rounded-2xl border text-left text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                    >
                      <span>{option}</span>
                      {showFeedback && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Fun Fact Reveal */}
              {showResult && (
                <div className="p-4 rounded-2xl bg-[#163C32]/10 border border-[#163C32]/20 space-y-2 text-xs animate-in fade-in">
                  <div className="flex items-center gap-1.5 font-bold text-[#163C32]">
                    <Sparkles className="w-3.5 h-3.5 text-[#D87945]" />
                    <span>Did You Know?</span>
                  </div>
                  <p className="text-[#171918] font-medium leading-relaxed">
                    {TRIVIA_QUESTIONS[currentTriviaIdx].funFact}
                  </p>
                  <div className="pt-2 text-right">
                    <button
                      type="button"
                      onClick={handleNextTrivia}
                      className="px-5 py-2 rounded-xl bg-[#163C32] hover:bg-[#0E2620] text-white font-bold text-xs shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>
                        {currentTriviaIdx + 1 === TRIVIA_QUESTIONS.length
                          ? 'See Final Score'
                          : 'Next Question'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Quiz Completed View */
            <div className="text-center py-6 space-y-4 animate-in zoom-in-95">
              <div className="w-16 h-16 rounded-3xl bg-amber-100 text-[#D87945] flex items-center justify-center mx-auto shadow-sm">
                <Trophy className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-[#D87945] uppercase tracking-wider">
                  QUIZ MASTER COMPLETED
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-[#171918]">
                  You Scored {triviaScore} / {TRIVIA_QUESTIONS.length}!
                </h3>
                <p className="text-xs text-[#646864] max-w-sm mx-auto">
                  {triviaScore >= 6
                    ? 'Certified Mountain Pro! You know the valleys, rivers, and temples of Himachal like the back of your hand.'
                    : 'Good hustle! You are ready to experience Kasol & Manali in real life!'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleRestartTrivia}
                  className="px-4 py-2 rounded-xl border border-[#D8D2C4] hover:bg-stone-50 text-xs font-bold text-[#171918]"
                >
                  Play Again
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `I scored ${triviaScore}/${TRIVIA_QUESTIONS.length} on the Himachal Expedition Road Trip Trivia! 🏔️ Think you know Kasol & Manali better? Test yourself here: https://himalaya-escape.vercel.app/games`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Challenge Friends on WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: ANTAKSHARI & CABIN ICEBREAKER WHEEL              */}
      {/* ======================================================== */}
      {activeTab === 'wheel' && (
        <motion.div
          key="wheel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="bg-white rounded-3xl p-5 sm:p-7 border border-[#D8D2C4] shadow-xs space-y-6"
        >
          {/* Submode Switcher */}
          <div className="flex items-center justify-center gap-2 border-b border-[#D8D2C4] pb-4">
            <button
              type="button"
              onClick={() => {
                setWheelMode('antakshari');
                setSelectedChallenge(null);
                setSelectedPrompt(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                wheelMode === 'antakshari'
                  ? 'bg-[#163C32] text-white shadow-xs'
                  : 'bg-[#F7F5EF] text-[#646864] hover:text-[#171918]'
              }`}
            >
              🎤 Antakshari Rule Wheel
            </button>
            <button
              type="button"
              onClick={() => {
                setWheelMode('icebreaker');
                setSelectedChallenge(null);
                setSelectedPrompt(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                wheelMode === 'icebreaker'
                  ? 'bg-[#163C32] text-white shadow-xs'
                  : 'bg-[#F7F5EF] text-[#646864] hover:text-[#171918]'
              }`}
            >
              🔥 Bus Truth / Dare & Icebreakers
            </button>
          </div>

          <div className="text-center space-y-4 max-w-md mx-auto">
            {wheelMode === 'antakshari' ? (
              <>
                <p className="text-xs text-[#646864]">
                  Left Row vs Right Row! Spin to pick the next letter and specific Bollywood theme rule.
                </p>

                <div className="p-6 rounded-3xl bg-[#F7F5EF] border border-[#D8D2C4] space-y-4">
                  {selectedChallenge ? (
                    <div className="space-y-3 animate-in zoom-in-95">
                      <div className="w-16 h-16 rounded-2xl bg-[#163C32] text-white flex items-center justify-center mx-auto text-3xl font-black shadow-md">
                        {selectedChallenge.letter}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-[#D87945] uppercase tracking-wider block">
                          Hindi Letter: {selectedChallenge.hindiLetter}
                        </span>
                        <h3 className="text-base font-bold text-[#171918] mt-1">
                          {selectedChallenge.rule}
                        </h3>
                        <p className="text-[11px] text-[#646864] mt-2 italic">
                          Idea hints: {selectedChallenge.sampleHits}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-6 space-y-2">
                      <div className="w-14 h-14 rounded-full bg-white border border-[#D8D2C4] flex items-center justify-center mx-auto text-2xl shadow-2xs">
                        🎵
                      </div>
                      <p className="text-xs text-[#646864] font-medium">
                        Click the button below to generate the next Antakshari challenge!
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isSpinning}
                    onClick={handleSpinWheel}
                    className="w-full py-3 rounded-xl bg-[#D87945] hover:bg-[#C26735] text-white font-black text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Dice5 className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                    <span>{isSpinning ? 'Spinning Letters...' : 'SPIN FOR NEXT LETTER'}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs text-[#646864]">
                  Break the ice with fellow travellers in the tourist coach! Spin for crazy college road trip prompts.
                </p>

                <div className="p-6 rounded-3xl bg-[#F7F5EF] border border-[#D8D2C4] space-y-4">
                  {selectedPrompt ? (
                    <div className="space-y-2 animate-in zoom-in-95 py-2">
                      <span className="text-[10px] font-bold text-[#D87945] uppercase tracking-wider block">
                        BUS CABIN PROMPT
                      </span>
                      <p className="text-sm font-bold text-[#171918] leading-snug">
                        {selectedPrompt}
                      </p>
                    </div>
                  ) : (
                    <div className="py-6 space-y-2">
                      <div className="w-14 h-14 rounded-full bg-white border border-[#D8D2C4] flex items-center justify-center mx-auto text-2xl shadow-2xs">
                        💬
                      </div>
                      <p className="text-xs text-[#646864] font-medium">
                        Click below to draw a hilarious icebreaker or truth/dare for the bus row!
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isSpinning}
                    onClick={handleSpinWheel}
                    className="w-full py-3 rounded-xl bg-[#163C32] hover:bg-[#0E2620] text-white font-black text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Dice5 className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                    <span>{isSpinning ? 'Drawing Prompt...' : 'DRAW NEXT BUS ICEBREAKER'}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Booking Quick Link CTA */}
      <div className="p-5 rounded-3xl bg-[#163C32] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-[#D87945] uppercase tracking-widest block">
            OFFICIAL STUDENT EXPEDITION
          </span>
          <h3 className="text-lg font-bold">
            Ready to experience Kasol & Manali in person?
          </h3>
          <p className="text-xs text-white/70">
            Guaranteed seats, Kasol riverside camps & Manali hotel stay, DJ bonfire & Solang adventure starting at ₹1,000 deposit.
          </p>
        </div>
        <Link
          href="/book"
          className="px-5 py-2.5 rounded-full bg-[#D87945] hover:bg-[#C26735] text-white font-bold text-xs shadow-md transition-all inline-flex items-center justify-center gap-2 shrink-0"
        >
          <span>Reserve Your Seat</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
