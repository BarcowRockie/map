import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { Plus, Trash2, Edit3, X, Save, ZoomIn, ZoomOut, Maximize2, Download, Link2, Move, Calculator, TrendingUp, HelpCircle, Zap, Eye, MousePointerClick, UserPlus, DollarSign, Flame, Info } from 'lucide-react';

// ============= ПАЛИТРА =============
// Senator OFM: глубокий фиолетовый + acid purple
const C = {
  visual: { bg: '#FF00FF', edge: '#FF66FF', text: '#FFCCFF', glow: 'rgba(255, 0, 255, 0.55)' }, // Fuchsia
  traffic: { bg: '#8A2BE2', edge: '#A755F7', text: '#D8B4FE', glow: 'rgba(138, 43, 226, 0.55)' }, // BlueViolet
  funnel: { bg: '#9932CC', edge: '#B266FF', text: '#E6CCFF', glow: 'rgba(153, 50, 204, 0.55)' }, // DarkOrchid
  chat: { bg: '#FF1493', edge: '#FF66B2', text: '#FFCCE5', glow: 'rgba(255, 20, 147, 0.55)' }, // DeepPink
  safety: { bg: '#4B0082', edge: '#7E22CE', text: '#C4B5FD', glow: 'rgba(75, 0, 130, 0.55)' }, // Indigo
  metric: { bg: '#00CED1', edge: '#48D1CC', text: '#AFEEEE', glow: 'rgba(0, 206, 209, 0.55)' }, // DarkTurquoise (distinction)
  cross: { bg: '#8B008B', edge: '#BA55D3', text: '#E9D8FD', glow: 'rgba(139, 0, 139, 0.55)' }, // DarkMagenta
};

const PILLAR_NAMES = {
  visual: 'Визуал и генерация',
  traffic: 'Залив трафика',
  funnel: 'Воронка и ГЕО',
  chat: 'Чаттинг и продажи',
  safety: 'Безопасность и инфра',
  metric: 'Метрики',
  cross: 'Система',
};

