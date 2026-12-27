import festivalParadeImg from '../assets/images/activity_festival_parade.jpg';
import freezeDanceImg from '../assets/images/activity_freeze_dance.jpg';
import gulalSplashImg from '../assets/images/activity_gulal_splash.jpg';
import matkiPhodImg from '../assets/images/activity_matki_phod.jpg';
import treasureHuntImg from '../assets/images/activity_treasure_hunt.jpg';
import waterBalloonImg from '../assets/images/activity_water_balloon.jpg';
import festivalWorldImg from '../assets/images/festival_world_bg.jpg';
import rainbowSpiritImg from '../assets/images/rainbow_spirit.jpg';
import gujiyaTraditionsImg from '../assets/images/storybook_gujiya_traditions_1798370621160.jpg';
import holikaDahanImg from '../assets/images/storybook_holika_dahan_1798370619031.jpg';
import krishnaRadhaImg from '../assets/images/storybook_krishna_radha_1798370618993.jpg';
import naturalDyesImg from '../assets/images/storybook_natural_dyes_1798370621868.jpg';
import springPalashImg from '../assets/images/storybook_spring_palash_1798370620620.jpg';
import togethernessImg from '../assets/images/storybook_togetherness_1798370621606.jpg';
import welcomeHeroImg from '../assets/images/welcome_hero_bg.jpg';
import type { StorybookChapter, StorybookChapterId } from './types';

