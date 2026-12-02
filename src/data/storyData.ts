export interface GlossEntry {
  word: string;
  title: string;
  meaning: string;
}

export const GLOSSARY: Record<string, GlossEntry> = {
  'сусекам': {
    word: 'сусекам',
    title: 'Сусек',
    meaning: 'Отгороженное место в амбаре для хранения муки и зерна.',
  },
  'сусеку': {
    word: 'сусеку',
    title: 'Сусек',
    meaning: 'Отгороженное место в амбаре для хранения муки и зерна.',
  },
  'коробу': {
    word: 'коробу',
    title: 'Короб',
    meaning: 'Большой лубяной или берестяной ларь для домашних припасов.',
  },
  'сени': {
    word: 'сени',
    title: 'Сени',
    meaning: 'Прохладная прихожая в избе между крыльцом и жилой комнатой.',
  },
  'сеней': {
    word: 'сеней',
    title: 'Сени',
    meaning: 'Прохладная прихожая в избе между крыльцом и жилой комнатой.',
  },
  'косой': {
    word: 'косой',
    title: 'Косой',
    meaning: 'Старинное народное прозвище зайца.',
  },
  'мешон': {
    word: 'мешон',
    title: 'Мешон',
    meaning: 'Замешан на густой сметане.',
  },
  'пряжён': {
    word: 'пряжён',
    title: 'Пряжён',
    meaning: 'Изжарен в большом количестве горячего масла.',
  },
  'стужён': {
    word: 'стужён',
    title: 'Стужён',
    meaning: 'Остужен на прохладном воздухе у открытого окна.',
  },
};

export const SPEAKER_LABELS: Record<string, string> = {
  narrator: 'Рассказчица',
  grandpa: 'Старик',
  hare: 'Заяц',
  kolobok: 'Колобок',
  fox: 'Лиса',
  proverb: 'Народная мудрость',
};

export interface SentenceItem {
  cueId: string;
  text: string;
  speaker: string;
}

export interface StoryBlock {
  kind: 'card' | 'quiet-card' | 'bubble' | 'bubble-reply' | 'bubble-fox' | 'song';
  speakerName?: string;
  sentences?: SentenceItem[];
  songId?: string;
  songLines?: SentenceItem[];
  glossWords?: string[];
}

export type SceneKey =
  | 'cover'
  | 'stove'
  | 'escape'
  | 'hare'
  | 'wolf'
  | 'bear'
  | 'fox'
  | 'catch'
  | 'discuss';

export interface StoryPage {
  id: number;
  tabLabel: string;
  tabColor: string;
  tabInk: string;
  type: 'cover' | 'story' | 'hare' | 'wolf-bear' | 'fox' | 'catch' | 'discuss';
  title?: string;
  subtitle?: string;
  heading?: string;
  scene?: SceneKey;
  caption?: string;
  coverCues?: SentenceItem[];
  blocks?: StoryBlock[];
  introSentences?: SentenceItem[];
  wolf?: {
    scene: SceneKey;
    caption: string;
    songId: string;
    songLines: SentenceItem[];
  };
  bear?: {
    scene: SceneKey;
    caption: string;
    songId: string;
    songLines: SentenceItem[];
  };
  questions?: SentenceItem[];
  proverb?: SentenceItem;
}

const SONG_BASE = [
  'Я по коробу сметён,',
  'По сусеку наскребён,',
  'На сметане мешон,',
  'Да в масле пряжён,',
  'На окошке стужён.',
  'Я от дедушки ушёл,',
  'Я от бабушки ушёл,',
];

function makeSongLines(songId: string, lastLine: string): SentenceItem[] {
  return [...SONG_BASE, lastLine].map((text, idx) => ({
    cueId: `${songId}-${idx}`,
    text,
    speaker: 'kolobok',
  }));
}