// ============= ВСЕ УЗЛЫ С ДЕТАЛЬНЫМИ ОПИСАНИЯМИ =============
const initialNodes = [
  // ========== ЦЕНТР ==========
  {
    id: 'core', label: 'AI-OFM\nСистема', x: 800, y: 600, size: 95, pillar: 'cross', importance: 10,
    description: {
      summary: 'Полная замкнутая система от генерации контента до выкачки денег из платящего фаната. 6 столпов, каждый бесполезен без остальных.',
      points: [
        'Workflow: LoRA → крео → залив → клоака → чат → PPV',
        'Реальная экономика: 210k просмотров = $598 чистыми/нед = ~$2.5k/мес с 1 аккаунта',
        '90% дохода делается в чате на PPV, а не на подписках',
        'Один кит = $500-5000 за вечер при правильной работе',
      ],
      kpi: 'Старт без сетки и чаттинга = до $500/мес. С системой = $2.5-10k/мес с одной модели'
    }
  },

  // ========== СТОЛП 1: ВИЗУАЛ И ГЕНЕРАЦИЯ ==========
  {
    id: 'visual', label: 'Визуал', x: 200, y: 350, size: 75, pillar: 'visual', importance: 10,
    description: {
      summary: 'Фундамент. Если лицо «плавает» при каждой генерации или контент выглядит как ИИ-болванка — никакой трафик не спасёт.',
      points: [
        'LoRA обязательна — иначе лид мгновенно палит фейк',
        'SFW для охватов в IG/TT, NSFW отдельно для монетизации в Fanvue/TG',
        'UGC-стиль (любительские кадры) конвертит лучше вылизанной студийки',
        'Типаж «соседская девчонка» бьёт идеальных фитоняшек',
      ],
      kpi: 'Уникальный визуал = +200-400% к CTR vs стоковая ИИ-телка'
    }
  },
  {
    id: 'lora', label: 'LoRA модель', x: 50, y: 200, size: 55, pillar: 'visual', importance: 10,
    description: {
      summary: 'Low-Rank Adaptation — обученная мини-модель лица персонажа поверх базовой Stable Diffusion / Flux. Без неё каждая генерация даёт «другое лицо» — лид сразу понимает фейк.',
      points: [
        'Датасет: 30-50 фото минимум, 100-200 для премиума',
        'Разнообразие ракурсов, света, эмоций критично',
        'Капшены через BLIP/WD14 + ручная корректировка',
        'Время обучения: 30-90 мин на RTX 4090',
        'Тестировать разные dim/alpha, эпохи (8-15 оптимум)',
      ],
      kpi: 'Без стабильного лица = моментальная потеря лида и доверия'
    }
  },
  {
    id: 'sfw', label: 'SFW контент', x: 100, y: 80, size: 50, pillar: 'visual', importance: 9,
    description: {
      summary: 'Safe For Work. Чистый контент для Instagram/TikTok. Цель — охваты и виральные залёты, а не продажа. Генерируется в Nano Banana, Midjourney, Flux.',
      points: [
        'Lifestyle, спорт, кофе, тачки, гольф — мужские триггеры',
        'Никакого откровенного — иначе мгновенный shadowban',
        'Карусели (slideshows) конвертят лучше видео в TikTok',
        'Премиум сегменты: яхтинг, Rolex, виски, сигары, покер',
      ],
      kpi: 'Виральный SFW = 1M-50M просмотров за ночь'
    }
  },
  {
    id: 'nsfw', label: 'NSFW / PPV', x: 250, y: 100, size: 52, pillar: 'visual', importance: 10,
    description: {
      summary: 'Not Safe For Work / Pay Per View. Откровенный контент без цензуры. Используется ComfyUI + Seedream/Flux NSFW-модели. Только для Fanvue/Telegram, никогда не для IG/TT.',
      points: [
        'Step-by-step контент: бикини → бельё → топлес → нюд → видео',
        'Кастомы под конкретного кита = ×10 к чеку',
        'Бэкстейджи генерации создают «трудозатраты» в глазах фаната',
        'Один PPV-пак: $10-200, видео-кастом: $100-500',
      ],
      kpi: 'NSFW PPV = 90% всей выручки модели'
    }
  },
  {
    id: 'consistency', label: 'Консистентность\nлица', x: 380, y: 220, size: 48, pillar: 'visual', importance: 9,
    description: {
      summary: 'Лицо модели должно быть идентичным на каждом крео. Малейший дрифт — и фанат теряет «иллюзию реальности».',
      points: [
        'Один seed-набор для серии контента',
        'Контроль через ADetailer / Face Fix',
        'Тестовая генерация 20 одинаковых ракурсов = проверка LoRA',
        'CFG 6-8 оптимум для стабильности',
      ],
      kpi: 'Консистентное лицо = доверие = LTV'
    }
  },
  {
    id: 'typazh', label: 'Типаж\n«Girl Next Door»', x: 30, y: 350, size: 46, pillar: 'visual', importance: 9,
    description: {
      summary: 'Реальные кейсы показывают: «соседская девчонка» со средним телом конвертит лучше идеальных фитнес-моделей. Лёгкие изъяны пробивают баннерную слепоту.',
      points: [
        'Среднее телосложение, естественные пропорции',
        'Лёгкие «несовершенства»: родинки, веснушки, чуть кривой зуб',
        'Натуральный макияж, минимум фотошопа',
        'Возраст в био: 21-24 (оптимум для US-аудитории)',
      ],
      kpi: 'Реалистичный типаж = +50-80% к конверсии vs модельная идеальность'
    }
  },
  {
    id: 'ugc', label: 'UGC-стиль', x: 100, y: 470, size: 48, pillar: 'visual', importance: 8,
    description: {
      summary: 'User Generated Content — закос под любительскую съёмку со смартфона. Плохой свет, мыльные фото, «случайные» ракурсы. Ломает паттерн идеальности и резко повышает доверие.',
      points: [
        'Селфи в зеркале, фронталка телефона',
        'Лёгкий шум, зернистость, неудачные ракурсы',
        'Подписи будто «случайно отправила другу»',
        'Mirror selfies — самый конвертящий формат в 2025',
      ],
      kpi: 'UGC-кадры дают ×2-3 к доверию vs студийные'
    }
  },
  {
    id: 'tools', label: 'Инструменты\nгенерации', x: 250, y: 470, size: 44, pillar: 'visual', importance: 7,
    description: {
      summary: 'Стек для каждой задачи свой. Не пытайся делать всё в одной программе.',
      points: [
        'SFW охваты: Midjourney, Nano Banana, Higgsfield',
        'NSFW: ComfyUI + Flux/Seedream + NSFW-LoRA',
        'Видео: Kling 2.0, Wan, Hunyuan, Runway',
        'Фейс-свап: Reactor, Roop (для быстрых правок)',
      ],
      kpi: 'Правильный стек = ×3 к скорости производства'
    }
  },

  // ========== СТОЛП 2: ЗАЛИВ ТРАФИКА ==========
  {
    id: 'traffic', label: 'Залив\nтрафика', x: 700, y: 200, size: 78, pillar: 'traffic', importance: 10,
    description: {
      summary: 'Превращение крео в реальный поток лидов. Это математика и объёмы, а не творчество. Один аккаунт = одно устройство = одна SIM.',
      points: [
        'Профессиональный сетап: iPhone б/у + LTE + Creator аккаунт',
        '3-5 Trial Reels в день, цикл 72 часа на тест',
        'Алгоритм пушит retention, а не лайки',
        'Mother (IG) + Slave (TT) — классическая связка',
      ],
      kpi: 'Грамотный залив = десятки тысяч целевых просмотров с одного крео'
    }
  },
  {
    id: 'warmup', label: 'Прогрев\nаккаунта', x: 550, y: 80, size: 56, pillar: 'traffic', importance: 10,
    description: {
      summary: 'Имитация живого человека 3-7 дней перед публикацией. Без прогрева новый аккаунт + первая публикация со ссылкой = мгновенный shadowban.',
      points: [
        'Дни 1-2: только листание ленты, лайки US-male аудитории',
        'Дни 3-4: комменты, репосты в сторис, сохранения',
        'Дни 5-7: первые тестовые посты БЕЗ ссылок',
        'День 8+: можно публиковать Trial Reels',
        'Подписаться на 100-300 целевых аккаунтов (US male, спорт, тачки)',
      ],
      kpi: 'Прогретый аккаунт живёт ×10 дольше непрогретого'
    }
  },
  {
    id: 'trial', label: 'Trial Reels', x: 750, y: 50, size: 60, pillar: 'traffic', importance: 10,
    description: {
      summary: 'Главный чит-код. Показывает видео только не-подписчикам — идеальная песочница для тестов. Не портит визуальную сетку основного аккаунта.',
      points: [
        'Доступно после Pro account + 200-300 подписчиков',
        '3-5 (до 15-20) Trial Reels ежедневно',
        'Окно жизни: 72 часа на тест алгоритмом',
        'Залётный (50k+) → Publish to Feed = второй буст до 1M+',
        'Неудачные просто остаются скрыты',
      ],
      kpi: 'Один виральный Trial = сотни Tier-1 лидов за ночь'
    }
  },
  {
    id: 'splittest', label: 'A/B тест\nкэпшенов', x: 920, y: 90, size: 50, pillar: 'traffic', importance: 9,
    description: {
      summary: 'Профессиональный сплит-тест: день 1 — 15 разных текстов на одно видео, день 2 — текст-победитель на 15 разных видео. Так находится золотая связка.',
      points: [
        'Один параметр за раз меняется',
        'Минимум 24 часа на отлёжку каждого теста',
        'Winner-капшен пишется в notion/таблицу',
        '«Milk it» — выжимать удачный формат до упора, не креативить',
      ],
      kpi: 'Систематический A/B = ×3-5 к скорости поиска виральной связки'
    }
  },
  {
    id: 'retention', label: 'Retention\n(удержание)', x: 1050, y: 200, size: 58, pillar: 'traffic', importance: 10,
    description: {
      summary: 'Главная метрика алгоритмов IG Reels и TikTok. Лайки и комменты вторичны. Цель — заставить досмотреть и пересмотреть.',
      points: [
        'Формула: (среднее время просмотра / длительность) × 100',
        'Норма для пробития алгоритма: 100%+ (циклы, пересмотры)',
        'Топ: 150-200%+ — 6-секундное видео смотрят 12-16 сек',
        'Hook в первые 2 секунды решает всё',
        'Loop-видео без чёткого финала пересматривают',
      ],
      kpi: '+10% к retention = ×3 к органическому охвату'
    }
  },
  {
    id: 'antidetect', label: 'Антидетект /\nЖелезо', x: 920, y: 350, size: 52, pillar: 'safety', importance: 9,
    description: {
      summary: 'Закрытые чаты подтверждают: виртуальные антидетекты (AdsPower, Dolphin) для Instagram палятся. Золотой стандарт — реальное железо.',
      points: [
        '1 чистый б/у iPhone = 1 SIM = 1-2 аккаунта',
        'Android палится быстрее — не использовать',
        'Только мобильный LTE интернет, никаких Wi-Fi и VPN',
        'Factory reset перед каждым новым аккаунтом',
        'iCloud + новый Apple ID на каждый сетап',
      ],
      kpi: 'Реальное железо = время жизни аккаунта ×5-10'
    }
  },
  {
    id: 'meta_clean', label: 'Очистка\nметаданных', x: 850, y: 480, size: 46, pillar: 'safety', importance: 9,
    description: {
      summary: 'Instagram, Threads и TikTok отслеживают цифровой отпечаток медиафайла + вшитый SynthID от Google. Сырой файл из MJ/Flux = мгновенный shadowban.',
      points: [
        'Прогон через CapCut/InShot — стирает базовые метаданные',
        'MetaGhost / ExifTool — продвинутая чистка',
        'Лёгкий шум, зернистость, фильтры — для уникализации',
        'Реверс кадров на 2-3 пикселя — ломает hash-детекторы',
        'Никогда не заливать один файл на 2 аккаунта',
      ],
      kpi: 'Без чистки метаданных — shadowban за 24-72 часа'
    }
  },
  {
    id: 'cross_post', label: 'Mother-Slave\n(TT→IG)', x: 1100, y: 80, size: 48, pillar: 'traffic', importance: 8,
    description: {
      summary: 'TikTok даёт миллионы охватов, но конверсия с TT на Fanvue мизерная (~0.1%). TT работает как донор для раскачки IG.',
      points: [
        '10 TT-аккаунтов через прокси на одно устройство',
        'Карусели/slideshows конвертят лучше видео в TT',
        'В Bio TT — ссылка ТОЛЬКО на ваш Instagram',
        'IG = mother account = воронка к деньгам',
        'X (Twitter), Reddit, Threads — для тизеров и нейрокомментинга',
      ],
      kpi: 'TT→IG связка = +200-400% к скорости роста IG'
    }
  },

  // ========== СТОЛП 3: ВОРОНКА И ГЕО ==========
  {
    id: 'funnel', label: 'Воронка\nи ГЕО', x: 1300, y: 600, size: 78, pillar: 'funnel', importance: 10,
    description: {
      summary: 'IG/TT → Stories → Прокладка (TDS) → разделение трафика по ГЕО → Telegram/Fanvue. Прямые ссылки на старте = смерть аккаунта.',
      points: [
        'Ссылки только в Stories + Highlights, никогда в Bio',
        'Свой домен > Linktree (Linktree сейчас банят)',
        'TDS (Keitaro) делит Tier-1 и Tier-3 за миллисекунду',
        'Tier-1 → Fanvue (где деньги), Tier-3 → free TG (бесплатный)',
      ],
      kpi: 'Без воронки/клоаки 60% трафика = мусор'
    }
  },
  {
    id: 'geo_filter', label: 'ГЕО-фильтр\n(99 лет)', x: 1450, y: 480, size: 52, pillar: 'funnel', importance: 9,
    description: {
      summary: 'Скрытая функция в Instagram: Creator Tools → Minimum Age. Можно точечно поставить возраст 99 лет на Индию/Пакистан/Иран — алгоритм перестанет показывать им контент.',
      points: [
        'Только для Professional Account / Creator',
        'Точечно по странам: Индия, Пакистан, Иран, Филиппины, Бангладеш',
        'Цель: доля Tier-1 (US/EU) минимум 40%',
        'Если Tier-1 < 30% — менять контент или сжигать аккаунт',
        'Добавить US-сленг, флаги, локации в кадр',
      ],
      kpi: '+30-50% к доле платёжеспособного трафика'
    }
  },
  {
    id: 'cloaca', label: 'Клоака /\nTDS', x: 1500, y: 600, size: 58, pillar: 'funnel', importance: 10,
    description: {
      summary: 'Traffic Delivery System (Keitaro). Юзер кликает ОДНУ ссылку в Stories, система за миллисекунду проверяет IP и делит потоки.',
      points: [
        'Tier-1 (US/EU/CA/AU) → лендинг с Fanvue/Premium TG',
        'Tier-3 (Азия/Африка/СНГ) → бесплатный TG для рекламы',
        'Keitaro интегрируется с Telegram-ботом (Kash Hub)',
        'Sub-ID трекинг по фетишам и источникам',
        'Защищает аккаунт IG от модераторов-ботов',
      ],
      kpi: 'Клоака = ×3 к конверсии в платных vs прямая ссылка'
    }
  },
  {
    id: 'landing', label: 'Лендинг на\nсвоём домене', x: 1450, y: 720, size: 50, pillar: 'funnel', importance: 9,
    description: {
      summary: 'Кастомная прокладка на собственном домене. Meta почти не банит кастомные лендинги, в отличие от заезженных URL Fanvue/OnlyFans/Linktree.',
      points: [
        'Домен .com / .me / .vip (избегать .xyz, .top)',
        'Простой дизайн: фото + кнопка + соцдоки',
        'Карточки фетишей (BDSM/cosplay/soft) для сегментации',
        'Кнопка → Telegram invite link (трекинг)',
        'Никакого upselling прямо на лендинге',
      ],
      kpi: 'Свой домен живёт в IG в 5-10× дольше Linktree'
    }
  },
  {
    id: 'fetish_seg', label: 'Сегментация\nпо фетишам', x: 1600, y: 720, size: 46, pillar: 'funnel', importance: 8,
    description: {
      summary: 'На лендинге несколько карточек: «Vanilla», «BDSM», «Cosplay» и т.д. Каждая → отдельный invite link в TG. Чаттер сразу видит фетиш фаната.',
      points: [
        'Уникальный invite link под каждую категорию',
        'Метрика популярности категории = что генерировать',
        'LTV по фетишу = куда вкладывать рекламу',
        'Чаттер не тратит время на «прощупывание» фетишей',
        'Карточек не больше 4-5 — избыток выбора убивает конверсию',
      ],
      kpi: 'Сегментация = ×2 к скорости первой продажи'
    }
  },
  {
    id: 'stories_cta', label: 'CTA в Stories', x: 1300, y: 480, size: 46, pillar: 'funnel', importance: 8,
    description: {
      summary: 'Call To Action. Ссылка прячется только в Stories + закрепляется в Highlights. CTA должен быть мягким, не «купи».',
      points: [
        'Норма CTR из Stories: 8-10%',
        'Открытые вопросы в видео и описании',
        'Stickers «Link» (не голая ссылка)',
        'Highlight с названием «Me» или «🔞» — не палиться',
        'Никогда «check my OF» — это бан',
      ],
      kpi: 'Слабый CTA = -50% к кликам по ссылке'
    }
  },
  {
    id: 'tg_free', label: 'Free TG\n(Tier-3)', x: 1100, y: 750, size: 44, pillar: 'funnel', importance: 6,
    description: {
      summary: 'Бесплатный Telegram-канал для Tier-3 трафика (Индия, СНГ). Они не платят, но монетизируются продажей рекламы / CPA-офферами / Telegram Stars.',
      points: [
        'Конверсия в подписку ~15% от Tier-3 кликов',
        'Контент: лайт-тизеры, без жёсткого NSFW',
        '5k подписчиков → можно продавать рекламу за $50-300/пост',
        'CPA-офферы (казино, гэмблинг) = $1-3 с подписчика',
        'Telegram Stars (Premium-подписка) = $2-5/мес с юзера',
      ],
      kpi: 'Бесплатный TG на 10k = $300-1500/мес пассивно'
    }
  },
  {
    id: 'tg_premium', label: 'Premium TG\n(Tier-1)', x: 1250, y: 800, size: 48, pillar: 'funnel', importance: 9,
    description: {
      summary: 'Закрытый Telegram-канал для платящей Tier-1 аудитории. $15-30/мес подписка. Нет триала, конверсия ниже Fanvue, но 0% комиссии.',
      points: [
        'Прямая оплата на крипту/Stripe/Patreon',
        'Цена: $15-30/мес стандарт',
        'Контент: жёсткий NSFW недоступный на Fanvue',
        'Чаттинг прямо в личке Telegram',
        'Альтернатива для тех, кто не хочет Fanvue',
      ],
      kpi: 'TG Premium: 0% комиссии = чистая маржа'
    }
  },
  {
    id: 'fanvue', label: 'Fanvue\n(основная)', x: 1450, y: 850, size: 56, pillar: 'funnel', importance: 10,
    description: {
      summary: 'Главная монетизационная платформа для AI-моделей. OnlyFans банит чистых AI, Fanvue — официально разрешает. Комиссия 20%.',
      points: [
        'Free Trial обязательно с привязкой карты (CC required)',
        'Подписка $9.99-19.99 стандарт',
        '90% выручки = PPV в личке, не подписка',
        'Auto-renew rate: цель 30-35%+ (не отвязали карту)',
        'OnlyFans только через гибридный сетап (реальная девушка + LoRA)',
      ],
      kpi: 'Fanvue = $400-3000/мес с одной модели на старте'
    }
  },

  // ========== СТОЛП 4: ЧАТТИНГ И ПРОДАЖИ ==========
  {
    id: 'chat', label: 'Чаттинг\nи PPV', x: 1400, y: 280, size: 78, pillar: 'chat', importance: 10,
    description: {
      summary: 'Это где живут 90% денег. Не продаём голое тело — продаём иллюзию близости, эксклюзивность и эмоциональную связь.',
      points: [
        'Среднее время ответа должно стремиться к <30 секунд',
        '1-2% базы = «киты», приносят 60-80% выручки',
        'CRM обязательна: имя, ГЕО, фетиш, ARPU, заметки',
        'Гибрид: AI-чаттер прогревает, человек закрывает на $$$',
      ],
      kpi: 'Грамотный чаттинг = ×10 к выручке vs только подписки'
    }
  },
  {
    id: 'batch_q', label: 'Батч\nвопросов', x: 1550, y: 200, size: 48, pillar: 'chat', importance: 10,
    description: {
      summary: 'Серия скрытых вопросов для скоринга лида и поиска триггеров. Не допрос — органичная беседа.',
      points: [
        'Шаг 1: имя + страна (фильтр Tier-3)',
        'Шаг 2: работа/род занятий (платёжеспособность)',
        'Шаг 3: эмоциональный крючок («ты другой...»)',
        'Шаг 4: тизер с уязвимого ракурса',
        'Шаг 5: закрытие («хочешь посмотреть?»)',
      ],
      kpi: 'Скоринг по 4 вопросам = понимание чека за 5 минут'
    }
  },
  {
    id: 'crm', label: 'CRM /\nБаза данных', x: 1700, y: 280, size: 52, pillar: 'chat', importance: 10,
    description: {
      summary: 'Карточка на каждого платящего: имя, ГЕО, возраст, работа, фетиш, ARPU, что куплено, причина отказа. Без CRM на 20+ фанатах ты сходишь с ума.',
      points: [
        'Infloww, Supercreator, Buddyx — топ-инструменты',
        'Или Google Sheets для старта',
        'Score 0-10: чем выше — тем приоритетнее ответ',
        'Заметки: дата покупки, тип контента, фразы-триггеры',
        'Сменщики не предлагают одно и то же дважды',
      ],
      kpi: 'CRM = ×2 к LTV кита'
    }
  },
  {
    id: 'whale', label: 'Работа\nс китами', x: 1750, y: 400, size: 54, pillar: 'chat', importance: 10,
    description: {
      summary: '«Кит» = фанат, тратящий $200-500+/мес. 1-2% базы делают 60-80% выручки. Относиться к каждому новому как к потенциальному киту, пока не докажет обратное.',
      points: [
        'Кит может слить $500-5000 за один вечер',
        'Виртуальные свидания: «куплю бельё → погрузимся в фантазию»',
        'Никогда не выжигать рассылками — пауза 72ч+ для китов',
        'Кастомные видео по запросу $100-500',
        'Иллюзия эксклюзивности: «не отправляю это другим»',
      ],
      kpi: '1 кит = $3-10k чистого профита/месяц'
    }
  },
  {
    id: 'pricing', label: 'Step-by-step\nupsell', x: 1600, y: 380, size: 48, pillar: 'chat', importance: 9,
    description: {
      summary: 'Постепенное раздевание ценой. Никогда не продавать фулл-нюд сразу.',
      points: [
        '$10-15: тизер в бикини',
        '$25-40: тизер в нижнем белье',
        '$70-75: открытая грудь',
        '$100+: полностью обнажённое фото',
        '$150-200+: видео с клоузапами/кульминацией',
      ],
      kpi: 'Lego-pricing = ×3-5 к среднему чеку с одного фаната'
    }
  },
  {
    id: 'serial', label: 'Сторителлинг\nи Goals', x: 1750, y: 520, size: 46, pillar: 'chat', importance: 8,
    description: {
      summary: 'Сериальный контент с повышением ставок. Аудитория собирает чаевые → открывается новая «серия». Геймификация удержания.',
      points: [
        '1-я серия: открывается при $1000 tips',
        '2-я серия: $1500',
        '3-я серия: $2000 (более откровенная)',
        'Голосования: что наденет, куда пойдёт',
        'Удлиняет жизнь фаната с 1 мес до 4-6+',
      ],
      kpi: 'Сторителлинг = +200-400% к LTV'
    }
  },
  {
    id: 'mass_msg', label: 'Mass message\n(рассылки)', x: 1550, y: 530, size: 44, pillar: 'chat', importance: 7,
    description: {
      summary: 'Массовые рассылки PPV по сегментам. НЕ по всей базе сразу — платформы фильтруют такой спам.',
      points: [
        'Сегментация по тиру фаната обязательна',
        'Минимум 48-72 часа между рассылками одному фанату',
        'Спам чаще = +15% к оттоку',
        'Китам — рассылки реже всех',
        'Только активная аудитория (заходили в 14 дней)',
      ],
      kpi: 'Правильные рассылки = +30% к недельной выручке'
    }
  },
  {
    id: 'ai_chat', label: 'AI-чаттер\n(гибрид)', x: 1850, y: 300, size: 46, pillar: 'chat', importance: 8,
    description: {
      summary: 'CupidBot / Substy / самописная связка n8n + Claude. ИИ ведёт прогрев 24/7, человек закрывает на дорогие PPV.',
      points: [
        'AI = поддерживает диалог, имитирует характер',
        'Человек = продаёт пакеты $150-500',
        'Срочные ответы в <30 сек = AI справляется',
        'AI пока галлюцинирует на длинных текстах — гибрид безопаснее',
        'ROMI обычно 300-500% за первый месяц',
      ],
      kpi: 'Гибрид = -70% времени, +50% к выручке'
    }
  },

  // ========== СТОЛП 5: БЕЗОПАСНОСТЬ И ИНФРА ==========
  {
    id: 'safety', label: 'Инфра /\nБезопасность', x: 500, y: 880, size: 75, pillar: 'safety', importance: 10,
    description: {
      summary: 'Фундамент работы из СНГ → на запад. Один прокол с IP/fingerprint = потеря аккаунта со $100k на счету.',
      points: [
        'Кейс из чатов: чаттер увёл аккаунт с $100k у новичка',
        'Архитектура 1-1-1: устройство + SIM + аккаунт',
        'Mobile LTE, никаких Wi-Fi и публичных VPN',
        'Сетка 2-3 аккаунта на устройство максимум',
      ],
      kpi: 'Правильная инфра = доступ к Tier-1 рынкам без банов'
    }
  },
  {
    id: 'sim', label: 'Mobile LTE\nSIM', x: 650, y: 950, size: 46, pillar: 'safety', importance: 9,
    description: {
      summary: 'Физическая SIM с LTE-интернетом. Wi-Fi связывает аккаунты по IP → массовые баны. VPN детектится.',
      points: [
        'Лучше eSIM для гибкости (Airalo, Holafly)',
        'Tier-1 страны для регистрации (US/UK/CA)',
        'Никакого роуминга — данные перехватываются',
        'Никогда не делить SIM между аккаунтами',
        'Бюджет: $10-30/мес на SIM',
      ],
      kpi: 'Чистая SIM = +90 дней к жизни аккаунта'
    }
  },
  {
    id: 'hardware', label: 'Сетап\n(iPhone)', x: 350, y: 950, size: 50, pillar: 'safety', importance: 9,
    description: {
      summary: 'Чистый б/у iPhone — золотой стандарт. Android палится IG-алгоритмом быстрее. Factory reset + новый Apple ID на каждый аккаунт.',
      points: [
        'iPhone SE / 8 / X — недорого и работает',
        'Factory reset → новый Apple ID → новая SIM',
        'Никогда не логинить старые приложения',
        'iCloud отдельный (избегать связки через бэкап)',
        'Бюджет: $80-200 на б/у телефон',
      ],
      kpi: 'Reset устройства = аккаунт начинает «с нуля» в глазах Meta'
    }
  },
  {
    id: 'payments', label: 'Приём\nплатежей', x: 200, y: 850, size: 50, pillar: 'safety', importance: 10,
    description: {
      summary: 'Узкое место для СНГ. Fanvue платит на Wise/Payoneer, но нужны западные документы. OnlyFans — только через гибрид с реальным человеком.',
      points: [
        'Wise / Payoneer для вывода с Fanvue',
        'Stripe — только через LLC US / UK Ltd ($200-1000 регистрация)',
        'Crypto (USDT/USDC) — универсальный обход для TG',
        'Обналичка: P2P-биржи (Binance, Bybit)',
        'Налоги: упрощёнка в РБ/Грузии, ИП в РФ',
      ],
      kpi: 'Решённый процессинг = все западные рынки открыты'
    }
  },
  {
    id: 'shadowban', label: 'Контроль\nshadowban', x: 350, y: 750, size: 44, pillar: 'safety', importance: 7,
    description: {
      summary: 'Падение охватов до <200 просмотров = shadowban. Реальные креаторы советуют забить на чекеры — они врут.',
      points: [
        'Проверка через Account Status в IG',
        'Падение охватов 7+ дней подряд = архив аккаунта',
        'Сначала меняем креативы, потом сжигаем',
        'Чекеры в ботах часто врут (5M просмотров после «бана»)',
        'Главный сигнал — реальная статистика, не боты',
      ],
      kpi: 'Своевременная замена = экономия недель работы'
    }
  },
  {
    id: 'hide_ai', label: 'Скрытие\n«AI»', x: 500, y: 760, size: 44, pillar: 'safety', importance: 8,
    description: {
      summary: 'Никогда не писать в Bio «AI-generated» или «digital model» — плашка ИИ убивает конверсию. Боты-комменты «fake/scam» под видео срезают конверсию.',
      points: [
        'Bio: только имя, возраст, страна, эмодзи',
        'AFP.MONSTER — скрывает «AI/fake/scam» в комментах',
        'Закрепить «настоящий» комментарий первым',
        'Если спросили «ты AI?» → игнор или шутка',
        'Метаданные генерации обязательно чистить',
      ],
      kpi: 'Без палева ИИ = +30-50% к конверсии в подписку'
    }
  },

  // ========== МЕТРИКИ ==========
  {
    id: 'ctr', label: 'CTR', x: 1100, y: 500, size: 46, pillar: 'metric', importance: 9,
    description: {
      summary: 'Click-Through Rate. Процент зрителей, кликнувших по ссылке после просмотра видео/Stories.',
      points: [
        'IG/TT норма: 0.5-3%, топ: 5%+',
        'Stories норма: 8-10%',
        'Зависит от байта в видео и CTA',
        'Нестандартное лицо = +200-300% к CTR',
        'A/B тест обложек обязателен',
      ],
      kpi: '+1% к CTR = десятки тысяч лидов/мес'
    }
  },
  {
    id: 'cvr_funnel', label: 'CVR воронки', x: 1200, y: 380, size: 44, pillar: 'metric', importance: 9,
    description: {
      summary: 'Conversion Rate по этапам воронки. Где отваливается фанат?',
      points: [
        'CTR ссылки: 8-10% (Stories → клик)',
        'CVR 1: клик → FTL/подписка',
        'CVR 2: FTL → платящий',
        'Каждый лишний шаг убивает -30% конверсии',
        'Tier-1 в TG = -50% к CVR (US не сидят в TG)',
      ],
      kpi: 'Оптимизация одного этапа = ×2 к итогу'
    }
  },
  {
    id: 'ftl', label: 'FTL', x: 1300, y: 380, size: 46, pillar: 'metric', importance: 9,
    description: {
      summary: 'Free Trial Link. Лид оформил бесплатную триал-подписку И ПРИВЯЗАЛ КАРТУ. Главный момент истины — карта уже привязана.',
      points: [
        'FTL без привязки карты = бесполезен',
        'Конверсия клик → FTL: 5-7%',
        'Auto-renew rate (не отвязали карту): 30-35%',
        'Первые 24 часа = решающие, нужен welcome+первый PPV',
        'Один день триала с активным секстингом > 7 дней без чата',
      ],
      kpi: 'FTL с CC required = ×3 к конверсии в платных'
    }
  },
  {
    id: 'ltv', label: 'LTV', x: 1700, y: 700, size: 56, pillar: 'metric', importance: 10,
    description: {
      summary: 'Lifetime Value. Сколько фанат принёс за всё время существования. Главная метрика бизнеса.',
      points: [
        'Средний фанат: LTV $80-200',
        'Кит: LTV $1000-10000+',
        'Формула: ARPU × срок жизни в месяцах',
        'Сторителлинг растит срок жизни с 1 до 4-6+ месяцев',
        'LTV растёт от качества чаттинга, не контента',
      ],
      kpi: '+$5 к среднему LTV = +50% к годовой выручке'
    }
  },
  {
    id: 'arpu', label: 'ARPU', x: 1850, y: 580, size: 44, pillar: 'metric', importance: 8,
    description: {
      summary: 'Average Revenue Per User. Средний чек на одного фаната за период (обычно месяц).',
      points: [
        'Норма ARPU на Fanvue: $30-80',
        'Цель: $100+ через PPV-чаттинг',
        'Формула: выручка с чатов / активных платящих',
        'Растёт от батч-вопросов и сторителлинга',
        'Падает от спам-рассылок (-30%)',
      ],
      kpi: 'ARPU $100+ = премиум-сегмент'
    }
  },
  {
    id: 'tier1', label: 'Доля Tier-1', x: 1150, y: 650, size: 44, pillar: 'metric', importance: 9,
    description: {
      summary: 'Процент трафика из США, Канады, ЕС, Австралии, NZ. Главная метрика «полезного» трафика.',
      points: [
        'Цель: 40%+ на старте, 60%+ через 2-3 мес',
        '<30% = сжечь аккаунт или менять контент',
        'Адаптация: US-сленг, флаги, локации в кадре',
        'ГЕО-фильтр через 99 лет — обязателен',
        'Tier-3 (Индия/Пакистан) платить почти не может',
      ],
      kpi: 'Доля Tier-1 = ваш реальный доход'
    }
  },
  {
    id: 'renew', label: 'Auto-renew\nrate', x: 1850, y: 720, size: 42, pillar: 'metric', importance: 8,
    description: {
      summary: 'Процент фанатов, не отвязавших карту после первого месяца. Показатель «здоровья» базы.',
      points: [
        'Норма: 30-35% после первого триала',
        'Хороший показатель: 40%+',
        'Растёт от качества контента + чаттинга',
        'Падает от агрессивного спама',
        'Скидки 50% для «спящих» поднимают на 15%',
      ],
      kpi: 'Renew rate = предсказание дохода на 3 мес вперёд'
    }
  },
  {
    id: 'geo_metric', label: 'ГЕО-срез\nдневной', x: 1000, y: 380, size: 40, pillar: 'metric', importance: 7,
    description: {
      summary: 'Ежедневный мониторинг % Tier-1 vs Tier-3 в Insights. Падение Tier-1 = красный флаг.',
      points: [
        'Если внезапно зашло 50% Индии — менять контент срочно',
        'Insights в IG/TT показывают разбивку по странам',
        'Tier-1 падает = алгоритм решил, что ты «индийский»',
        'Реабилитация: 7-10 дней US-контента подряд',
      ],
      kpi: 'Ежедневный мониторинг = реакция за 24ч, а не неделю'
    }
  },
];