export const STORYBOOK_CHAPTERS: Record<StorybookChapterId, StorybookChapter> = {
  1: {
    id: 1,
    title: 'Why Do We Celebrate Holi?',
    subtitle: 'The Festival of Colours, Spring & New Beginnings',
    colourId: 'red',
    unlockActivityId: 'water-balloon',
    contextTag: 'Chapter 1 · Introduction to Holi',
    pages: [
      {
        heading: 'A Festival That Paints the Sky',
        paragraphs: [
          'Holi is a joyful Hindu spring festival celebrated across many parts of India and by communities around the world. It is often called the Festival of Colours because friends, families, and neighbours gather outdoors to play with bright powders called gulal, flower petals, music, and laughter.',
          'For centuries, Holi has marked the end of winter and the warm arrival of spring — a moment to step outside, greet one another kindly, and begin a new season with fresh energy.',
        ],
        highlightLabel: 'Cultural Fact',
        highlightText:
          'Holi usually takes place in March (or late February) on the full moon day called Phalguna Purnima, right as winter turns into spring across northern India.',
        image: welcomeHeroImg,
        imageAlt: 'Joyful Indian festival street filled with glowing lanterns, flower petals, and clouds of Holi colour',
        imageCaption: 'Neighbours gathering in sunlit streets to welcome spring with colour, flowers, and music.',
      },
      {
        heading: 'Spring, Renewal & Togetherness',
        paragraphs: [
          'Beyond throwing colours, Holi carries a deeper message of renewal, friendship, and togetherness. People visit relatives and neighbours, share traditional sweets, sing folk songs, and forgive old misunderstandings so everyone can enter the new season with a lighter heart.',
          'Across India, different communities celebrate Holi in their own special ways — some with joyful bonfires, some with dancing and folk songs, some with gentle flower petals, and some with playful community gatherings.',
        ],
        highlightLabel: 'Remember',
        highlightText:
          'There is no single way to celebrate Holi. Stories, songs, and customs vary beautifully from region to region and family to family.',
        image: festivalWorldImg,
        imageAlt: 'Illustrated Indian village square decorated with rangoli, torans, and smiling community members',
        imageCaption: 'Families and neighbours coming together across a lively village square decorated for spring.',
      },
      {
        heading: 'A Question for Our Next Chapter',
        paragraphs: [
          'If you ask grandparents in different parts of India why Holi is celebrated, you will hear several rich legends! Some tell stories of courage and goodness standing strong, while others celebrate playful friendship and devotion.',
          'Your first colour — RED — now glows across Rangverse. Turn ahead to Level 2 to discover the famous legend behind the evening bonfire known as Holika Dahan.',
        ],
        highlightLabel: 'Think About It',
        highlightText:
          'Why do so many people light a ceremonial bonfire the night before playing with colours? Finish Level 2 to uncover the legend of Prahlad and Holika!',
        image: holikaDahanImg,
        imageAlt: 'Traditional Indian illustration of a ceremonial Holika Dahan bonfire glowing at twilight with villagers praying around it',
        imageCaption: 'The evening bonfire of Holika Dahan precedes the colourful morning celebration — learn its legend next!',
      },
    ],
  },

  2: {
    id: 2,
    title: 'The Story of Prahlad and Holika',
    subtitle: 'A Hindu Mythological Legend of Courage & Goodness',
    colourId: 'orange',
    unlockActivityId: 'freeze-dance',
    contextTag: 'Chapter 2 · Hindu Mythological Legend',
    pages: [
      {
        heading: 'Prahlad, Holika and the Sacred Fire',
        paragraphs: [
          'According to a well-known Hindu mythological legend (a traditional story passed down through generations, not a verified historical event), a proud king named Hiranyakashipu demanded that everyone worship only him. Yet his gentle son Prahlad remained devoted to Lord Vishnu and stayed loyal to truth and kindness.',
          'In the legend, the king asked his sister Holika — said to possess a cloak protecting her from fire — to sit inside a blazing bonfire holding young Prahlad. As the flames rose high, Prahlad prayed calmly with folded hands. According to tradition, Holika’s protection vanished when used to harm the innocent, and Prahlad emerged completely safe while Holika perished.',
        ],
        highlightLabel: 'Good Over Evil',
        highlightText:
          'Shared in scriptures and oral storytelling, this Hindu mythological legend teaches that courage, devotion, and goodness endure while cruelty and pride fall away.',
        image: holikaDahanImg,
        imageAlt: 'Respectful traditional Indian storybook painting of young Prahlad praying peacefully inside the glowing bonfire surrounded by praying villagers',
        imageCaption: 'Young Prahlad sits peacefully with folded hands inside the flames while villagers pray respectfully around the bonfire.',
      },
      {
        heading: 'The Meaning of Holika Dahan',
        paragraphs: [
          'Communities remember this traditional story on the eve of Holi during Holika Dahan. Families gather beneath the evening sky around a ceremonial bonfire, offer prayers, sing traditional songs, and reflect on letting go of anger, jealousy, and unkind habits.',
          'The next morning opens in warmth, music, and colour! With ORANGE now restored across the village lanterns and marigold garlands, continue to Level 3 to explore the playful Braj tradition of Krishna and Radha.',
        ],
        highlightLabel: 'Key Takeaway',
        highlightText:
          'Holika Dahan symbolizes burning away negativity and welcoming hope, courage, and warmth into the new spring season.',
        image: freezeDanceImg,
        imageAlt: 'Warm golden lantern-lit Indian courtyard stage ready for evening community songs and storytelling',
        imageCaption: 'Warm evening lanterns, music, and storytelling bring communities together in hope and fellowship.',
      },
    ],
  },

  3: {
    id: 3,
    title: 'Krishna, Radha and the Colours',
    subtitle: 'A Beloved Religious & Cultural Tradition of Braj',
    colourId: 'yellow',
    unlockActivityId: 'matki-phod',
    contextTag: 'Chapter 3 · Braj Cultural Tradition',
    pages: [
      {
        heading: 'The Playful Story of Colours',
        paragraphs: [
          'In the Braj region of Uttar Pradesh — including Mathura, Vrindavan, Barsana, and Nandgaon — Holi is deeply connected to the religious and cultural traditions surrounding Lord Krishna and Radha.',
          'One beloved story tells how young Krishna playfully wondered why his skin was dark blue-grey while Radha had a fair complexion. His mother Yashoda smiled and suggested he dab bright colour on Radha’s face. In the tale, Radha and her friends laughingly joined in, filling the sunlit courtyard with soft gulal, flower petals, and joy.',
        ],
        highlightLabel: 'Cultural Context',
        highlightText:
          'The stories of Krishna and Radha are cherished religious and cultural traditions celebrated through Braj folk songs (Hori), bansuri flute music, and painting.',
        image: krishnaRadhaImg,
        imageAlt: 'Traditional Indian storybook illustration of Krishna with peacock feather crown and flute playfully sharing pink gulal with Radha in a sunlit Braj courtyard',
        imageCaption: 'Krishna and Radha joyfully share gulal beneath blooming kadamba trees alongside laughing village friends.',
      },
      {
        heading: 'Braj Childhood Tales & Village Joy',
        paragraphs: [
          'Stories of young Krishna growing up in Braj are filled with music, laughter, and playful village memories — including hanging clay pots (matkis) filled with butter and curds hung high across sunlit archways.',
          'Just as those tales celebrate curiosity and friendship, people in Braj keep their storytelling alive through folk verses, art, and community gatherings each spring.',
        ],
        highlightLabel: 'Music of Braj',
        highlightText:
          'Traditional Braj Holi songs blend warm bansuri flute melodies, steady dholak rhythms, manjira bells, and joyful group hand claps.',
        image: matkiPhodImg,
        imageAlt: 'Sunlit carved Indian haveli archway with hanging earthen matki pots and marigold garlands',
        imageCaption: 'Carved haveli archways and earthen clay pots recall the playful folk setting of Braj.',
      },
      {
        heading: 'How Braj Celebrates Today',
        paragraphs: [
          'Each spring, Braj hosts lively gatherings where neighbours and visitors share gulal, listen to traditional Hori music, and celebrate in sunlit temple courtyards and bustling bazaar lanes.',
          'With YELLOW sunlight now shining across Rangverse, unlock Level 4 to discover how Holi welcomes nature’s great spring awakening!',
        ],
        highlightLabel: 'Next Adventure',
        highlightText:
          'Holi is tied not only to stories of faith and friendship, but also to blooming trees and changing seasons. Explore spring renewal in Chapter 4!',
        image: gulalSplashImg,
        imageAlt: 'Vibrant clouds of Holi gulal drifting along a sunlit decorated Indian bazaar street',
        imageCaption: 'Clouds of bright gulal drift through bustling sunlit lanes as spring celebrations fill the air.',
      },
    ],
  },

  4: {
    id: 4,
    title: 'Holi and the Arrival of Spring',
    subtitle: 'Nature, Palash Blossoms & Harvest Renewal',
    colourId: 'green',
    unlockActivityId: 'treasure-hunt',
    contextTag: 'Chapter 4 · Nature & Seasons',
    pages: [
      {
        heading: 'Saying Goodbye to Winter',
        paragraphs: [
          'Across northern India, the arrival of Holi signals that cool winter mornings are giving way to longer, brighter, sunnier spring days. Bare branches sprout fresh green leaves, marigold beds bloom, and majestic palash (tesu / flame-of-the-forest) trees burst into fiery orange-red flowers.',
          'As the countryside transforms from muted winter mist into vibrant colour, families carry woven baskets of seasonal flowers to prepare for the joyful spring festival.',
        ],
        highlightLabel: 'Seasonal Transformation',
        highlightText:
          'The blooming palash (tesu) tree is widely called the “Flame of the Forest” because its glowing orange blossoms brighten Indian landscapes right before Holi.',
        image: springPalashImg,
        imageAlt: 'Storybook landscape showing the transition from cool misty winter on the left to golden sunlit spring with fiery orange palash trees, lush greenery, marigolds, and villagers carrying flower baskets',
        imageCaption: 'Cool winter gives way to sunlit spring as fiery palash trees bloom and villagers gather fresh flowers.',
      },
      {
        heading: 'Natural Colours & Harvest Gifts',
        paragraphs: [
          'Historically, many natural Holi powders were lovingly prepared at home from flowers, leaves, and kitchen ingredients. Palash (tesu) petals created bright saffron-orange, golden turmeric yielded warm yellow, sliced beetroot gave deep magenta-pink, and crushed marigold petals and neem leaves added sunny gold and fresh green tones.',
          'For many farming communities, Holi also coincides with the ripening of winter (rabi) crops such as golden wheat, barley, and mustard — making gratitude for a good harvest an important part of the season.',
        ],
        highlightLabel: 'Natural Dyes',
        highlightText:
          'Traditional natural Holi dyes use gentle ingredients like palash blossoms, turmeric, beetroot, marigold petals, and green leaves ground with a stone mortar and pestle.',
        image: naturalDyesImg,
        imageAlt: 'Detailed overhead Indian storybook illustration of palash blossoms, yellow turmeric powder, sliced beetroot, marigold petals, neem leaves, stone mortar and pestle, herbal gulal bowls, and golden wheat ears',
        imageCaption: 'Palash blossoms, turmeric, beetroot, marigold petals, and neem leaves prepared alongside harvested wheat ears.',
      },
      {
        heading: 'Fresh Beginnings for Everyone',
        paragraphs: [
          'Just as trees shed old winter leaves to welcome fresh tender green growth, Holi invites people to pause, notice the beauty of the changing earth, and step into spring with optimism, kindness, and gratitude.',
          'GREEN now flourishes across every tree and garden vine in Rangverse! Advance to Level 5 to explore the iconic bonfires, colours, music, and foods of Holi.',
        ],
        highlightLabel: 'Reflection',
        highlightText:
          'Which signs of spring appear where you live — warmer sunlight, tender new leaves, blooming flowers, or returning birds?',
        image: treasureHuntImg,
        imageAlt: 'Fresh green Indian village garden glowing with spring sunbeams, blooming flowers, and mango trees',
        imageCaption: 'Fresh green foliage and sunlit blossoms mark a hopeful beginning for the new season.',
      },
    ],
  },

  5: {
    id: 5,
    title: 'The Traditions of Holi',
    subtitle: 'Bonfires, Colours, Music & Festive Foods',
    colourId: 'blue',
    unlockActivityId: 'gulal-splash',
    contextTag: 'Chapter 5 · Customs & Celebrations',
    pages: [
      {
        heading: 'Two Festive Days: Bonfire & Colour',
        paragraphs: [
          'In many parts of India, Holi unfolds over two memorable occasions. The evening begins with Holika Dahan, when families gather around a ceremonial bonfire with songs and prayers reflecting on goodness and renewal.',
          'The following day is widely known as Rangwali Holi (or Dhulandi in several regions) — the joyful daytime celebration filled with colours, friendly visits, and laughter.',
        ],
        highlightLabel: 'Two Moments',
        highlightText:
          'Holika Dahan brings quiet community reflection around the evening fire, while Rangwali Holi bursts into daytime joy with colours, music, and shared greetings.',
        image: holikaDahanImg,
        imageAlt: 'Traditional ceremonial Holika Dahan bonfire glowing warm amber in a village square at twilight',
        imageCaption: 'Holika Dahan opens the festival on the evening before Rangwali Holi.',
      },
      {
        heading: 'Gulal, Water & Pichkaris',
        paragraphs: [
          'During Rangwali Holi, people gently apply dry coloured powder called gulal to cheeks and foreheads as a greeting of joy. In many neighbourhoods, children also love playing with cool water splashes and decorative water sprayers called pichkaris.',
          'Today, many families choose skin-safe, plant-based herbal powders and use water thoughtfully so everyone — and nature — can celebrate comfortably.',
        ],
        highlightLabel: 'Eco-Friendly Tip',
        highlightText:
          'Natural flower-based gulal washes off easily, feels gentle on skin and eyes, and keeps festival play safe for pets, gardens, and waterways.',
        image: waterBalloonImg,
        imageAlt: 'Playful splash of bright water and Holi colours around a sunlit village courtyard fountain',
        imageCaption: 'Cool water splashes and pichkaris are favourite daytime games for many children.',
      },
      {
        heading: 'Music, Dance & Gujiya Sweets',
        paragraphs: [
          'Music and delicious food bring every courtyard to life! Dholak drums, clapping, and regional folk songs invite grandparents, parents, and children to dance together beneath marigold torans.',
          'Kitchens fill with warm festive aromas — especially gujiya, a golden crescent pastry stuffed with khoya (milk solids), dry fruits, and coconut, often enjoyed alongside chilled saffron-almond thandai (non-intoxicating). Remember, recipes and customs vary delightfully from region to region!',
        ],
        highlightLabel: 'Tradition Spotlight',
        highlightText:
          'Alongside gujiya and thandai, many families serve savoury mathri, dahi bhalla, or sweet malpua as neighbours drop in to wish one another Happy Holi.',
        image: gujiyaTraditionsImg,
        imageAlt: 'Indian storybook illustration showing a brass platter of golden gujiya pastries, clay cups of thandai, gulal bowls, a decorated brass pichkari, and a joyful family playing dholak and dancing',
        imageCaption: 'Golden gujiya, thandai, bowls of gulal, a brass pichkari, and family music bring Holi traditions to life.',
      },
    ],
  },

  6: {
    id: 6,
    title: 'Different Ways India Celebrates Holi',
    subtitle: 'Four Authentic Regional Spring Traditions',
    colourId: 'indigo',
    unlockActivityId: 'rangoli-creator',
    contextTag: 'Chapter 6 · Regional Diversity',
    pages: [
      {
        heading: 'Lathmar Holi — Barsana, Uttar Pradesh',
        paragraphs: [
          'Lathmar Holi is a famous spring celebration associated with the neighbouring towns of Barsana and Nandgaon in Uttar Pradesh. Held in the days leading up to the main day of Holi, it draws on regional folk songs, storytelling, and devotional traditions surrounding Radha and Krishna.',
          'Barsana and Nandgaon hold their festive gatherings in the days leading up to the main day of Holi, bringing communities together around traditional Hori music amidst clouds of bright pink and rose gulal.',
        ],
        highlightLabel: 'Important Note',
        highlightText:
          'The seven interactive mini-games inside Rangverse are playful fictional activities created for fun — they are NOT meant to portray authentic regional rituals like Lathmar Holi.',
        image:
          'https://upload.wikimedia.org/wikipedia/commons/b/bd/Famous_Lathmar_Holi_of_Barsana_and_Nandgaon.jpg',
        imageAlt: 'Participants celebrating traditional Lathmar Holi associated with Barsana and Nandgaon amidst pink gulal clouds',
        imageCaption: 'Lathmar Holi celebration associated with Barsana and Nandgaon, Uttar Pradesh.',
        imageCredit: {
          photographer: 'Naman990',
          sourceName: 'Wikimedia Commons',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Famous_Lathmar_Holi_of_Barsana_and_Nandgaon.jpg',
          licenseLabel: 'CC BY-SA 4.0',
        },
        discoveryId: 'lathmar-holi',
        quiz: {
          question: 'Which two towns in Uttar Pradesh are famously associated with Lathmar Holi?',
          options: ['Barsana and Nandgaon', 'Jaipur and Udaipur', 'Shantiniketan and Kolkata'],
          correctIndex: 0,
          explanation:
            'Lathmar Holi is celebrated in the twin towns of Barsana and Nandgaon and draws on regional Radha-Krishna folklore.',
        },
      },
      {
        heading: 'Basanta Utsav — Shantiniketan, West Bengal',
        paragraphs: [
          'Basanta Utsav (meaning “Spring Festival”) is closely associated with Shantiniketan in West Bengal. Poet and Nobel laureate Rabindranath Tagore helped shape this graceful cultural gathering at Visva-Bharati, blending poetry, Rabindra Sangeet songs, dance, and gentle natural spring colours.',
          'Participants often wear yellow and golden attire decorated with seasonal spring flowers like palash, echoing the blooming trees on campus.',
        ],
        highlightLabel: 'Regional Distinction',
        highlightText:
          'Unlike boisterous street water play, Basanta Utsav emphasizes literary beauty, choreographed music, dance, and welcoming spring with serene artistic joy.',
        image:
          'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Basantotsav.jpg/960px-Basantotsav.jpg',
        imageAlt: 'Basanta Utsav spring festival gathering in Santiniketan, West Bengal with participants dressed in yellow celebrating with music and dance',
        imageCaption: 'Basanta Utsav celebrations in Santiniketan, West Bengal.',
        imageCredit: {
          photographer: 'Tushar Baran Sinha',
          sourceName: 'Wikimedia Commons',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Basantotsav.jpg',
          licenseLabel: 'CC BY-SA 4.0',
        },
        discoveryId: 'basanta-utsav',
        quiz: {
          question: 'Which renowned poet is closely associated with establishing Basanta Utsav in Shantiniketan?',
          options: ['Premchand', 'Rabindranath Tagore', 'Bankim Chandra Chattopadhyay'],
          correctIndex: 1,
          explanation:
            'Rabindranath Tagore introduced the cultural spring festival tradition at Shantiniketan celebrating poetry, music, dance, and colour.',
        },
      },
      {
        heading: 'Yaosang & Thabal Chongba — Manipur',
        paragraphs: [
          'In Manipur, the vibrant multi-day spring festival of Yaosang begins around the full moon of the lunar month Lamda. Neighbourhoods organize community sports, songs, festive meals, and musical gatherings across towns and villages.',
          'A cherished highlight is Thabal Chongba — roughly translated as “dancing in the moonlight” — reflecting how people traditionally gather in an outdoor circle under the evening sky.',
        ],
        highlightLabel: 'Cultural Highlight',
        highlightText:
          'Yaosang celebrates community energy and togetherness through athletics, evening songs, and the graceful Thabal Chongba circle dance.',
        image:
          'https://upload.wikimedia.org/wikipedia/commons/5/5e/Thabal_Chongba_Imphal_image.jpg',
        imageAlt: 'Evening Thabal Chongba traditional circle dance performed under festival lights in Imphal, Manipur',
        imageCaption: 'Thabal Chongba traditional group dance in Imphal, Manipur.',
        imageCredit: {
          photographer: 'Titodutta',
          sourceName: 'Wikimedia Commons',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Thabal_Chongba_Imphal_image.jpg',
          licenseLabel: 'CC0 1.0 Public Domain',
        },
        discoveryId: 'yaosang',
        quiz: {
          question: 'What is the traditional group dance associated with the Yaosang festival in Manipur?',
          options: ['Garba', 'Thabal Chongba', 'Bhangra'],
          correctIndex: 1,
          explanation:
            'Thabal Chongba is a beloved Manipuri group dance closely tied to Yaosang celebrations.',
        },
      },
      {
        heading: 'Phoolon Wali Holi — Vrindavan, Uttar Pradesh',
        paragraphs: [
          'Phoolon Wali Holi — the “Holi of Flowers” — is a gentle, fragrant celebration associated with Vrindavan in Uttar Pradesh, notably observed in temple courtyards such as Banke Bihari Temple where fresh flower petals are showered instead of coloured powders or water.',
          'Not every Holi celebration across India uses flowers — different regions celebrate spring uniquely with folk music, bonfires, sports, dances, or dry gulal. With INDIGO now glowing across Rangverse, only Level 7 remains!',
        ],
        highlightLabel: 'Regional Variety',
        highlightText:
          'Every region in India brings its own music, attire, flowers, and customs to spring. Complete Level 7 next to read Chapter 7 and restore the full rainbow!',
        image:
          'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Flowers_Holi_Celebration.jpg/960px-Flowers_Holi_Celebration.jpg',
        imageAlt: 'Fragrant marigold and rose petals showered inside Banke Bihari Temple during Phoolon Wali Holi in Vrindavan',
        imageCaption: 'Flower petal celebration at Banke Bihari Temple, Vrindavan, Uttar Pradesh.',
        imageCredit: {
          photographer: 'Saxenation',
          sourceName: 'Wikimedia Commons',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Flowers_Holi_Celebration.jpg',
          licenseLabel: 'CC BY-SA 4.0',
        },
        discoveryId: 'phoolon-wali-holi',
        quiz: {
          question: 'What is primarily showered during Phoolon Wali Holi in Vrindavan?',
          options: ['Coloured paper lanterns', 'Fresh flower petals', 'Wooden spinning tops'],
          correctIndex: 1,
          explanation:
            'Phoolon Wali Holi celebrates spring with fragrant showers of fresh flower petals.',
        },
      },
    ],
  },

  7: {
    id: 7,
    title: 'The Meaning of Holi: Love, Renewal and Togetherness',
    subtitle: 'Celebrating With Kindness, Respect & Joy',
    colourId: 'violet',
    unlockActivityId: 'festival-parade',
    contextTag: 'Chapter 7 · Grand Conclusion',
    pages: [
      {
        heading: 'Togetherness Beyond Every Colour',
        paragraphs: [
          'You have restored all seven colours of Rangverse — from Red all the way to Violet! Looking back across your journey, you have seen that Holi is far more than tossing colour powder.',
          'At its heart, Holi brings grandparents, parents, children, and neighbours into the same warm space to share sweets, offer gentle greetings of gulal, hug old friends, and celebrate belonging together.',
        ],
        highlightLabel: 'Shared Spirit',
        highlightText:
          'Across religious legends, Braj folk songs, harvest seasons, and regional dances, Holi celebrates love, renewal, kindness, and shared joy.',
        image: togethernessImg,
        imageAlt: 'Heartwarming Indian storybook illustration of multi-generational families hugging, sharing sweets, and gently applying gulal in a sunlit village square beneath a seven-colour rainbow',
        imageCaption: 'Generations gather together to share sweets, kindness, and colour beneath the restored rainbow.',
      },
      {
        heading: 'Celebrating Respectfully & Safely',
        paragraphs: [
          'The best festival memories are the ones where everyone feels welcome, comfortable, and safe. Celebrating respectfully means always asking permission before applying colour, choosing gentle natural powders, protecting eyes and skin, caring for animals, and using water thoughtfully.',
          'Respecting people who prefer to celebrate with flowers, music, food, or simply warm wishes keeps Holi joyful for every member of the community.',
        ],
        highlightLabel: 'Safe & Kind Holi',
        highlightText:
          'Ask before applying colour, choose eco-friendly natural gulal, stay hydrated, and look out for younger children, elders, and neighbourhood animals.',
        image: rainbowSpiritImg,
        imageAlt: 'Radiant colourful festival spirit glowing gently with rainbow light',
        imageCaption: 'When kindness and respect guide the celebration, every colour shines brighter for everyone.',
      },
      {
        heading: 'Every Colour Has a Story',
        paragraphs: [
          'Through seven levels and seven storybook chapters, you brought back the rainbow and explored the many cultural, mythological, seasonal, and regional meanings woven into Holi.',
          'Thank you for exploring Rangverse with curiosity and heart. Press Continue to enter the Grand Final Rainbow Celebration — and remember you can revisit any level or storybook chapter whenever you wish!',
        ],
        highlightLabel: 'Journey Complete',
        highlightText:
          'All 7 levels, all 7 rainbow colours, and all 7 cultural storybook chapters are now complete.',
        closingQuote:
          'Every colour has a story. Every tradition has a meaning. Together, they make Holi a celebration of life.',
        image: festivalParadeImg,
        imageAlt: 'Grand sunlit Indian Holi festival boulevard glowing with full rainbow colours, lanterns, and cheering crowds',
        imageCaption: 'The entire festival village celebrates together as all seven rainbow colours shine once again!',
      },
    ],
  },
};