export const STORY_PAGES: StoryPage[] = [
  {
    id: 1,
    tabLabel: 'Обложка',
    tabColor: '#E8A33D',
    tabInk: '#2A211B',
    type: 'cover',
    title: 'Колобок',
    subtitle: 'Русская народная сказка',
    scene: 'cover',
    caption: 'Румяный колобок остывает на резном окошке',
    coverCues: [
      { cueId: 'p1-0', text: 'Колобок.', speaker: 'narrator' },
      { cueId: 'p1-1', text: 'Русская народная сказка.', speaker: 'narrator' },
    ],
  },
  {
    id: 2,
    tabLabel: 'Печь',
    tabColor: '#E0703A',
    tabInk: '#FFFDF8',
    type: 'story',
    heading: 'В избе у печи',
    scene: 'stove',
    caption: 'Русская печь, старуха и румяный колобок на окне',
    blocks: [
      {
        kind: 'card',
        sentences: [
          { cueId: 'p2-0', text: 'Жили-были старик со старухой.', speaker: 'narrator' },
          { cueId: 'p2-1', text: 'Вот однажды попросил старик:', speaker: 'narrator' },
        ],
      },
      {
        kind: 'bubble',
        speakerName: 'Старик',
        sentences: [
          { cueId: 'p2-2', text: 'Испеки-ка, старуха, колобок!', speaker: 'grandpa' },
        ],
      },
      {
        kind: 'card',
        sentences: [
          {
            cueId: 'p2-3',
            text: 'Пошла старуха по сусекам, помела по коробу, набрала горсти две муки, замесила тесто на сметане, скатала колобок, изжарила его в масле и положила на окно остудиться.',
            speaker: 'narrator',
          },
        ],
        glossWords: ['сусекам', 'коробу'],
      },
    ],
  },
  {
    id: 3,
    tabLabel: 'Побег',
    tabColor: '#76A7C4',
    tabInk: '#2A211B',
    type: 'story',
    heading: 'Побег со двора',
    scene: 'escape',
    caption: 'Путь колобка с окошка через сени и двор за ворота',
    blocks: [
      {
        kind: 'card',
        sentences: [
          {
            cueId: 'p3-0',
            text: 'Надоело колобку лежать: он покатился с окна на лавку, с лавки на пол, по полу да к двери, прыгнул через порог в сени, из сеней во двор, со двора за ворота, дальше и дальше.',
            speaker: 'narrator',
          },
        ],
        glossWords: ['сени'],
      },
    ],
  },
  {
    id: 4,
    tabLabel: 'Заяц',
    tabColor: '#6F9352',
    tabInk: '#FFFDF8',
    type: 'hare',
    heading: 'Встреча с Зайцем',
    scene: 'hare',
    caption: 'Длинноухий Заяц и колобок на лесной тропе',
    blocks: [
      {
        kind: 'card',
        sentences: [
          { cueId: 'p4-0', text: 'Катится колобок по дороге, а навстречу ему Заяц:', speaker: 'narrator' },
        ],
      },
      {
        kind: 'bubble',
        speakerName: 'Заяц',
        sentences: [
          { cueId: 'p4-1', text: 'Колобок, колобок, я тебя съем!', speaker: 'hare' },
        ],
      },
      {
        kind: 'bubble-reply',
        speakerName: 'Колобок',
        sentences: [
          { cueId: 'p4-2', text: 'Не ешь меня, косой!', speaker: 'kolobok' },
          { cueId: 'p4-3', text: 'Я тебе песенку спою:', speaker: 'kolobok' },
        ],
        glossWords: ['косой'],
      },
      {
        kind: 'song',
        songId: 'hare-song',
        songLines: makeSongLines('hare-song', 'И от тебя, зайца, уйду!'),
        glossWords: ['мешон', 'пряжён', 'стужён'],
      },
      {
        kind: 'card',
        sentences: [
          { cueId: 'p4-4', text: 'И покатился дальше, только заяц его и видел.', speaker: 'narrator' },
        ],
      },
    ],
  },
  {
    id: 5,
    tabLabel: 'Волк и Медведь',
    tabColor: '#8B9A78',
    tabInk: '#2A211B',
    type: 'wolf-bear',
    heading: 'Волк и Медведь',
    introSentences: [
      {
        cueId: 'p5-0',
        text: 'Катится колобок дальше, а навстречу ему Волк, потом Медведь.',
        speaker: 'narrator',
      },
      {
        cueId: 'p5-1',
        text: 'Каждому колобок спел свою песенку и укатился прочь.',
        speaker: 'narrator',
      },
    ],
    wolf: {
      scene: 'wolf',
      caption: 'Серый Волк на лесной тропе',
      songId: 'wolf-song',
      songLines: makeSongLines('wolf-song', 'И от тебя, волка, уйду!'),
    },
    bear: {
      scene: 'bear',
      caption: 'Большой Медведь в сосновом бору',
      songId: 'bear-song',
      songLines: makeSongLines('bear-song', 'И от тебя, медведя, уйду!'),
    },
  },
  {
    id: 6,
    tabLabel: 'Лиса',
    tabColor: '#D98C2B',
    tabInk: '#2A211B',
    type: 'fox',
    heading: 'Хитрая Лиса',
    scene: 'fox',
    caption: 'Хитрая Лиса хвалит румяного колобка',
    blocks: [
      {
        kind: 'card',
        sentences: [
          { cueId: 'p6-0', text: 'Вот катится колобок по лесу, а навстречу ему Лиса:', speaker: 'narrator' },
        ],
      },
      {
        kind: 'bubble-fox',
        speakerName: 'Лиса',
        sentences: [
          { cueId: 'p6-1', text: 'Здравствуй, колобок!', speaker: 'fox' },
          { cueId: 'p6-2', text: 'Какой ты хорошенький, румяненький!', speaker: 'fox' },
        ],
      },
      {
        kind: 'card',
        sentences: [
          {
            cueId: 'p6-3',
            text: 'Обрадовался колобок, что его похвалили, и запел песенку.',
            speaker: 'narrator',
          },
        ],
      },
      {
        kind: 'song',
        songId: 'fox-song',
        songLines: makeSongLines('fox-song', 'И от тебя, лиса, уйду!'),
      },
      {
        kind: 'card',
        sentences: [
          { cueId: 'p6-4', text: 'А лиса притворилась глухой:', speaker: 'narrator' },
        ],
      },
      {
        kind: 'bubble-fox',
        speakerName: 'Лиса',
        sentences: [
          { cueId: 'p6-5', text: 'Что-то плохо слышу, старая стала.', speaker: 'fox' },
          {
            cueId: 'p6-6',
            text: 'Сядь-ка ко мне на носок да спой ещё разок, погромче.',
            speaker: 'fox',
          },
        ],
      },
    ],
  },
  {
    id: 7,
    tabLabel: 'Ам!',
    tabColor: '#B93815',
    tabInk: '#FFFDF8',
    type: 'catch',
    heading: 'Ам!',
    scene: 'catch',
    caption: 'Ам! И съела его лиса',
    blocks: [
      {
        kind: 'quiet-card',
        sentences: [
          {
            cueId: 'p7-0',
            text: 'Прыгнул колобок лисе на нос, а она: ам! И съела его.',
            speaker: 'narrator',
          },
        ],
      },
    ],
  },
  {
    id: 8,
    tabLabel: 'Обсудим',
    tabColor: '#3F5D32',
    tabInk: '#FFFDF8',
    type: 'discuss',
    heading: 'Обсудим сказку',
    scene: 'discuss',
    caption: 'Тихая лесная дорога на закате',
    questions: [
      { cueId: 'p8-1', text: 'Почему колобок ушёл от всех?', speaker: 'narrator' },
      { cueId: 'p8-2', text: 'Кто его перехитрил и как?', speaker: 'narrator' },
      { cueId: 'p8-3', text: 'Чему учит сказка?', speaker: 'narrator' },
    ],
    proverb: {
      cueId: 'p8-4',
      text: 'Лесть без зубов, а с костями съест',
      speaker: 'proverb',
    },
  },
];