// ============= СВЯЗИ С КОММЕНТАРИЯМИ =============
const initialEdges = [
  // Центр → столпы
  { from: 'core', to: 'visual', s: 1, note: 'Фундамент: без визуала нет ничего' },
  { from: 'core', to: 'traffic', s: 1, note: 'Без трафика лучший визуал = 0 лидов' },
  { from: 'core', to: 'funnel', s: 1, note: 'Воронка соединяет крео и деньги' },
  { from: 'core', to: 'chat', s: 1, note: '90% денег делается здесь' },
  { from: 'core', to: 'safety', s: 1, note: 'Один прокол = потеря всей системы' },

  // VISUAL
  { from: 'visual', to: 'lora', s: 1, note: 'Без LoRA лицо плавает — лид палит фейк' },
  { from: 'visual', to: 'sfw', s: 0.95, note: 'SFW = охваты в IG/TT' },
  { from: 'visual', to: 'nsfw', s: 0.95, note: 'NSFW = монетизация в Fanvue/TG' },
  { from: 'visual', to: 'consistency', s: 0.9, note: 'Стабильное лицо = иллюзия реальности' },
  { from: 'visual', to: 'typazh', s: 0.9, note: 'Girl Next Door конвертит лучше моделей' },
  { from: 'visual', to: 'ugc', s: 0.85, note: 'UGC ломает баннерную слепоту' },
  { from: 'visual', to: 'tools', s: 0.8, note: 'Правильный стек = скорость' },
  { from: 'lora', to: 'consistency', s: 1, note: 'LoRA = главный инструмент стабильности' },
  { from: 'lora', to: 'typazh', s: 0.9, note: 'Типаж задаётся через датасет LoRA' },
  { from: 'sfw', to: 'ugc', s: 0.7, note: 'UGC-стиль особенно работает в SFW' },
  { from: 'tools', to: 'nsfw', s: 0.8, note: 'ComfyUI + NSFW-LoRA для откровенного' },

  // TRAFFIC
  { from: 'traffic', to: 'warmup', s: 1, note: 'Без прогрева = бан в день 1' },
  { from: 'traffic', to: 'trial', s: 1, note: 'Trial Reels — главный инструмент трафика' },
  { from: 'traffic', to: 'splittest', s: 0.9, note: 'Без A/B тестов — лотерея' },
  { from: 'traffic', to: 'retention', s: 1, note: 'Retention = главная метрика алгоритма' },
  { from: 'traffic', to: 'cross_post', s: 0.85, note: 'TT раскачивает IG через mother-slave' },
  { from: 'trial', to: 'splittest', s: 0.95, note: 'Trial Reels — площадка для сплит-тестов' },
  { from: 'trial', to: 'retention', s: 0.95, note: 'Trial проходит при retention 100%+' },
  { from: 'warmup', to: 'antidetect', s: 0.9, note: 'Прогрев бесполезен без чистого железа' },
  { from: 'cross_post', to: 'warmup', s: 0.7, note: 'TT-аккаунты тоже надо прогревать' },

  // SAFETY
  { from: 'safety', to: 'hardware', s: 1, note: 'iPhone — золотой стандарт' },
  { from: 'safety', to: 'sim', s: 1, note: 'Mobile LTE = траст для IG' },
  { from: 'safety', to: 'antidetect', s: 1, note: 'Виртуальные палятся, нужно железо' },
  { from: 'safety', to: 'meta_clean', s: 0.95, note: 'SynthID банит за сырые файлы' },
  { from: 'safety', to: 'payments', s: 0.95, note: 'СНГ → запад = главное узкое место' },
  { from: 'safety', to: 'shadowban', s: 0.85, note: 'Мониторинг — спасает время' },
  { from: 'safety', to: 'hide_ai', s: 0.9, note: 'Палево ИИ убивает конверсию' },
  { from: 'hardware', to: 'sim', s: 0.95, note: '1 устройство = 1 SIM = 1 аккаунт' },
  { from: 'antidetect', to: 'hardware', s: 0.9, note: 'Физическое железо vs Dolphin' },
  { from: 'meta_clean', to: 'trial', s: 0.85, note: 'Без чистки метаданных Trial Reels банятся' },

  // FUNNEL
  { from: 'funnel', to: 'geo_filter', s: 0.95, note: '99 лет на Tier-3 = чистый трафик' },
  { from: 'funnel', to: 'cloaca', s: 1, note: 'TDS делит потоки за миллисекунду' },
  { from: 'funnel', to: 'landing', s: 0.95, note: 'Свой домен > Linktree' },
  { from: 'funnel', to: 'stories_cta', s: 0.9, note: 'Ссылка только в Stories!' },
  { from: 'funnel', to: 'tg_free', s: 0.7, note: 'Tier-3 идёт сюда, не выкидываем' },
  { from: 'funnel', to: 'tg_premium', s: 0.85, note: 'Альтернатива Fanvue' },
  { from: 'funnel', to: 'fanvue', s: 1, note: 'Главная монетизационная платформа' },
  { from: 'cloaca', to: 'landing', s: 0.95, note: 'Клоака пускает Tier-1 на лендинг' },
  { from: 'cloaca', to: 'tg_free', s: 0.9, note: 'Tier-3 уезжает в бесплатный TG' },
  { from: 'landing', to: 'fetish_seg', s: 0.9, note: 'Карточки фетишей на лендинге' },
  { from: 'landing', to: 'fanvue', s: 0.95, note: 'Лендинг → Fanvue' },
  { from: 'landing', to: 'tg_premium', s: 0.85, note: 'Или → Premium TG' },
  { from: 'fetish_seg', to: 'crm', s: 0.85, note: 'Фетиш сразу в карточку CRM' },
  { from: 'geo_filter', to: 'tier1', s: 0.9, note: 'Прямо влияет на долю Tier-1' },
  { from: 'stories_cta', to: 'ctr', s: 0.95, note: 'CTA → CTR в Stories' },

  // CHAT
  { from: 'chat', to: 'batch_q', s: 1, note: 'Скоринг лида = старт всего' },
  { from: 'chat', to: 'crm', s: 1, note: 'Без CRM невозможно' },
  { from: 'chat', to: 'whale', s: 1, note: 'Киты = 60-80% выручки' },
  { from: 'chat', to: 'pricing', s: 0.95, note: 'Step-by-step upsell' },
  { from: 'chat', to: 'serial', s: 0.85, note: 'Сторителлинг растит LTV' },
  { from: 'chat', to: 'mass_msg', s: 0.7, note: 'Рассылки — осторожно' },
  { from: 'chat', to: 'ai_chat', s: 0.85, note: 'AI прогревает 24/7' },
  { from: 'batch_q', to: 'crm', s: 0.95, note: 'Ответы из батча → в карточку' },
  { from: 'crm', to: 'whale', s: 0.95, note: 'Скоринг находит китов' },
  { from: 'whale', to: 'pricing', s: 0.9, note: 'Киты покупают премиум-уровни' },
  { from: 'whale', to: 'serial', s: 0.85, note: 'Сторителлинг = удержание китов' },
  { from: 'mass_msg', to: 'renew', s: 0.7, note: 'Спам = -15% к удержанию' },
  { from: 'ai_chat', to: 'mass_msg', s: 0.7, note: 'AI может автоматизировать рассылки' },

  // FANVUE → CHAT
  { from: 'fanvue', to: 'chat', s: 0.95, note: '90% денег здесь, через чаттинг' },
  { from: 'tg_premium', to: 'chat', s: 0.85, note: 'TG-чаттинг прямо в личке' },
  { from: 'fanvue', to: 'ftl', s: 1, note: 'FTL — момент истины' },
  { from: 'ftl', to: 'chat', s: 0.95, note: 'После FTL — сразу в чат' },

  // КРЕО → ВОРОНКА
  { from: 'trial', to: 'cross_post', s: 0.7, note: 'Виральный Trial → перезалив в TT' },
  { from: 'sfw', to: 'trial', s: 0.95, note: 'SFW крео идёт в Trial Reels' },
  { from: 'nsfw', to: 'fanvue', s: 0.95, note: 'NSFW крео в Fanvue/TG Premium' },
  { from: 'nsfw', to: 'pricing', s: 0.9, note: 'NSFW = ассортимент PPV' },
  { from: 'consistency', to: 'whale', s: 0.7, note: 'Кит не простит плавающее лицо' },
  { from: 'consistency', to: 'serial', s: 0.7, note: 'Серии требуют идентичности' },

  // МЕТРИКИ-СВЯЗИ
  { from: 'retention', to: 'ctr', s: 0.85, note: 'Retention → больше показов → больше кликов' },
  { from: 'ctr', to: 'cvr_funnel', s: 0.9, note: 'CTR — первый этап CVR' },
  { from: 'cvr_funnel', to: 'ftl', s: 0.95, note: 'Главный этап CVR — FTL' },
  { from: 'ftl', to: 'renew', s: 0.9, note: 'Карта привязана → renew rate' },
  { from: 'crm', to: 'arpu', s: 0.85, note: 'CRM растит ARPU через персонализацию' },
  { from: 'arpu', to: 'ltv', s: 0.95, note: 'LTV = ARPU × срок жизни' },
  { from: 'serial', to: 'ltv', s: 0.9, note: 'Сторителлинг растягивает срок жизни' },
  { from: 'pricing', to: 'arpu', s: 0.9, note: 'Step-by-step растит средний чек' },
  { from: 'tier1', to: 'cvr_funnel', s: 0.9, note: 'Tier-1 платит, Tier-3 — нет' },
  { from: 'geo_metric', to: 'tier1', s: 0.95, note: 'Ежедневный срез показывает Tier-1' },
  { from: 'tier1', to: 'fanvue', s: 0.85, note: 'Только Tier-1 платит на Fanvue' },
  { from: 'tier1', to: 'tg_free', s: 0.6, note: 'Tier-3 → free TG (монетизация рекламой)' },
  { from: 'renew', to: 'ltv', s: 0.85, note: 'Renew rate = долгий LTV' },
  { from: 'whale', to: 'ltv', s: 0.95, note: 'Киты = главные носители LTV' },

  // КРОСС-СВЯЗИ (важные!)
  { from: 'typazh', to: 'ctr', s: 0.85, note: 'Нестандартное лицо = +200% CTR' },
  { from: 'ugc', to: 'retention', s: 0.8, note: 'UGC удерживает зрителя — выглядит «реально»' },
  { from: 'sfw', to: 'tier1', s: 0.8, note: 'US-стиль контента = US-аудитория' },
  { from: 'hide_ai', to: 'cvr_funnel', s: 0.8, note: 'Палево ИИ убивает конверсию в подписку' },
  { from: 'meta_clean', to: 'shadowban', s: 0.85, note: 'Сырые метаданные = shadowban' },
  { from: 'payments', to: 'fanvue', s: 0.9, note: 'Без западного процессинга Fanvue — стенка' },
  { from: 'ai_chat', to: 'arpu', s: 0.7, note: 'AI поддерживает диалог — растит ARPU' },
  { from: 'fetish_seg', to: 'pricing', s: 0.75, note: 'Фетиш заранее = быстрее upsell' },
  { from: 'batch_q', to: 'tier1', s: 0.6, note: 'Батч сразу выявляет ГЕО фаната' },

  // FANVUE → CHAT (дополнительные)
  { from: 'fanvue', to: 'ftl', s: 1, note: 'FTL — момент истины' },
  { from: 'ftl', to: 'chat', s: 0.95, note: 'После FTL — сразу в чат' },

  // КРЕО → ВОРОНКА
  { from: 'trial', to: 'cross_post', s: 0.7, note: 'Виральный Trial → перезалив в TT' },
  { from: 'sfw', to: 'trial', s: 0.95, note: 'SFW крео идёт в Trial Reels' },
  { from: 'nsfw', to: 'tg_premium', s: 0.85, note: 'NSFW → Premium TG' },
];

// ============= TOOLTIP =============
const Tooltip = ({ text, children }) => {
  const [pos, setPos] = React.useState(null);
  const ref = React.useRef(null);

  const handleEnter = () => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setPos({ x: r.left + r.width / 2, y: r.top });
  };

  const handleLeave = () => setPos(null);

  return (
    <div ref={ref} className="relative inline-flex" onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      {children}
      {pos && text && ReactDOM.createPortal(
        <div
          className="pointer-events-none bg-black/95 border border-purple-500/40 rounded-lg px-3 py-2 text-[11px] text-zinc-200 leading-relaxed"
          style={{
            position: 'fixed',
            left: pos.x,
            top: pos.y - 8,
            transform: 'translate(-50%, -100%)',
            zIndex: 99999,
            boxShadow: '0 0 20px rgba(168, 85, 247, 0.3)',
            fontFamily: '"Inter", sans-serif',
            width: '240px',
            whiteSpace: 'normal',
          }}
        >
          {text}
        </div>,
        document.body
      )}
    </div>
  );
};

// ============= SLIDER с ручным вводом =============
const Slider = ({ label, value, onChange, min, max, step = 1, suffix = '', log = false, icon, tooltip }) => {
  const [inputVal, setInputVal] = React.useState(String(value));
  const [editing, setEditing] = React.useState(false);

  React.useEffect(() => {
    if (!editing) setInputVal(String(value));
  }, [value, editing]);

  const toSlider = (v) => {
    if (log) {
      const logMin = Math.log(min), logMax = Math.log(max);
      return (Math.log(Math.max(min, v)) - logMin) / (logMax - logMin);
    }
    return (v - min) / (max - min);
  };

  const fromSlider = (t) => {
    if (log) {
      const logMin = Math.log(min), logMax = Math.log(max);
      return Math.round(Math.exp(logMin + t * (logMax - logMin)));
    }
    const raw = min + t * (max - min);
    if (step < 1) {
      const decimals = String(step).split('.')[1]?.length ?? 1;
      return parseFloat((Math.round(raw / step) * step).toFixed(decimals));
    }
    return Math.round(raw);
  };

  const sliderPos = toSlider(value);
  const fillPct = sliderPos * 100;

  const handleSliderChange = (e) => {
    const t = parseFloat(e.target.value) / 10000;
    const newVal = fromSlider(t);
    onChange(newVal);
    setInputVal(String(newVal));
  };

  const handleInputBlur = () => {
    setEditing(false);
    const parsed = parseFloat(inputVal.replace(',', '.'));
    if (!isNaN(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      const stepped = step < 1 ? Math.round(clamped / step) * step : Math.round(clamped);
      onChange(stepped);
      setInputVal(String(stepped));
    } else {
      setInputVal(String(value));
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
          {icon}
          <span style={{ fontFamily: '"Oswald", sans-serif' }}>{label}</span>
          {tooltip && (
            <Tooltip text={tooltip}>
              <Info size={10} className="text-zinc-600 cursor-help" />
            </Tooltip>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onFocus={() => setEditing(true)}
            onBlur={handleInputBlur}
            onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { setEditing(false); setInputVal(String(value)); e.target.blur(); } }}
            className="w-20 text-right bg-zinc-900/80 border border-purple-500/20 rounded px-1.5 py-0.5 text-[11px] text-white tabular-nums focus:outline-none focus:border-purple-400 transition-all"
            style={{ fontFamily: '"Oswald", sans-serif' }}
          />
          {suffix && <span className="text-[11px] text-zinc-500 ml-0.5">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={10000}
        value={Math.round(sliderPos * 10000)}
        onChange={handleSliderChange}
        className="w-full ofm-slider"
        style={{
          background: `linear-gradient(to right, #A855F7 0%, #C026D3 ${fillPct}%, rgba(168, 85, 247, 0.15) ${fillPct}%, rgba(168, 85, 247, 0.15) 100%)`,
          height: '5px',
          borderRadius: '999px',
          appearance: 'none',
          cursor: 'pointer',
          display: 'block',
          width: '100%',
        }}
      />
    </div>
  );
};

// ============= КАЛЬКУЛЯТОР ПРОФИТА =============
const RevenueCalculator = () => {
  const [views, setViews] = React.useState(10000000);
  const [tier1Share, setTier1Share] = React.useState(40);
  const [ctr, setCtr] = React.useState(2);
  const [ftl, setFtl] = React.useState(5);
  const [renewRate, setRenewRate] = React.useState(30);
  const [ltv, setLtv] = React.useState(10);
  const [ppvShare, setPpvShare] = React.useState(90);
  const [animProfit, setAnimProfit] = React.useState(0);

  const tier1Views = Math.round(views * tier1Share / 100);
  const clicks = Math.round(tier1Views * ctr / 100);
  const ftlUsers = Math.round(clicks * ftl / 100);
  const paidUsers = Math.round(ftlUsers * renewRate / 100);
  const profit = Math.round(paidUsers * ltv);
  const ppvProfit = Math.round(profit * ppvShare / 100);
  const subProfit = profit - ppvProfit;

  const fmt = (n) => n >= 1000000 ? (n / 1000000).toFixed(1) + 'M' : n >= 1000 ? (n / 1000).toFixed(0) + 'K' : String(Math.round(n));

  React.useEffect(() => {
    let start = animProfit;
    const end = profit;
    if (start === end) return;
    const diff = end - start;
    const steps = 20;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      setAnimProfit(Math.round(start + diff * (step / steps)));
      if (step >= steps) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [profit]);

  const tier = profit >= 1000000 ? { label: 'LEGENDARY', color: '#FBBF24' } :
    profit >= 100000 ? { label: 'AGENCY TIER', color: '#E879F9' } :
      profit >= 10000 ? { label: 'PRO', color: '#A855F7' } :
        profit >= 1000 ? { label: 'СТАРТ', color: '#7C3AED' } :
          { label: 'ТЕСТ', color: '#6B7280' };

  return (
    <div className="space-y-5">
      {/* Главное число */}
      <div className="relative rounded-2xl p-5 border border-purple-500/30 overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.18) 0%, rgba(192, 38, 211, 0.08) 100%)' }}>
        <div className="absolute inset-0 opacity-50 pointer-events-none" style={{
          background: 'radial-gradient(circle at 30% 10%, rgba(168, 85, 247, 0.35) 0%, transparent 60%), radial-gradient(circle at 90% 90%, rgba(192, 38, 211, 0.3) 0%, transparent 50%)',
        }} />
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-purple-200 tracking-[0.25em] uppercase font-bold">грязный профит</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-black tracking-wider" style={{ background: tier.color + '20', color: tier.color, border: `1px solid ${tier.color}50` }}>
              {tier.label}
            </span>
          </div>
          <div className="text-white tabular-nums leading-none" style={{ fontFamily: '"Oswald", sans-serif', fontSize: '52px', letterSpacing: '-0.02em', textShadow: '0 0 30px rgba(168, 85, 247, 0.7)' }}>
            ${animProfit.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </div>
          <div className="flex items-center gap-3 mt-2 text-[11px] text-zinc-400">
            <span>PPV: <span className="text-purple-200 font-bold">${ppvProfit.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span></span>
            <span className="text-zinc-600">|</span>
            <span>Подписки: <span className="text-purple-200 font-bold">${subProfit.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span></span>
          </div>
        </div>
      </div>

      {/* Воронка */}
      <div>
        <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold mb-3">воронка</div>
        <div className="space-y-2">
          {[
            { l: 'Общие просмотры', v: views, m: views, c: '#7C3AED', i: <Eye size={11} /> },
            { l: 'Tier-1 просмотры', v: tier1Views, m: views, c: '#9333EA', i: <Eye size={11} /> },
            { l: 'Клики по ссылке', v: clicks, m: views, c: '#A855F7', i: <MousePointerClick size={11} /> },
            { l: 'FTL (с картой)', v: ftlUsers, m: views, c: '#C026D3', i: <UserPlus size={11} /> },
            { l: 'Платящие после триала', v: paidUsers, m: views, c: '#E879F9', i: <DollarSign size={11} /> },
          ].map((r, i) => (
            <div key={i}>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <div className="flex items-center gap-1.5 text-zinc-400">
                  {r.i}<span style={{ fontFamily: '"Oswald", sans-serif' }}>{r.l}</span>
                </div>
                <span className="font-bold text-white tabular-nums" style={{ fontFamily: '"Oswald", sans-serif' }}>{fmt(r.v)}</span>
              </div>
              <div className="h-1.5 bg-zinc-900/80 rounded-full overflow-hidden border border-purple-500/10">
                <div className="h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden"
                  style={{ width: `${Math.max(1, (r.v / r.m) * 100)}%`, background: `linear-gradient(90deg, ${r.c}cc, ${r.c})`, boxShadow: `0 0 10px ${r.c}88` }}>
                  <div className="absolute inset-0 opacity-50" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)', animation: 'shimmer 2s infinite', backgroundSize: '200% 100%' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Параметры */}
      <div className="space-y-3.5 pt-4 border-t border-purple-500/20">
        <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold">трафик</div>
        <Slider label="Охваты в месяц" value={views} onChange={setViews} min={10000} max={100000000} log
          icon={<Eye size={11} className="text-purple-400" />}
          tooltip="Суммарные просмотры всех Reels/Shorts/TT за месяц. Виральный залёт может дать 10-50M просмотров за ночь." />
        <Slider label="Доля Tier-1" value={tier1Share} onChange={setTier1Share} min={5} max={90} suffix="%"
          icon={<TrendingUp size={11} className="text-purple-400" />}
          tooltip="Процент просмотров из США/Канады/ЕС/Австралии. Только эти страны реально платят. Цель: 40%+ на старте через ГЕО-фильтр 99 лет и US-контент." />
        <Slider label="CTR ссылки" value={ctr} onChange={setCtr} min={0.1} max={15} step={0.1} suffix="%"
          icon={<MousePointerClick size={11} className="text-purple-400" />}
          tooltip="Click-Through Rate — процент кликнувших по ссылке после видео. Норма Stories: 8-10%. Зависит от байта и CTA. Нестандартный типаж даёт +200-300%." />
        <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold pt-2">воронка</div>
        <Slider label="Конверсия в FTL" value={ftl} onChange={setFtl} min={1} max={20} step={0.5} suffix="%"
          icon={<UserPlus size={11} className="text-purple-400" />}
          tooltip="Free Trial Link — лид оформил триал и ПРИВЯЗАЛ КАРТУ. Норма: 5-7%. Без CC required бесплатные подписки приводят халявщиков (из 40 фри-фанатов купят 2-5)." />
        <Slider label="Auto-renew rate" value={renewRate} onChange={setRenewRate} min={10} max={60} suffix="%"
          icon={<TrendingUp size={11} className="text-purple-400" />}
          tooltip="Процент юзеров, не отвязавших карту после триала. Норма: 30-35%. Растёт от качества контента и активного чаттинга в первые 24 часа." />
        <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold pt-2">монетизация</div>
        <Slider label="LTV (средний чек)" value={ltv} onChange={setLtv} min={5} max={500} suffix="$"
          icon={<DollarSign size={11} className="text-purple-400" />}
          tooltip="Lifetime Value — сколько денег приносит ОДИН фанат за всё время. Через PPV и кастомы. Средний: $80-200. Кит: $1000-10000+. Растёт от качества чаттинга, не контента." />
        <Slider label="Доля PPV в выручке" value={ppvShare} onChange={setPpvShare} min={20} max={95} suffix="%"
          icon={<Flame size={11} className="text-purple-400" />}
          tooltip="Сколько % выручки приходит с PPV (платных фото/видео в чате) vs подписок. В AI-нише норма 85-95%. Только подписки без чаттинга = -90% к доходу." />
      </div>

      {/* Формула */}
      <div className="rounded-xl p-4 border border-purple-500/30 bg-black/60">
        <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold mb-2">формула</div>
        <div className="font-mono text-[11px] text-zinc-400 leading-relaxed">
          <span className="text-purple-400">profit</span> = <span className="text-white">{fmt(views)}</span> × <span className="text-white">{tier1Share}%</span> × <span className="text-white">{ctr}%</span> × <span className="text-white">{ftl}%</span> × <span className="text-white">${ltv}</span>
        </div>
        <div className="text-white mt-2 tabular-nums" style={{ fontFamily: '"Oswald", sans-serif', fontSize: '22px', textShadow: '0 0 12px rgba(168, 85, 247, 0.5)' }}>
          = ${profit.toLocaleString('en-US', { maximumFractionDigits: 0 })}
        </div>
      </div>

      {/* Пресеты */}
      <div>
        <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold mb-2">реальные сценарии</div>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => { setViews(210000); setTier1Share(40); setCtr(4); setFtl(5); setLtv(12); setRenewRate(30); setPpvShare(90); }}
            className="text-[11px] py-2 px-3 rounded-lg border border-zinc-700 bg-zinc-900/40 hover:border-purple-500/50 hover:bg-purple-500/10 text-zinc-300 transition-all">
            📊 Недельный реал ($598/нед)
          </button>
          <button onClick={() => { setViews(1000000); setTier1Share(50); setCtr(2); setFtl(5); setLtv(40); setRenewRate(35); setPpvShare(90); }}
            className="text-[11px] py-2 px-3 rounded-lg border border-zinc-700 bg-zinc-900/40 hover:border-purple-500/50 hover:bg-purple-500/10 text-zinc-300 transition-all">
            🌱 Стабильный месяц
          </button>
          <button onClick={() => { setViews(10000000); setTier1Share(40); setCtr(2); setFtl(5); setLtv(10); setRenewRate(30); setPpvShare(90); }}
            className="text-[11px] py-2 px-3 rounded-lg border border-purple-500/50 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 transition-all">
            🚀 Виральный залёт
          </button>
          <button onClick={() => { setViews(50000000); setTier1Share(55); setCtr(1); setFtl(4); setLtv(40); setRenewRate(35); setPpvShare(92); }}
            className="text-[11px] py-2 px-3 rounded-lg border border-fuchsia-500/50 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 text-fuchsia-200 transition-all">
            🐋 Агентский уровень
          </button>
        </div>
      </div>

      {/* Триггерный текст */}
      <div className="rounded-xl p-4 border border-fuchsia-500/30 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(192, 38, 211, 0.1) 0%, rgba(168, 85, 247, 0.05) 100%)' }}>
        <div className="absolute top-2 right-2 opacity-15"><Flame size={48} className="text-fuchsia-400" /></div>
        <div className="relative text-[12px] text-zinc-200 leading-relaxed">
          Поднимешь <strong className="text-purple-300">Tier-1</strong> с 40% до 60% через ГЕО-фильтр — <strong className="text-white">+50% к деньгам без изменения контента</strong>. Поставишь живого чаттера вместо бота — <strong className="text-fuchsia-300">LTV вырастет в 3-5 раз</strong>. Это не магия, это математика.
        </div>
      </div>
    </div>
  );
}

// ============= ОСНОВНОЙ КОМПОНЕНТ =============
export default function SkillTree() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [selectedEdge, setSelectedEdge] = useState<any>(null);
  const [editingNode, setEditingNode] = useState<any>(null);
  const [draggingNode, setDraggingNode] = useState<any>(null);
  const [resizingNode, setResizingNode] = useState<any>(null);
  const [hoveredNode, setHoveredNode] = useState<any>(null);
  const [hoveredEdge, setHoveredEdge] = useState<any>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(0.55);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [creatingConnection, setCreatingConnection] = useState<any>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [filter, setFilter] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [particles, setParticles] = useState([]);
  const svgRef = useRef(null);

  // Шрифт Oranienbaum
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Oswald:wght@200..700&family=Inter:wght@400;500;600;700;800;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => { try { document.head.removeChild(link); } catch (e) { } };
  }, []);

  // Частицы
  useEffect(() => {
    const arr = Array.from({ length: 60 }).map(() => ({
      x: Math.random() * 2000, y: Math.random() * 1400,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      size: Math.random() * 1.8 + 0.4,
      opacity: Math.random() * 0.5 + 0.1,
      pulse: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.5 ? '#A855F7' : '#C026D3',
    }));
    setParticles(arr);
    let frame;
    const animate = () => {
      setParticles(prev => prev.map(p => ({
        ...p, x: (p.x + p.vx + 2000) % 2000, y: (p.y + p.vy + 1400) % 1400, pulse: p.pulse + 0.02,
      })));
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const n = await window.storage.get('skilltree:nodes-ofm-v4');
        const e = await window.storage.get('skilltree:edges-ofm-v4');
        if (n) setNodes(JSON.parse(n.value));
        if (e) setEdges(JSON.parse(e.value));
      } catch (e) { }
    };
    load();
  }, []);

  const saveState = useCallback(async (newNodes, newEdges) => {
    try {
      await window.storage.set('skilltree:nodes-ofm-v4', JSON.stringify(newNodes || nodes));
      await window.storage.set('skilltree:edges-ofm-v4', JSON.stringify(newEdges || edges));
    } catch (e) { }
  }, [nodes, edges]);

  const screenToSvg = (x, y) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    return { x: (x - rect.left - pan.x) / zoom, y: (y - rect.top - pan.y) / zoom };
  };

  const handleMouseDown = (e, id, action = 'drag') => {
    e.stopPropagation();
    if (action === 'drag') setDraggingNode(id);
    else if (action === 'resize') setResizingNode(id);
    else if (action === 'connect') setCreatingConnection(id);
  };

  const handleMouseMove = (e) => {
    const pos = screenToSvg(e.clientX, e.clientY);
    setMousePos(pos);
    if (draggingNode) setNodes(prev => prev.map(n => n.id === draggingNode ? { ...n, x: pos.x, y: pos.y } : n));
    else if (resizingNode) {
      const node = nodes.find(n => n.id === resizingNode);
      if (node) {
        const newSize = Math.max(35, Math.min(120, Math.sqrt((pos.x - node.x) ** 2 + (pos.y - node.y) ** 2)));
        setNodes(prev => prev.map(n => n.id === resizingNode ? { ...n, size: newSize, importance: Math.min(10, Math.round(newSize / 10)) } : n));
      }
    } else if (isPanning) setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
  };

  const handleMouseUp = () => {
    if (draggingNode) { saveState(); setDraggingNode(null); }
    if (resizingNode) { saveState(); setResizingNode(null); }
    if (isPanning) setIsPanning(false);
    if (creatingConnection) {
      const target = nodes.find(n => Math.sqrt((n.x - mousePos.x) ** 2 + (n.y - mousePos.y) ** 2) < n.size && n.id !== creatingConnection);
      if (target) {
        const exists = edges.some(e => (e.from === creatingConnection && e.to === target.id) || (e.from === target.id && e.to === creatingConnection));
        if (!exists) {
          const newEdges = [...edges, { from: creatingConnection, to: target.id, s: 0.7, note: 'Новая связь' }];
          setEdges(newEdges);
          saveState(nodes, newEdges);
        }
      }
      setCreatingConnection(null);
    }
  };

  const handleSvgMouseDown = (e) => {
    if (e.target === svgRef.current || (e.target.tagName === 'rect' && e.target.classList.contains('bg-rect'))) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      setSelectedNode(null);
      setSelectedEdge(null);
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    setZoom(prev => Math.max(0.2, Math.min(3, prev * (e.deltaY > 0 ? 0.9 : 1.1))));
  };

  const addNode = () => {
    const id = 'node_' + Date.now();
    const newNode = {
      id, label: 'Новый узел',
      x: (window.innerWidth / 2 - pan.x) / zoom, y: (window.innerHeight / 2 - pan.y) / zoom,
      size: 50, pillar: 'cross', importance: 5,
      description: { summary: '', points: [], kpi: '' }
    };
    const newNodes = [...nodes, newNode];
    setNodes(newNodes);
    setEditingNode(newNode);
    saveState(newNodes, edges);
  };

  const deleteNode = (id) => {
    const newNodes = nodes.filter(n => n.id !== id);
    const newEdges = edges.filter(e => e.from !== id && e.to !== id);
    setNodes(newNodes); setEdges(newEdges);
    setSelectedNode(null); setEditingNode(null);
    saveState(newNodes, newEdges);
  };

  const updateNode = (id, updates) => {
    const newNodes = nodes.map(n => n.id === id ? { ...n, ...updates } : n);
    setNodes(newNodes);
    saveState(newNodes, edges);
  };

  const deleteEdge = (from, to) => {
    const newEdges = edges.filter(e => !(e.from === from && e.to === to));
    setEdges(newEdges);
    setSelectedEdge(null);
    saveState(nodes, newEdges);
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'ai-ofm-tree.json'; a.click();
    URL.revokeObjectURL(url);
  };

  const resetView = () => { setPan({ x: 0, y: 0 }); setZoom(0.55); };
  const getNodeById = (id) => nodes.find(n => n.id === id);
  const visibleNode = (n) => filter === 'all' || n.pillar === filter || n.id === 'core';

  return (
    <div className="w-full h-screen relative overflow-hidden flex" style={{ background: '#000', fontFamily: '"Inter", -apple-system, sans-serif' }}>
      <style>{`
        @keyframes pulse-ring { 0% { transform: scale(1); opacity: 0.7; } 100% { transform: scale(1.45); opacity: 0; } }
        @keyframes data-flow { 0% { stroke-dashoffset: 24; } 100% { stroke-dashoffset: 0; } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes fade-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slide-in-r { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes scan { 0% { transform: translateY(-100%); } 100% { transform: translateY(100%); } }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .animate-slide-in-r { animation: slide-in-r 0.4s ease-out; }
        .ofm-slider::-webkit-slider-thumb {
          appearance: none; width: 14px; height: 14px; border-radius: 50%;
          background: white;
          box-shadow: 0 0 0 2px #A855F7, 0 0 12px rgba(168, 85, 247, 0.7);
          cursor: pointer; transition: all 0.15s;
        }
        .ofm-slider::-webkit-slider-thumb:hover { transform: scale(1.25); box-shadow: 0 0 0 2px #E879F9, 0 0 18px rgba(232, 121, 249, 0.9); }
        .ofm-slider::-moz-range-thumb {
          width: 14px; height: 14px; border-radius: 50%; background: white;
          box-shadow: 0 0 0 2px #A855F7, 0 0 12px rgba(168, 85, 247, 0.7); border: none; cursor: pointer;
        }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: rgba(0,0,0,0.4); }
        ::-webkit-scrollbar-thumb { background: rgba(168, 85, 247, 0.3); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(168, 85, 247, 0.5); }
      `}</style>

      {/* Чёрный Miro-фон с тонкой фиолетовой сеткой */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(circle, rgba(168, 85, 247, 0.18) 1px, transparent 1px)',
        backgroundSize: `${28 * zoom}px ${28 * zoom}px`,
        backgroundPosition: `${pan.x}px ${pan.y}px`,
      }} />

      {/* Виньетки */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at 15% 15%, rgba(168, 85, 247, 0.1) 0%, transparent 35%), radial-gradient(circle at 85% 85%, rgba(192, 38, 211, 0.08) 0%, transparent 35%)',
      }} />

      <div className="flex-1 relative overflow-hidden">
        {/* Заголовок */}
        <div className="absolute top-4 left-4 z-20 animate-fade-in">
          <div className="bg-black/85 backdrop-blur-md rounded-xl px-4 py-3 border border-purple-500/25" style={{ boxShadow: '0 0 28px rgba(168, 85, 247, 0.12)' }}>
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-10 rounded-full" style={{ background: 'linear-gradient(180deg, #A855F7 0%, #C026D3 100%)', boxShadow: '0 0 14px rgba(168, 85, 247, 0.7)' }} />
              <div>
                <h1 className="text-white leading-none" style={{ fontFamily: '"Oswald", sans-serif', fontSize: '22px', letterSpacing: '0.02em' }}>
                  AI-OFM <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #C084FC 0%, #E879F9 100%)' }}>SYSTEM</span>
                </h1>
                <p className="text-purple-300/70 text-[10px] mt-1 tracking-[0.2em] uppercase font-semibold">Карта компетенций · полная экспертиза</p>
              </div>
            </div>
          </div>
        </div>

        {/* Тулбар */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 bg-black/85 backdrop-blur-md rounded-xl px-1.5 py-1.5 border border-purple-500/25 animate-fade-in" style={{ boxShadow: '0 0 24px rgba(168, 85, 247, 0.12)' }}>
          <button onClick={addNode} className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-purple-500/15 rounded-lg text-sm text-zinc-300 hover:text-white transition-all" style={{ fontFamily: '"Oswald", sans-serif' }}>
            <Plus size={15} /> Узел
          </button>
          <div className="w-px h-5 bg-purple-500/20 mx-0.5" />
          <button onClick={() => setZoom(z => Math.min(3, z * 1.2))} className="p-1.5 hover:bg-purple-500/15 rounded-lg text-zinc-300 hover:text-white transition-all"><ZoomIn size={15} /></button>
          <button onClick={() => setZoom(z => Math.max(0.2, z * 0.85))} className="p-1.5 hover:bg-purple-500/15 rounded-lg text-zinc-300 hover:text-white transition-all"><ZoomOut size={15} /></button>
          <button onClick={resetView} className="p-1.5 hover:bg-purple-500/15 rounded-lg text-zinc-300 hover:text-white transition-all"><Maximize2 size={15} /></button>
          <div className="w-px h-5 bg-purple-500/20 mx-0.5" />
          <button onClick={exportData} className="p-1.5 hover:bg-purple-500/15 rounded-lg text-zinc-300 hover:text-white transition-all"><Download size={15} /></button>
          <div className="w-px h-5 bg-purple-500/20 mx-0.5" />
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-purple-500/15 rounded-lg text-sm text-zinc-300 hover:text-white transition-all" style={{ fontFamily: '"Oswald", sans-serif' }}>
            <Calculator size={15} /> Профит
          </button>
        </div>

        {/* Фильтр столпов */}
        <div className="absolute top-4 right-4 z-20 bg-black/85 backdrop-blur-md rounded-xl p-2 border border-purple-500/25 animate-fade-in" style={{ boxShadow: '0 0 24px rgba(168, 85, 247, 0.12)' }}>
          <div className="text-[9px] tracking-[0.25em] uppercase text-purple-300 font-bold px-2 pt-1 pb-1.5">Столпы</div>
          <div className="flex flex-col gap-0.5 min-w-[200px]">
            <button onClick={() => setFilter('all')} className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all ${filter === 'all' ? 'bg-purple-500/20 text-white' : 'text-zinc-400 hover:bg-purple-500/10'}`} style={{ fontFamily: '"Oswald", sans-serif' }}>
              <div className="w-2.5 h-2.5 rounded" style={{ background: 'linear-gradient(135deg, #A855F7, #C026D3)' }} />Все
            </button>
            {Object.entries(PILLAR_NAMES).map(([key, name]) => key !== 'cross' && (
              <button key={key} onClick={() => setFilter(key)} className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all ${filter === key ? 'bg-purple-500/20 text-white' : 'text-zinc-400 hover:bg-purple-500/10'}`} style={{ fontFamily: '"Oswald", sans-serif' }}>
                <div className="w-2.5 h-2.5 rounded" style={{ background: C[key].bg, boxShadow: `0 0 6px ${C[key].glow}` }} />
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* Подсказки */}
        <div className="absolute bottom-4 left-4 z-20 bg-black/85 backdrop-blur-md rounded-xl px-3 py-2.5 border border-purple-500/25 max-w-xs animate-fade-in" style={{ boxShadow: '0 0 24px rgba(168, 85, 247, 0.12)' }}>
          <div className="text-[9px] tracking-[0.25em] uppercase text-purple-300 font-bold mb-1.5">Управление</div>
          <div className="space-y-0.5 text-[11px] text-zinc-400">
            <div className="flex items-center gap-1.5"><Move size={11} /> Тяните узлы</div>
            <div>🖱 Колесо — масштаб</div>
            <div>👆 Клик по узлу — детали</div>
            <div>👆 Клик по линии — комментарий</div>
            <div className="flex items-center gap-1.5"><Link2 size={11} /> Жёлтый кружок — новая связь</div>
          </div>
        </div>

        <div className="absolute bottom-4 right-4 z-20 bg-black/85 backdrop-blur-md rounded-lg px-3 py-1.5 border border-purple-500/25 text-purple-200 text-xs tabular-nums font-mono">
          {Math.round(zoom * 100)}%
        </div>

        {/* SVG canvas */}
        <svg
          ref={svgRef}
          className="w-full h-full"
          style={{ cursor: isPanning ? 'grabbing' : (creatingConnection ? 'crosshair' : 'default') }}
          onMouseDown={handleSvgMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        >
          <defs>
            {Object.entries(C).map(([key, c]) => (
              <React.Fragment key={key}>
                <radialGradient id={`grad-${key}`} cx="35%" cy="30%">
                  <stop offset="0%" stopColor={c.edge} stopOpacity="1" />
                  <stop offset="55%" stopColor={c.bg} stopOpacity="1" />
                  <stop offset="100%" stopColor="#1a0a2e" stopOpacity="1" />
                </radialGradient>
                <filter id={`glow-${key}`} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feFlood floodColor={c.bg} floodOpacity="0.9" />
                  <feComposite in2="blur" operator="in" />
                  <feMerge>
                    <feMergeNode />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </React.Fragment>
            ))}
          </defs>

          <rect className="bg-rect" width="100%" height="100%" fill="transparent" />

          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Частицы */}
            {particles.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={p.size} fill={p.hue}
                opacity={p.opacity * (0.4 + Math.sin(p.pulse) * 0.6)} className="pointer-events-none" />
            ))}

            {/* Связи */}
            {edges.map((edge, i) => {
              const from = getNodeById(edge.from);
              const to = getNodeById(edge.to);
              if (!from || !to) return null;
              if (filter !== 'all' && !visibleNode(from) && !visibleNode(to)) return null;

              const isHL = hoveredNode === edge.from || hoveredNode === edge.to || selectedNode === edge.from || selectedNode === edge.to;
              const isEdgeSelected = selectedEdge && selectedEdge.from === edge.from && selectedEdge.to === edge.to;
              const isEdgeHover = hoveredEdge && hoveredEdge.from === edge.from && hoveredEdge.to === edge.to;
              const isCross = from.pillar !== to.pillar && from.pillar !== 'cross' && to.pillar !== 'cross';
              const dimmed = filter !== 'all' && (!visibleNode(from) || !visibleNode(to));

              const dx = to.x - from.x, dy = to.y - from.y;
              const midX = (from.x + to.x) / 2, midY = (from.y + to.y) / 2;
              const len = Math.sqrt(dx * dx + dy * dy);
              const offset = len * 0.11;
              const perpX = -dy / len * offset, perpY = dx / len * offset;
              const cx = midX + perpX * (isCross ? 0.5 : 0);
              const cy = midY + perpY * (isCross ? 0.5 : 0);
              const path = `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;
              const active = isHL || isEdgeSelected || isEdgeHover;

              return (
                <g key={`${edge.from}-${edge.to}-${i}`}>
                  {/* Невидимая толстая линия для hit-area */}
                  <path d={path} fill="none" stroke="transparent" strokeWidth="14"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredEdge(edge)}
                    onMouseLeave={() => setHoveredEdge(null)}
                    onClick={(e) => { e.stopPropagation(); setSelectedEdge(edge); setSelectedNode(null); }}
                  />
                  <path
                    d={path} fill="none"
                    stroke={active ? C[from.pillar].edge : (isCross ? '#7E22CE' : '#6B21A8')}
                    strokeWidth={active ? 2.5 : (0.8 + edge.s * 1.2)}
                    strokeOpacity={dimmed ? 0.36 : (active ? 0.95 : (isCross ? 0.42 : 0.58))}
                    strokeDasharray={isCross ? "6,4" : "none"}
                    strokeLinecap="round"
                    className="transition-all duration-300 pointer-events-none"
                    style={active ? { filter: `drop-shadow(0 0 6px ${C[from.pillar].glow})`, animation: 'data-flow 1.5s linear infinite' } : {}}
                  />
                  {active && (
                    <circle r="3.5" fill={C[from.pillar].edge} style={{ filter: `drop-shadow(0 0 5px ${C[from.pillar].glow})` }}>
                      <animateMotion dur="2.5s" repeatCount="indefinite" path={path} />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Создаваемая связь */}
            {creatingConnection && (() => {
              const from = getNodeById(creatingConnection);
              return <line x1={from.x} y1={from.y} x2={mousePos.x} y2={mousePos.y} stroke="#E879F9" strokeWidth="2.5" strokeDasharray="6,4" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 6px rgba(232, 121, 249, 0.8))' }} />;
            })()}

            {/* Узлы */}
            {nodes.map((node) => {
              const c = C[node.pillar];
              const isSelected = selectedNode === node.id;
              const isHovered = hoveredNode === node.id;
              const dimmed = filter !== 'all' && !visibleNode(node);

              const lines = node.label.split('\n');
              const fontSize = Math.max(11, node.size / 5.5);
              const lineHeight = fontSize * 1.15;

              return (
                <g key={node.id} opacity={dimmed ? 0.18 : 1} className="transition-opacity">
                  {/* Пульсирующее кольцо для importance 10 */}
                  {node.importance >= 10 && (
                    <circle cx={node.x} cy={node.y} r={node.size} fill="none"
                      stroke={c.edge} strokeWidth="1.5" opacity="0.6"
                      style={{ animation: 'pulse-ring 2.8s ease-out infinite', transformOrigin: `${node.x}px ${node.y}px` }} />
                  )}

                  {/* Внешнее кольцо при выделении */}
                  {isSelected && (
                    <circle cx={node.x} cy={node.y} r={node.size + 12} fill="none"
                      stroke={c.edge} strokeWidth="1.5" strokeDasharray="3,4" opacity="0.85" />
                  )}

                  {/* Тонкое внешнее свечение */}
                  <circle cx={node.x} cy={node.y} r={node.size + 2} fill="none"
                    stroke={c.edge} strokeWidth="1" strokeOpacity={isHovered || isSelected ? "0.7" : "0.25"}
                    style={{ filter: `drop-shadow(0 0 ${isHovered || isSelected ? 16 : 8}px ${c.glow})` }} />

                  {/* Основной круг */}
                  <circle
                    cx={node.x} cy={node.y} r={node.size}
                    fill={`url(#grad-${node.pillar})`}
                    stroke={c.edge}
                    strokeWidth={isSelected || isHovered ? 2 : 1.2}
                    className="cursor-grab transition-all"
                    style={{ filter: `drop-shadow(0 0 ${isHovered || isSelected ? 16 : 8}px ${c.glow})` }}
                    onMouseDown={(e) => handleMouseDown(e, node.id, 'drag')}
                    onMouseEnter={() => setHoveredNode(node.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={(e) => { e.stopPropagation(); setSelectedNode(node.id); setSelectedEdge(null); }}
                    onDoubleClick={(e) => { e.stopPropagation(); setEditingNode(node); }}
                  />

                  {/* Внутренний тонкий круг — серьёзный профессиональный вид */}
                  <circle cx={node.x} cy={node.y} r={node.size * 0.92} fill="none"
                    stroke={c.edge} strokeWidth="0.5" strokeOpacity="0.4" className="pointer-events-none" />

                  {/* Тонкий блик */}
                  <ellipse cx={node.x - node.size * 0.25} cy={node.y - node.size * 0.4}
                    rx={node.size * 0.35} ry={node.size * 0.12} fill="white" opacity="0.06"
                    className="pointer-events-none" />

                  {/* Бейдж важности */}
                  <g className="pointer-events-none">
                    <circle cx={node.x + node.size * 0.78} cy={node.y - node.size * 0.78} r="11"
                      fill="#000" stroke={c.edge} strokeWidth="1.2"
                      style={{ filter: `drop-shadow(0 0 6px ${c.glow})` }} />
                    <text x={node.x + node.size * 0.78} y={node.y - node.size * 0.78}
                      textAnchor="middle" dominantBaseline="central"
                      fill={c.edge} fontSize="11" fontWeight="700"
                      style={{ fontFamily: '"Oswald", sans-serif' }}>
                      {node.importance}
                    </text>
                  </g>

                  {/* Текст с поддержкой переноса строк */}
                  <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="central"
                    fill="white" className="pointer-events-none select-none"
                    style={{
                      fontFamily: '"Oswald", sans-serif',
                      fontSize: `${fontSize}px`,
                      letterSpacing: '0.01em',
                      textShadow: '0 2px 6px rgba(0,0,0,0.7)',
                    }}>
                    {lines.map((line, i) => (
                      <tspan key={i} x={node.x} dy={i === 0 ? -((lines.length - 1) * lineHeight) / 2 : lineHeight}>
                        {line}
                      </tspan>
                    ))}
                  </text>

                  {/* Кнопки */}
                  {isSelected && (
                    <>
                      <circle cx={node.x + node.size + 10} cy={node.y} r="9" fill="#E879F9" stroke="white" strokeWidth="1.5"
                        className="cursor-crosshair" onMouseDown={(e) => handleMouseDown(e, node.id, 'connect')}
                        style={{ filter: 'drop-shadow(0 0 6px rgba(232, 121, 249, 0.8))' }} />
                      <rect x={node.x + node.size * 0.7 - 6} y={node.y + node.size * 0.7 - 6} width="12" height="12" rx="2"
                        fill="#A855F7" stroke="white" strokeWidth="1.5"
                        className="cursor-nwse-resize" onMouseDown={(e) => handleMouseDown(e, node.id, 'resize')}
                        style={{ filter: 'drop-shadow(0 0 6px rgba(168, 85, 247, 0.8))' }} />
                    </>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Tooltip для связи при ховере */}
        {hoveredEdge && !selectedEdge && (() => {
          const from = getNodeById(hoveredEdge.from);
          const to = getNodeById(hoveredEdge.to);
          if (!from || !to) return null;
          const midX = (from.x + to.x) / 2 * zoom + pan.x;
          const midY = (from.y + to.y) / 2 * zoom + pan.y;
          return (
            <div className="absolute z-30 pointer-events-none bg-black/95 border border-purple-500/40 rounded-lg px-3 py-2 text-[11px] text-zinc-200 max-w-xs"
              style={{ left: midX, top: midY, transform: 'translate(-50%, -120%)', boxShadow: '0 0 20px rgba(168, 85, 247, 0.3)', fontFamily: '"Oswald", sans-serif' }}>
              <div className="text-[9px] tracking-wider uppercase text-purple-300 font-bold mb-1">
                {from.label.replace('\n', ' ')} → {to.label.replace('\n', ' ')}
              </div>
              <div className="text-zinc-200">{hoveredEdge.note || 'Связь'}</div>
            </div>
          );
        })()}

        {/* Панель деталей edge */}
        {selectedEdge && (() => {
          const from = getNodeById(selectedEdge.from);
          const to = getNodeById(selectedEdge.to);
          if (!from || !to) return null;
          return (
            <div className="absolute top-20 right-4 z-30 bg-black/95 backdrop-blur-xl rounded-2xl border border-purple-500/40 w-80 overflow-hidden flex flex-col animate-slide-in-r" style={{ boxShadow: '0 0 35px rgba(168, 85, 247, 0.25)' }}>
              <div className="px-5 py-3 border-b border-purple-500/20 flex items-center justify-between" style={{ background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, transparent 100%)' }}>
                <div className="flex items-center gap-2">
                  <Link2 size={14} className="text-purple-300" />
                  <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-purple-300">Связь</span>
                </div>
                <button onClick={() => setSelectedEdge(null)} className="p-1 hover:bg-white/10 rounded-lg text-zinc-400"><X size={16} /></button>
              </div>
              <div className="px-5 py-4 space-y-3">
                <div className="flex items-center gap-2 text-sm" style={{ fontFamily: '"Oswald", sans-serif' }}>
                  <div className="px-2 py-1 rounded-lg text-white text-xs" style={{ background: C[from.pillar].bg }}>{from.label.replace('\n', ' ')}</div>
                  <span className="text-purple-400">→</span>
                  <div className="px-2 py-1 rounded-lg text-white text-xs" style={{ background: C[to.pillar].bg }}>{to.label.replace('\n', ' ')}</div>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold mb-1.5">Комментарий</div>
                  <p className="text-sm text-zinc-200 leading-relaxed" style={{ fontFamily: '"Oswald", sans-serif' }}>{selectedEdge.note || 'Связь между узлами'}</p>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold mb-1.5">Сила связи</div>
                  <div className="h-2 bg-zinc-900 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${selectedEdge.s * 100}%`, background: `linear-gradient(90deg, ${C[from.pillar].bg}, ${C[to.pillar].bg})`, boxShadow: `0 0 8px ${C[from.pillar].glow}` }} />
                  </div>
                </div>
                <button onClick={() => deleteEdge(selectedEdge.from, selectedEdge.to)} className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-300 px-3 py-2 rounded-lg text-sm border border-red-500/30 transition-all">
                  <Trash2 size={14} /> Удалить связь
                </button>
              </div>
            </div>
          );
        })()}

        {/* Панель деталей узла */}
        {selectedNode && !editingNode && (() => {
          const node = getNodeById(selectedNode);
          if (!node) return null;
          const c = C[node.pillar];
          const desc = typeof node.description === 'string' ? { summary: node.description, points: [], kpi: '' } : (node.description || { summary: '', points: [], kpi: '' });

          return (
            <div className="absolute top-20 right-4 z-30 bg-black/95 backdrop-blur-xl rounded-2xl border w-96 max-h-[calc(100vh-120px)] overflow-hidden flex flex-col animate-slide-in-r" style={{ borderColor: c.edge + '40', boxShadow: `0 0 40px ${c.glow}` }}>
              <div className="px-5 py-4 border-b" style={{ borderColor: c.edge + '30', background: `linear-gradient(135deg, ${c.bg}20 0%, transparent 100%)` }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ background: c.bg, boxShadow: `0 0 8px ${c.glow}` }} />
                      <span className="text-[9px] tracking-[0.25em] uppercase font-bold" style={{ color: c.edge }}>
                        {PILLAR_NAMES[node.pillar]}
                      </span>
                    </div>
                    <h2 className="text-white leading-tight" style={{ fontFamily: '"Oswald", sans-serif', fontSize: '26px', letterSpacing: '0.01em' }}>
                      {node.label.replace('\n', ' ')}
                    </h2>
                  </div>
                  <button onClick={() => setSelectedNode(null)} className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-all">
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">
                {desc.summary && (
                  <div>
                    <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold mb-2">Суть</div>
                    <p className="text-zinc-200 text-[13px] leading-relaxed">{desc.summary}</p>
                  </div>
                )}

                {desc.points && desc.points.length > 0 && (
                  <div>
                    <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold mb-2">Ключевые моменты</div>
                    <div className="space-y-1.5">
                      {desc.points.map((p, i) => (
                        <div key={i} className="text-zinc-200 text-[12.5px] leading-snug pl-3 py-1 border-l-2" style={{ borderColor: c.bg }}>
                          {p}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {desc.kpi && (
                  <div className="rounded-xl p-3 border" style={{ background: `linear-gradient(135deg, ${c.bg}15 0%, transparent 100%)`, borderColor: c.edge + '40' }}>
                    <div className="text-[10px] tracking-[0.25em] uppercase font-bold mb-1 flex items-center gap-1" style={{ color: c.edge }}>
                      <Zap size={11} /> Ключевой эффект
                    </div>
                    <p className="text-[13px] font-medium text-white" style={{ fontFamily: '"Oswald", sans-serif' }}>{desc.kpi}</p>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold">Важность</span>
                    <span className="text-sm tabular-nums text-white" style={{ fontFamily: '"Oswald", sans-serif' }}>{node.importance}/10</span>
                  </div>
                  <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-purple-500/20">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${node.importance * 10}%`, background: `linear-gradient(90deg, ${c.bg}, ${c.edge})`, boxShadow: `0 0 8px ${c.glow}` }} />
                  </div>
                </div>

                <div>
                  <div className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold mb-2">
                    Связи ({edges.filter(e => e.from === node.id || e.to === node.id).length})
                  </div>
                  <div className="space-y-1 max-h-44 overflow-y-auto">
                    {edges.filter(e => e.from === node.id || e.to === node.id).map((e, i) => {
                      const other = getNodeById(e.from === node.id ? e.to : e.from);
                      if (!other) return null;
                      const oc = C[other.pillar];
                      return (
                        <button key={i} onClick={() => { setSelectedEdge(e); }} className="w-full text-left bg-zinc-900/50 hover:bg-purple-500/15 rounded-lg px-2.5 py-1.5 border border-purple-500/10 transition-all">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: oc.bg, boxShadow: `0 0 4px ${oc.glow}` }} />
                              <span className="text-zinc-300 truncate" style={{ fontFamily: '"Oswald", sans-serif' }}>{e.from === node.id ? '→' : '←'} {other.label.replace('\n', ' ')}</span>
                            </div>
                          </div>
                          {e.note && <div className="text-[10px] text-zinc-500 mt-0.5 ml-4 truncate">{e.note}</div>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 border-t flex gap-2" style={{ borderColor: c.edge + '20', background: 'rgba(0,0,0,0.5)' }}>
                <button onClick={() => setEditingNode(node)} className="flex-1 flex items-center justify-center gap-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 px-3 py-2 rounded-lg text-sm border border-purple-500/30 transition-all" style={{ fontFamily: '"Oswald", sans-serif' }}>
                  <Edit3 size={14} /> Редактировать
                </button>
                {node.id !== 'core' && (
                  <button onClick={() => deleteNode(node.id)} className="flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-2 rounded-lg border border-red-500/30 transition-all">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {/* Модалка редактирования */}
        {editingNode && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setEditingNode(null)}>
            <div className="bg-zinc-950 rounded-2xl border border-purple-500/30 w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()} style={{ boxShadow: '0 0 60px rgba(168, 85, 247, 0.3)' }}>
              <div className="px-5 py-4 border-b border-purple-500/20 flex items-center justify-between">
                <h2 className="text-white" style={{ fontFamily: '"Oswald", sans-serif', fontSize: '22px' }}>Редактирование</h2>
                <button onClick={() => setEditingNode(null)} className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400"><X size={18} /></button>
              </div>

              <div className="px-5 py-4 space-y-4 overflow-y-auto flex-1">
                <div>
                  <label className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold block mb-1.5">Название</label>
                  <input type="text" value={editingNode.label} onChange={(e) => setEditingNode({ ...editingNode, label: e.target.value })}
                    className="w-full bg-black border border-purple-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-400 transition-all" style={{ fontFamily: '"Oswald", sans-serif' }} />
                </div>

                <div>
                  <label className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold block mb-1.5">Столп</label>
                  <select value={editingNode.pillar} onChange={(e) => setEditingNode({ ...editingNode, pillar: e.target.value })}
                    className="w-full bg-black border border-purple-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-400 transition-all">
                    {Object.entries(PILLAR_NAMES).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold block mb-1.5">Суть</label>
                  <textarea value={(typeof editingNode.description === 'object' ? editingNode.description?.summary : editingNode.description) || ''}
                    onChange={(e) => {
                      const d = typeof editingNode.description === 'string' ? { summary: '', points: [], kpi: '' } : editingNode.description || { summary: '', points: [], kpi: '' };
                      setEditingNode({ ...editingNode, description: { ...d, summary: e.target.value } });
                    }} rows={3}
                    className="w-full bg-black border border-purple-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-400 transition-all resize-none" />
                </div>

                <div>
                  <label className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold block mb-1.5">Ключевые моменты (с новой строки)</label>
                  <textarea value={(typeof editingNode.description === 'object' && editingNode.description?.points) ? editingNode.description.points.join('\n') : ''}
                    onChange={(e) => {
                      const d = typeof editingNode.description === 'string' ? { summary: editingNode.description, points: [], kpi: '' } : editingNode.description || { summary: '', points: [], kpi: '' };
                      setEditingNode({ ...editingNode, description: { ...d, points: e.target.value.split('\n').filter(p => p.trim()) } });
                    }} rows={5}
                    className="w-full bg-black border border-purple-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-400 transition-all resize-none" />
                </div>

                <div>
                  <label className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold block mb-1.5">Ключевой эффект</label>
                  <input type="text" value={(typeof editingNode.description === 'object' && editingNode.description?.kpi) || ''}
                    onChange={(e) => {
                      const d = typeof editingNode.description === 'string' ? { summary: editingNode.description, points: [], kpi: '' } : editingNode.description || { summary: '', points: [], kpi: '' };
                      setEditingNode({ ...editingNode, description: { ...d, kpi: e.target.value } });
                    }}
                    className="w-full bg-black border border-purple-500/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-400 transition-all" />
                </div>

                <div>
                  <label className="text-[10px] tracking-[0.25em] uppercase text-purple-300 font-bold block mb-1.5">Важность: {editingNode.importance}/10</label>
                  <input type="range" min="1" max="10" value={editingNode.importance}
                    onChange={(e) => {
                      const imp = parseInt(e.target.value);
                      setEditingNode({ ...editingNode, importance: imp, size: 35 + imp * 5 });
                    }} className="w-full ofm-slider"
                    style={{ background: `linear-gradient(to right, #A855F7 0%, #C026D3 ${(editingNode.importance - 1) * 11.11}%, rgba(168, 85, 247, 0.15) ${(editingNode.importance - 1) * 11.11}%, rgba(168, 85, 247, 0.15) 100%)`, height: '5px', borderRadius: '999px', appearance: 'none' }} />
                </div>
              </div>

              <div className="px-5 py-3 border-t border-purple-500/20 flex gap-2 bg-black/40">
                <button onClick={() => { updateNode(editingNode.id, editingNode); setEditingNode(null); }}
                  className="flex-1 flex items-center justify-center gap-2 text-white px-4 py-2.5 rounded-lg text-sm transition-all"
                  style={{ background: 'linear-gradient(135deg, #A855F7 0%, #C026D3 100%)', boxShadow: '0 0 20px rgba(168, 85, 247, 0.4)', fontFamily: '"Oswald", sans-serif' }}>
                  <Save size={16} /> Сохранить
                </button>
                <button onClick={() => setEditingNode(null)}
                  className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-purple-500/20 rounded-lg text-sm transition-all" style={{ fontFamily: '"Oswald", sans-serif' }}>
                  Отмена
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Сайдбар */}
      <div className={`relative h-full bg-black/95 backdrop-blur-xl border-l border-purple-500/25 transition-all duration-300 ${sidebarOpen ? 'w-[420px]' : 'w-0'}`} style={{ boxShadow: sidebarOpen ? '-4px 0 40px rgba(168, 85, 247, 0.15)' : 'none' }}>
        {sidebarOpen && (
          <div className="h-full flex flex-col animate-slide-in-r">
            <div className="px-5 py-4 border-b border-purple-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #A855F7 0%, #C026D3 100%)', boxShadow: '0 0 18px rgba(168, 85, 247, 0.5)' }}>
                  <Calculator size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="text-white leading-tight" style={{ fontFamily: '"Oswald", sans-serif', fontSize: '18px' }}>
                    Калькулятор Профита
                  </h2>
                  <p className="text-purple-300/70 text-[10px] mt-0.5 tracking-[0.2em] uppercase font-semibold">Сухая математика</p>
                </div>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 transition-all">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <RevenueCalculator />
            </div>
          </div>
        )}
      </div>

      {!sidebarOpen && (
        <button onClick={() => setSidebarOpen(true)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-black/90 hover:bg-purple-500/20 border border-purple-500/40 rounded-l-xl px-3 py-4 transition-all flex flex-col items-center gap-2 text-purple-300"
          style={{ boxShadow: '0 0 20px rgba(168, 85, 247, 0.2)' }}>
          <Calculator size={18} />
          <span className="text-[10px] tracking-[0.25em] uppercase" style={{ writingMode: 'vertical-rl', fontFamily: '"Oswald", sans-serif' }}>Профит</span>
        </button>
      )}
    </div>
  );
}


