/**
 * Generator konten dummy Destinesia — deterministik (hash slug) agar seeding idempotent.
 * Menghasilkan: entri destinasi lengkap bilingual, artikel, dan review.
 */

export const slugify = (text) =>
  String(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Hash FNV-1a sederhana → integer deterministik. */
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const pick = (arr, h) => arr[(h >>> 0) % arr.length];

export const picsum = (seed, w = 1200, h = 800) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;

/* ============================================================
 * Template per kategori
 * ============================================================ */
const T = {
  pantai: {
    short: {
      id: 'Pantai memukau dengan panorama laut yang jernih di {regency}.',
      en: 'A stunning beach with crystal-clear sea views in {regency}.',
    },
    desc: {
      id: '{name} adalah salah satu pantai andalan {province}. Hamparan pasirnya yang luas berpadu dengan air laut jernih bergradasi biru-kehijauan, menjadikannya lokasi favorit untuk berenang, bersantai, dan berburu foto. Saat sore, langit di ufuk barat berubah keemasan — momen matahari terbenam yang selalu dinanti pengunjung.\n\nKawasan pantai dikelola warga bersama pemerintah daerah dengan fasilitas yang terus berkembang. Deretan warung menyajikan kelapa muda dan olahan laut segar, sementara area teduh di bawah pepohonan cocok untuk piknik keluarga.',
      en: '{name} is one of the flagship beaches of {province}. Its wide sands meet clear turquoise waters, making it a favorite spot for swimming, relaxing, and photography. In the late afternoon the western horizon turns golden — a sunset moment visitors always wait for.\n\nThe beach is managed by locals together with the regional government, with steadily improving facilities. Rows of stalls serve fresh coconuts and seafood, while shaded areas under the trees are perfect for family picnics.',
    },
    history: {
      id: 'Kawasan {name} awalnya merupakan wilayah nelayan tradisional yang mulai dikembangkan sebagai destinasi wisata dan kini menjadi salah satu ikon pesisir {province}.',
      en: 'The {name} area began as a traditional fishing ground before being developed into a destination, and is now one of the coastal icons of {province}.',
    },
    tags: ['pantai', 'sunset', 'snorkeling', 'keluarga'],
    facilities: ['parkir', 'toilet', 'warung', 'gazebo', 'spot-foto', 'penyewaan-alat'],
    activities: [
      { id: 'Berenang dan bermain pasir', en: 'Swimming and playing in the sand' },
      { id: 'Snorkeling di titik karang dangkal', en: 'Snorkeling over shallow reefs' },
      { id: 'Berburu foto matahari terbenam', en: 'Hunting for sunset photos' },
      { id: 'Menyewa perahu nelayan berkeliling', en: 'Renting a fishing boat to cruise around' },
    ],
    tips: [
      { id: 'Datang sebelum pukul 10 pagi agar belum terlalu panas dan ramai.', en: 'Arrive before 10 AM to beat the heat and the crowds.' },
      { id: 'Bawa pelindung matahari: topi, kacamata, dan tabir surya.', en: 'Bring sun protection: hat, sunglasses, and sunscreen.' },
      { id: 'Periksa jadwal pasang-surut sebelum berenang.', en: 'Check the tide schedule before swimming.' },
    ],
    best: { id: 'April–Oktober (musim kemarau), terutama sore hari menjelang matahari terbenam.', en: 'April–October (dry season), especially late afternoon before sunset.' },
    price: [5000, 25000],
    hours: { open: '06:00', close: '18:00' },
  },
  gunung: {
    short: {
      id: 'Gunung dengan jalur pendakian dan panorama spektakuler di {regency}.',
      en: 'A mountain with hiking trails and spectacular panoramas in {regency}.',
    },
    desc: {
      id: '{name} menjadi magnet bagi para pendaki dan pencinta alam di {province}. Jalur pendakiannya melewati hutan tropis, padang rumput, dan punggungan dengan pemandangan lepas. Dari ketinggian, hamparan awan dan siluet pegunungan menciptakan lanskap yang sulit dilupakan, terutama saat matahari terbit.\n\nPengelola menyediakan pos pendakian, jasa pemandu, serta area perkemahan. Pendaki pemula disarankan mengambil rute reguler bersama pemandu berlisensi demi keselamatan.',
      en: '{name} is a magnet for hikers and nature lovers in {province}. Its trails pass tropical forest, grasslands, and open ridgelines. From the summit, seas of clouds and mountain silhouettes create an unforgettable landscape, especially at sunrise.\n\nManagement provides basecamps, guide services, and camping grounds. Beginners are advised to take the regular route with a licensed guide for safety.',
    },
    history: {
      id: '{name} sejak lama dihormati masyarakat sekitar dan menyimpan berbagai cerita rakyat; kini menjadi tujuan pendakian populer di {province}.',
      en: '{name} has long been revered by local communities and holds many folk tales; today it is a popular climbing destination in {province}.',
    },
    tags: ['gunung', 'pendakian', 'sunrise', 'camping'],
    facilities: ['parkir', 'toilet', 'warung', 'pemandu', 'area-camping', 'p3k'],
    activities: [
      { id: 'Mendaki ke puncak untuk berburu matahari terbit', en: 'Hiking to the summit for sunrise' },
      { id: 'Berkemah di area yang telah ditentukan', en: 'Camping at designated grounds' },
      { id: 'Fotografi lanskap pegunungan', en: 'Mountain landscape photography' },
      { id: 'Mengamati flora dan fauna khas', en: 'Observing native flora and fauna' },
    ],
    tips: [
      { id: 'Cek prakiraan cuaca dan hindari mendaki saat musim hujan puncak.', en: 'Check the forecast and avoid climbing during peak rainy season.' },
      { id: 'Gunakan alas kaki khusus trekking dan bawa jaket hangat.', en: 'Wear proper trekking shoes and bring a warm jacket.' },
      { id: 'Daftar di pos pendakian dan gunakan jasa pemandu lokal.', en: 'Register at the basecamp and hire a local guide.' },
    ],
    best: { id: 'Mei–September saat musim kemarau; berangkat dini hari untuk sunrise.', en: 'May–September in the dry season; start before dawn for sunrise.' },
    price: [15000, 50000],
    hours: { open: '00:00', close: '23:59' },
  },
  'air-terjun': {
    short: {
      id: 'Air terjun alami dengan kolam jernih yang menyegarkan di {regency}.',
      en: 'A natural waterfall with refreshing clear pools in {regency}.',
    },
    desc: {
      id: '{name} menyuguhkan tirai air yang jatuh di antara tebing dan rimbunnya vegetasi tropis {province}. Suara gemuruh air, udara sejuk, dan kolam alami di bawahnya menjadikan tempat ini pelarian sempurna dari hiruk-pikuk kota.\n\nUntuk mencapainya, pengunjung menyusuri jalur trekking ringan melewati perkebunan dan hutan. Perjalanan tersebut justru menjadi bagian dari pengalaman yang menyenangkan.',
      en: '{name} presents a curtain of water falling between cliffs and the lush tropical vegetation of {province}. The roar of the water, cool air, and natural plunge pool make it a perfect escape from the city bustle.\n\nVisitors reach it via a light trek through plantations and forest — a journey that becomes part of the fun.',
    },
    history: {
      id: 'Air terjun ini telah lama dikenal warga sekitar sebagai sumber air dan tempat istirahat, sebelum populer sebagai destinasi wisata alam {province}.',
      en: 'Long known by locals as a water source and resting spot, it later became a popular nature destination in {province}.',
    },
    tags: ['air terjun', 'trekking', 'alam', 'berenang'],
    facilities: ['parkir', 'toilet', 'warung', 'gazebo', 'spot-foto'],
    activities: [
      { id: 'Berenang atau bermain air di kolam alami', en: 'Swimming or splashing in the natural pool' },
      { id: 'Trekking ringan menyusuri hutan', en: 'Light trekking through the forest' },
      { id: 'Fotografi slow-speed aliran air', en: 'Slow-shutter photography of the falls' },
    ],
    tips: [
      { id: 'Kenakan sandal/sepatu anti selip karena jalur bisa licin.', en: 'Wear non-slip footwear as trails can be slippery.' },
      { id: 'Bawa pakaian ganti dan dry bag untuk barang elektronik.', en: 'Bring a change of clothes and a dry bag for electronics.' },
      { id: 'Hindari berkunjung setelah hujan deras — debit air bisa berbahaya.', en: 'Avoid visiting after heavy rain — the flow can be dangerous.' },
    ],
    best: { id: 'Musim kemarau (April–Oktober) saat debit stabil dan air jernih.', en: 'Dry season (April–October) when the flow is stable and clear.' },
    price: [5000, 20000],
    hours: { open: '07:00', close: '17:00' },
  },
  danau: {
    short: {
      id: 'Danau tenang berlatar perbukitan dengan udara sejuk di {regency}.',
      en: 'A tranquil lake framed by hills and cool air in {regency}.',
    },
    desc: {
      id: '{name} memikat dengan permukaan air yang tenang memantulkan langit dan perbukitan di sekelilingnya. Kabut tipis kerap menyelimuti permukaan danau di pagi hari, menciptakan suasana magis yang memanjakan mata.\n\nAktivitas favorit di sini antara lain berperahu, memancing, dan menikmati kuliner khas {province} di warung tepi danau. Jalur setapak di pinggiran danau cocok untuk berjalan santai maupun bersepeda.',
      en: '{name} charms visitors with calm waters mirroring the sky and surrounding hills. A thin mist often blankets the lake in the morning, creating a magical atmosphere.\n\nFavorite activities include boating, fishing, and sampling {province} cuisine at lakeside stalls. The waterside paths are great for strolling or cycling.',
    },
    history: {
      id: '{name} terbentuk melalui proses alam ribuan tahun dan menjadi sumber kehidupan masyarakat sekitar, sebelum berkembang sebagai destinasi wisata {province}.',
      en: '{name} was formed by natural processes over millennia and sustains surrounding communities, later developing into a tourism destination of {province}.',
    },
    tags: ['danau', 'perahu', 'alam', 'kuliner'],
    facilities: ['parkir', 'toilet', 'warung', 'gazebo', 'dermaga', 'spot-foto'],
    activities: [
      { id: 'Naik perahu berkeliling danau', en: 'Boating around the lake' },
      { id: 'Memancing dari dermaga', en: 'Fishing from the pier' },
      { id: 'Menikmati kuliner tepi danau', en: 'Enjoying lakeside culinary treats' },
      { id: 'Bersepeda menyusuri jalur pinggir danau', en: 'Cycling the lakeside paths' },
    ],
    tips: [
      { id: 'Datang pagi hari untuk menikmati kabut dan air yang paling tenang.', en: 'Come in the morning for the mist and the calmest water.' },
      { id: 'Gunakan pelampung saat naik perahu.', en: 'Wear a life vest when boating.' },
      { id: 'Bawa jaket — udara di sekitar danau cukup sejuk.', en: 'Bring a jacket — the air around the lake is quite cool.' },
    ],
    best: { id: 'Sepanjang tahun; pagi hari pukul 06:00–09:00 adalah waktu terbaik.', en: 'Year-round; mornings between 6–9 AM are best.' },
    price: [5000, 20000],
    hours: { open: '06:00', close: '18:00' },
  },
  pulau: {
    short: {
      id: 'Pulau eksotis dengan laut jernih dan terumbu karang di {regency}.',
      en: 'An exotic island with clear seas and coral reefs in {regency}.',
    },
    desc: {
      id: '{name} adalah permata bahari {province}. Airnya sebening kristal dengan gradasi biru-toska, mengelilingi pantai pasir putih dan terumbu karang yang sehat. Penyelam dan penikmat snorkeling akan dimanjakan oleh keanekaragaman biota laut di sekitarnya.\n\nPerjalanan menuju pulau menggunakan perahu menjadi pengalaman tersendiri. Beberapa titik menyediakan penginapan sederhana hingga resor untuk yang ingin bermalam menikmati langit penuh bintang.',
      en: '{name} is a marine gem of {province}. Crystal-clear turquoise waters surround white-sand shores and healthy coral reefs, pampering divers and snorkelers with rich marine life.\n\nThe boat trip to the island is an experience of its own. Some spots offer simple stays to resorts for those wanting a night under the stars.',
    },
    history: {
      id: 'Pulau ini dulunya persinggahan nelayan setempat dan kini berkembang menjadi destinasi bahari kebanggaan {province}.',
      en: 'Once a stopover for local fishermen, the island has grown into a marine destination {province} is proud of.',
    },
    tags: ['pulau', 'snorkeling', 'diving', 'island hopping'],
    facilities: ['dermaga', 'toilet', 'warung', 'penginapan', 'penyewaan-alat', 'spot-foto'],
    activities: [
      { id: 'Snorkeling dan diving di spot terumbu karang', en: 'Snorkeling and diving at reef spots' },
      { id: 'Island hopping ke pulau-pulau sekitar', en: 'Island hopping to nearby isles' },
      { id: 'Berjemur dan bersantai di pantai pasir putih', en: 'Sunbathing on white-sand beaches' },
      { id: 'Menyaksikan matahari terbit dan terbenam dari dermaga', en: 'Watching sunrise and sunset from the pier' },
    ],
    tips: [
      { id: 'Pesan perahu penyeberangan sehari sebelumnya saat musim ramai.', en: 'Book the crossing boat a day ahead in high season.' },
      { id: 'Bawa uang tunai — sinyal dan ATM terbatas di pulau.', en: 'Bring cash — signal and ATMs are limited on the island.' },
      { id: 'Jaga terumbu karang: jangan menginjak atau menyentuhnya.', en: 'Protect the reefs: never step on or touch the corals.' },
    ],
    best: { id: 'April–November saat laut tenang dan jarak pandang bawah air terbaik.', en: 'April–November when seas are calm and underwater visibility is best.' },
    price: [10000, 50000],
    hours: { open: '06:00', close: '18:00' },
  },
  'wisata-alam': {
    short: {
      id: 'Bentang alam menawan untuk healing dan fotografi di {regency}.',
      en: 'A captivating landscape for relaxation and photography in {regency}.',
    },
    desc: {
      id: '{name} menawarkan lanskap alam {province} yang masih asri — perpaduan perbukitan, lembah, dan udara segar yang memulihkan energi. Titik-titik pandangnya menyuguhkan panorama luas yang memanjakan mata dan lensa kamera.\n\nDestinasi ini cocok untuk segala usia. Jalur jalan kaki tertata baik, dan banyak sudut instagramable yang sayang dilewatkan.',
      en: '{name} offers the unspoiled landscapes of {province} — a blend of hills, valleys, and fresh air that restores your energy. Its viewpoints serve sweeping panoramas that delight both eyes and camera lenses.\n\nThe destination suits all ages, with well-kept walking paths and plenty of instagrammable corners.',
    },
    history: {
      id: 'Kawasan {name} dikembangkan dari lahan alami menjadi destinasi unggulan berbasis pelestarian lingkungan di {province}.',
      en: 'The {name} area grew from natural land into a leading conservation-based destination in {province}.',
    },
    tags: ['alam', 'panorama', 'fotografi', 'keluarga'],
    facilities: ['parkir', 'toilet', 'warung', 'spot-foto', 'gazebo'],
    activities: [
      { id: 'Menjelajah titik-titik pandang panorama', en: 'Exploring panoramic viewpoints' },
      { id: 'Piknik santai bersama keluarga', en: 'A relaxed family picnic' },
      { id: 'Fotografi lanskap dan golden hour', en: 'Landscape and golden-hour photography' },
    ],
    tips: [
      { id: 'Kunjungi saat golden hour (pagi/sore) untuk cahaya terbaik.', en: 'Visit at golden hour (morning/afternoon) for the best light.' },
      { id: 'Kenakan alas kaki nyaman untuk berjalan di jalur alam.', en: 'Wear comfortable footwear for nature trails.' },
      { id: 'Bawa kembali sampahmu — jaga kelestarian kawasan.', en: 'Pack out your trash — keep the area pristine.' },
    ],
    best: { id: 'Musim kemarau, pagi pukul 06:00–10:00 atau sore 15:00–18:00.', en: 'Dry season, mornings 6–10 AM or afternoons 3–6 PM.' },
    price: [5000, 25000],
    hours: { open: '06:00', close: '18:00' },
  },
  'wisata-budaya': {
    short: {
      id: 'Warisan budaya hidup dengan tradisi otentik di {regency}.',
      en: 'Living cultural heritage with authentic traditions in {regency}.',
    },
    desc: {
      id: '{name} membawa pengunjung menyelami kekayaan budaya {province}. Arsitektur tradisional, ritual adat, dan keramahan warga menghadirkan pengalaman yang tidak sekadar dilihat, tetapi dirasakan.\n\nPengunjung dapat menyaksikan pertunjukan seni, belajar kerajinan tangan, hingga mencicipi kuliner tradisional. Setiap sudutnya bercerita tentang kearifan lokal yang dijaga lintas generasi.',
      en: '{name} immerses visitors in the cultural richness of {province}. Traditional architecture, rituals, and local hospitality craft an experience to be felt, not just seen.\n\nVisitors can watch performances, learn crafts, and taste traditional cuisine. Every corner tells of local wisdom preserved across generations.',
    },
    history: {
      id: '{name} merupakan pusat kebudayaan yang diwariskan turun-temurun dan tetap lestari hingga kini di {province}.',
      en: '{name} is a cultural center passed down through generations and still thriving in {province}.',
    },
    tags: ['budaya', 'tradisi', 'seni', 'edukasi'],
    facilities: ['parkir', 'toilet', 'warung', 'toko-suvenir', 'pemandu', 'pusat-informasi'],
    activities: [
      { id: 'Menyaksikan pertunjukan seni dan ritual adat', en: 'Watching art performances and rituals' },
      { id: 'Belajar kerajinan tangan dari warga', en: 'Learning handicrafts from locals' },
      { id: 'Mencicipi kuliner tradisional', en: 'Tasting traditional cuisine' },
      { id: 'Tur berpemandu mengenal sejarah kawasan', en: 'Guided tours on the area’s history' },
    ],
    tips: [
      { id: 'Hormati adat setempat — tanyakan sebelum memotret warga/ritual.', en: 'Respect local customs — ask before photographing people/rituals.' },
      { id: 'Gunakan jasa pemandu lokal agar cerita di baliknya hidup.', en: 'Hire a local guide to bring the stories to life.' },
      { id: 'Kenakan pakaian sopan sesuai norma setempat.', en: 'Dress modestly according to local norms.' },
    ],
    best: { id: 'Saat festival atau upacara adat berlangsung — cek kalender acara setempat.', en: 'During festivals or ceremonies — check the local event calendar.' },
    price: [10000, 50000],
    hours: { open: '08:00', close: '17:00' },
  },
  'wisata-sejarah': {
    short: {
      id: 'Situs bersejarah dengan kisah masa lampau yang memikat di {regency}.',
      en: 'A historic site with captivating stories of the past in {regency}.',
    },
    desc: {
      id: '{name} adalah saksi bisu perjalanan sejarah {province}. Struktur aslinya yang terawat membawa pengunjung menembus waktu, membayangkan kehidupan pada masanya.\n\nPapan informasi dan pemandu tersedia untuk mendalami kisah di balik setiap sudut. Destinasi ini menjadi tujuan favorit wisata edukasi keluarga dan pelajar.',
      en: '{name} silently witnesses the history of {province}. Its preserved structures transport visitors through time, imagining life in its era.\n\nInformation boards and guides help visitors dive into the stories behind every corner — a favorite for family and student educational trips.',
    },
    history: {
      id: '{name} dibangun pada masa lampau dan memegang peran penting dalam sejarah {province}; kini ditetapkan sebagai cagar budaya yang dilindungi.',
      en: '{name} was built in a bygone era and played a key role in the history of {province}; it is now a protected heritage site.',
    },
    tags: ['sejarah', 'cagar budaya', 'edukasi', 'arsitektur'],
    facilities: ['parkir', 'toilet', 'pemandu', 'pusat-informasi', 'toko-suvenir'],
    activities: [
      { id: 'Tur sejarah bersama pemandu', en: 'Guided history tours' },
      { id: 'Mengamati arsitektur dan koleksi bersejarah', en: 'Admiring architecture and historical collections' },
      { id: 'Fotografi bangunan heritage', en: 'Heritage building photography' },
    ],
    tips: [
      { id: 'Jangan menyentuh artefak atau memanjat struktur bersejarah.', en: 'Do not touch artifacts or climb historic structures.' },
      { id: 'Datang pagi hari saat belum ramai untuk pengalaman terbaik.', en: 'Come early before the crowds for the best experience.' },
      { id: 'Sempatkan membaca papan informasi agar kunjungan lebih bermakna.', en: 'Take time to read the info boards for a more meaningful visit.' },
    ],
    best: { id: 'Sepanjang tahun; pagi hari di hari kerja relatif sepi.', en: 'Year-round; weekday mornings are quieter.' },
    price: [5000, 50000],
    hours: { open: '08:00', close: '16:00' },
  },
  'wisata-religi': {
    short: {
      id: 'Destinasi religi dengan arsitektur megah dan suasana damai di {regency}.',
      en: 'A religious destination with grand architecture and serenity in {regency}.',
    },
    desc: {
      id: '{name} bukan hanya tempat ibadah, melainkan juga mahakarya arsitektur dan pusat spiritual masyarakat {province}. Suasananya yang tenang mengundang pengunjung untuk merenung sejenak.\n\nWisatawan lintas agama dipersilakan berkunjung dengan tetap menghormati tata tertib. Kawasan sekitarnya biasanya hidup dengan pedagang suvenir dan kuliner khas.',
      en: '{name} is not merely a place of worship but an architectural masterpiece and spiritual heart of {province}. Its calm invites visitors to pause and reflect.\n\nVisitors of all faiths are welcome while observing etiquette. The surrounding area bustles with souvenir vendors and local delicacies.',
    },
    history: {
      id: '{name} didirikan sebagai pusat peribadatan dan berkembang menjadi landmark religi {province} yang dihormati.',
      en: '{name} was founded as a center of worship and grew into a revered religious landmark of {province}.',
    },
    tags: ['religi', 'arsitektur', 'ziarah', 'sejarah'],
    facilities: ['parkir', 'toilet', 'mushola', 'toko-suvenir', 'pusat-informasi'],
    activities: [
      { id: 'Beribadah dan berziarah', en: 'Worship and pilgrimage' },
      { id: 'Mengagumi detail arsitektur', en: 'Admiring architectural details' },
      { id: 'Mengikuti tur sejarah bangunan', en: 'Joining building history tours' },
    ],
    tips: [
      { id: 'Kenakan pakaian sopan dan tertutup.', en: 'Wear modest, covering clothing.' },
      { id: 'Jaga ketenangan, terutama saat ibadah berlangsung.', en: 'Keep quiet, especially during services.' },
      { id: 'Lepas alas kaki di area yang disyaratkan.', en: 'Remove footwear where required.' },
    ],
    best: { id: 'Di luar jam ibadah utama; sore hari menawarkan cahaya terbaik.', en: 'Outside main worship hours; late afternoon has the best light.' },
    price: [0, 10000],
    hours: { open: '05:00', close: '21:00' },
  },
  'desa-wisata': {
    short: {
      id: 'Desa wisata dengan pengalaman otentik kehidupan lokal di {regency}.',
      en: 'A tourism village offering authentic local life in {regency}.',
    },
    desc: {
      id: '{name} mengajak wisatawan merasakan langsung denyut kehidupan desa {province} — dari aktivitas pertanian, kerajinan, hingga kuliner rumahan. Program live-in dan paket edukasi menjadikannya favorit wisata keluarga dan sekolah.\n\nWarga desa yang ramah adalah jiwa dari destinasi ini. Setiap kunjungan turut menggerakkan ekonomi lokal secara langsung.',
      en: '{name} invites travelers to feel the pulse of village life in {province} — from farming and crafts to home cooking. Live-in programs and educational packages make it a favorite for families and schools.\n\nThe friendly villagers are the soul of this destination, and every visit directly supports the local economy.',
    },
    history: {
      id: '{name} dikembangkan warga secara swadaya menjadi desa wisata percontohan di {province}.',
      en: '{name} was self-developed by its residents into a model tourism village of {province}.',
    },
    tags: ['desa wisata', 'edukasi', 'budaya', 'keluarga'],
    facilities: ['parkir', 'toilet', 'penginapan', 'warung', 'pemandu', 'toko-suvenir'],
    activities: [
      { id: 'Mengikuti aktivitas pertanian bersama warga', en: 'Joining farm activities with villagers' },
      { id: 'Workshop kerajinan tangan khas desa', en: 'Village handicraft workshops' },
      { id: 'Menginap di homestay warga', en: 'Staying at local homestays' },
      { id: 'Mencicipi masakan rumahan otentik', en: 'Tasting authentic home cooking' },
    ],
    tips: [
      { id: 'Pesan paket wisata/homestay sebelum datang.', en: 'Book tour packages/homestays in advance.' },
      { id: 'Bawa uang tunai untuk berbelanja produk warga.', en: 'Bring cash for local products.' },
      { id: 'Ikuti arahan tuan rumah dan hormati privasi warga.', en: 'Follow host guidance and respect residents’ privacy.' },
    ],
    best: { id: 'Musim panen atau saat festival desa — pengalaman paling kaya.', en: 'Harvest season or village festivals — the richest experience.' },
    price: [10000, 35000],
    hours: { open: '08:00', close: '17:00' },
  },
  museum: {
    short: {
      id: 'Museum dengan koleksi berharga dan wahana edukatif di {regency}.',
      en: 'A museum with precious collections and educational exhibits in {regency}.',
    },
    desc: {
      id: '{name} merawat memori dan pengetahuan {province} melalui koleksi yang tertata apik. Ruang pamernya modern, informatif, dan ramah keluarga — cocok untuk mengisi akhir pekan sambil belajar.\n\nProgram tur berpemandu dan kegiatan interaktif rutin diadakan, menjadikan kunjungan museum jauh dari kata membosankan.',
      en: '{name} preserves the memory and knowledge of {province} through well-curated collections. Its modern, informative, family-friendly galleries are perfect for an educational weekend.\n\nGuided tours and interactive programs run regularly, making museum visits anything but boring.',
    },
    history: {
      id: '{name} didirikan untuk melestarikan warisan {province} dan terus berkembang koleksinya hingga kini.',
      en: '{name} was established to preserve the heritage of {province}, with its collection growing ever since.',
    },
    tags: ['museum', 'edukasi', 'sejarah', 'keluarga'],
    facilities: ['parkir', 'toilet', 'pusat-informasi', 'toko-suvenir', 'wifi'],
    activities: [
      { id: 'Menjelajahi galeri dan koleksi utama', en: 'Exploring galleries and main collections' },
      { id: 'Mengikuti tur berpemandu', en: 'Joining guided tours' },
      { id: 'Aktivitas edukatif untuk anak', en: 'Educational activities for kids' },
    ],
    tips: [
      { id: 'Cek jadwal buka — sebagian museum tutup hari Senin.', en: 'Check opening days — many museums close on Mondays.' },
      { id: 'Ikuti tur berpemandu di jam yang tersedia.', en: 'Join guided tours at scheduled times.' },
      { id: 'Jangan gunakan flash saat memotret koleksi.', en: 'No flash photography of the collections.' },
    ],
    best: { id: 'Hari kerja agar lebih leluasa menikmati koleksi.', en: 'Weekdays for a more relaxed visit.' },
    price: [5000, 30000],
    hours: { open: '08:00', close: '16:00' },
  },
  'taman-nasional': {
    short: {
      id: 'Kawasan konservasi dengan kekayaan hayati luar biasa di {regency}.',
      en: 'A conservation area with extraordinary biodiversity in {regency}.',
    },
    desc: {
      id: '{name} melindungi ekosistem asli {province} beserta flora-fauna khasnya. Menjelajahinya berarti menyaksikan alam bekerja dalam bentuk paling murni — pengalaman yang mengubah cara pandang terhadap konservasi.\n\nKunjungan dikelola dengan prinsip ekowisata: kuota pengunjung, pemandu wajib di zona tertentu, dan aturan ketat demi keberlanjutan.',
      en: '{name} protects the native ecosystems of {province} and its endemic wildlife. Exploring it means witnessing nature at its purest — an experience that reshapes how you see conservation.\n\nVisits follow ecotourism principles: visitor quotas, mandatory guides in certain zones, and strict rules for sustainability.',
    },
    history: {
      id: '{name} ditetapkan sebagai kawasan konservasi untuk melindungi ekosistem dan spesies kunci {province}.',
      en: '{name} was designated a conservation area to protect the key ecosystems and species of {province}.',
    },
    tags: ['taman nasional', 'konservasi', 'satwa liar', 'ekowisata'],
    facilities: ['pusat-informasi', 'pemandu', 'toilet', 'area-camping', 'p3k'],
    activities: [
      { id: 'Safari/pengamatan satwa liar', en: 'Wildlife safaris and observation' },
      { id: 'Trekking jalur interpretasi', en: 'Trekking interpretive trails' },
      { id: 'Fotografi alam liar', en: 'Wildlife photography' },
      { id: 'Edukasi konservasi di pusat informasi', en: 'Conservation education at the visitor center' },
    ],
    tips: [
      { id: 'Urus izin masuk (SIMAKSI bila disyaratkan) sebelum datang.', en: 'Arrange entry permits in advance where required.' },
      { id: 'Wajib didampingi pemandu resmi di zona inti.', en: 'Official guides are mandatory in core zones.' },
      { id: 'Jaga jarak dari satwa dan jangan memberi makan.', en: 'Keep your distance from wildlife and never feed them.' },
    ],
    best: { id: 'Musim kemarau saat jalur kering dan satwa mudah dijumpai.', en: 'Dry season when trails are passable and wildlife is visible.' },
    price: [15000, 150000],
    hours: { open: '07:00', close: '17:00' },
  },
  goa: {
    short: {
      id: 'Gua menakjubkan dengan formasi batuan dan fenomena unik di {regency}.',
      en: 'A stunning cave with rock formations and unique phenomena in {regency}.',
    },
    desc: {
      id: '{name} menawarkan petualangan menyusuri perut bumi {province}. Stalaktit dan stalagmit yang terbentuk ribuan tahun menciptakan galeri alam yang megah, dengan permainan cahaya yang memukau di titik tertentu.\n\nPenelusuran didampingi pemandu berpengalaman dengan perlengkapan keselamatan lengkap, sehingga aman bagi pemula sekalipun.',
      en: '{name} offers an adventure into the depths of {province}. Millennia-old stalactites and stalagmites form a majestic natural gallery, with mesmerizing light play at certain spots.\n\nCave tours are led by experienced guides with full safety gear, making them safe even for beginners.',
    },
    history: {
      id: '{name} terbentuk melalui proses karst ribuan tahun dan menyimpan jejak geologi {province}.',
      en: '{name} formed through millennia of karst processes and preserves the geological record of {province}.',
    },
    tags: ['goa', 'caving', 'petualangan', 'geologi'],
    facilities: ['parkir', 'toilet', 'pemandu', 'penyewaan-alat', 'p3k'],
    activities: [
      { id: 'Menyusuri lorong gua bersama pemandu', en: 'Exploring cave passages with a guide' },
      { id: 'Mengamati stalaktit dan stalagmit', en: 'Observing stalactites and stalagmites' },
      { id: 'Fotografi cahaya alami gua', en: 'Photographing natural cave light' },
    ],
    tips: [
      { id: 'Gunakan sepatu anti selip dan pakaian yang boleh kotor.', en: 'Wear non-slip shoes and clothes that can get dirty.' },
      { id: 'Ikuti arahan pemandu dan jangan memisahkan diri.', en: 'Follow your guide and never wander off.' },
      { id: 'Jangan menyentuh ornamen gua — minyak kulit merusaknya.', en: 'Do not touch cave formations — skin oils damage them.' },
    ],
    best: { id: 'Musim kemarau; jam tertentu menghadirkan sinar cahaya terbaik.', en: 'Dry season; certain hours bring the best light beams.' },
    price: [10000, 100000],
    hours: { open: '08:00', close: '16:00' },
  },
  'kuliner-khas': {
    short: {
      id: 'Surga kuliner dengan cita rasa autentik {province} di {regency}.',
      en: 'A culinary haven with the authentic flavors of {province} in {regency}.',
    },
    desc: {
      id: '{name} adalah tujuan wajib pemburu kuliner di {province}. Deretan penjual legendaris menyajikan resep turun-temurun dengan cita rasa yang tak berubah puluhan tahun.\n\nSuasana makan yang khas — dari lesehan hingga kedai tua — menambah kenikmatan setiap suapan. Datanglah dengan perut kosong!',
      en: '{name} is a must for food hunters in {province}. Legendary vendors serve recipes passed down generations with flavors unchanged for decades.\n\nThe distinctive dining atmosphere — from floor seating to old shophouses — makes every bite better. Come hungry!',
    },
    history: {
      id: 'Kawasan {name} tumbuh sebagai pusat kuliner sejak lama dan menjadi ikon cita rasa {province}.',
      en: 'The {name} area has long grown as a culinary hub and become a flavor icon of {province}.',
    },
    tags: ['kuliner', 'makanan khas', 'jajanan', 'legendaris'],
    facilities: ['parkir', 'toilet', 'warung', 'restoran'],
    activities: [
      { id: 'Berburu kuliner legendaris', en: 'Hunting legendary dishes' },
      { id: 'Food tour bersama pemandu lokal', en: 'Food tours with local guides' },
      { id: 'Membeli oleh-oleh khas', en: 'Shopping for edible souvenirs' },
    ],
    tips: [
      { id: 'Datang sore-malam saat semua penjual buka.', en: 'Come in the evening when all vendors are open.' },
      { id: 'Bawa uang tunai pecahan kecil.', en: 'Bring small cash denominations.' },
      { id: 'Tanyakan tingkat kepedasan sebelum memesan.', en: 'Ask about spice levels before ordering.' },
    ],
    best: { id: 'Sore hingga malam hari; akhir pekan paling meriah.', en: 'Evenings; weekends are the liveliest.' },
    price: [0, 0],
    hours: { open: '10:00', close: '22:00' },
  },
  ekowisata: {
    short: {
      id: 'Ekowisata berkelanjutan dengan pengalaman alam autentik di {regency}.',
      en: 'Sustainable ecotourism with authentic nature experiences in {regency}.',
    },
    desc: {
      id: '{name} membuktikan bahwa pariwisata dan pelestarian bisa berjalan beriringan. Pengunjung diajak berinteraksi dengan alam {province} secara bertanggung jawab, didampingi warga lokal yang menjadi garda terdepan konservasi.\n\nSetiap tiket yang dibeli berkontribusi langsung pada pelestarian kawasan dan kesejahteraan masyarakat sekitar.',
      en: '{name} proves tourism and conservation can go hand in hand. Visitors engage with the nature of {province} responsibly, guided by locals who are the frontline of conservation.\n\nEvery ticket directly funds conservation and community welfare.',
    },
    history: {
      id: '{name} dirintis masyarakat bersama pegiat konservasi hingga menjadi contoh ekowisata sukses di {province}.',
      en: '{name} was pioneered by the community and conservationists, becoming a model of successful ecotourism in {province}.',
    },
    tags: ['ekowisata', 'konservasi', 'edukasi', 'alam'],
    facilities: ['pusat-informasi', 'pemandu', 'toilet', 'warung', 'penginapan'],
    activities: [
      { id: 'Pengamatan satwa di habitat asli', en: 'Wildlife watching in natural habitats' },
      { id: 'Tur edukasi konservasi', en: 'Conservation education tours' },
      { id: 'Menanam pohon/terumbu bersama pengelola', en: 'Tree/coral planting with the rangers' },
    ],
    tips: [
      { id: 'Patuhi jarak aman dan larangan memberi makan satwa.', en: 'Respect safe distances and never feed wildlife.' },
      { id: 'Gunakan perlengkapan ramah lingkungan (tumbler, dsb).', en: 'Use eco-friendly gear (reusable bottles, etc.).' },
      { id: 'Pilih jadwal pagi — satwa paling aktif di pagi hari.', en: 'Choose morning slots — wildlife is most active then.' },
    ],
    best: { id: 'Pagi hari sepanjang musim kemarau.', en: 'Mornings throughout the dry season.' },
    price: [15000, 100000],
    hours: { open: '06:00', close: '17:00' },
  },
  agrowisata: {
    short: {
      id: 'Agrowisata hijau dengan panorama kebun dan udara segar di {regency}.',
      en: 'Green agrotourism with plantation views and fresh air in {regency}.',
    },
    desc: {
      id: '{name} menghampar hijau di dataran {province}, memadukan lanskap pertanian dengan wisata keluarga. Pengunjung bisa memetik hasil kebun, belajar proses pengolahannya, dan menikmati hidangan segar langsung dari sumbernya.\n\nUdara sejuk dan pemandangan berundak menjadikan tempat ini favorit untuk melepas penat di akhir pekan.',
      en: '{name} spreads green across the plains of {province}, blending farm landscapes with family recreation. Visitors can pick produce, learn processing, and enjoy dishes fresh from the source.\n\nCool air and terraced views make it a weekend favorite.',
    },
    history: {
      id: 'Kawasan perkebunan {name} dibuka untuk wisata guna memperkenalkan pertanian {province} kepada publik.',
      en: 'The {name} plantation opened for tourism to introduce {province}’s agriculture to the public.',
    },
    tags: ['agrowisata', 'kebun', 'keluarga', 'edukasi'],
    facilities: ['parkir', 'toilet', 'warung', 'restoran', 'spot-foto', 'toko-suvenir'],
    activities: [
      { id: 'Memetik buah/daun teh langsung dari kebun', en: 'Picking fruit/tea leaves from the garden' },
      { id: 'Tur edukasi proses pengolahan hasil kebun', en: 'Educational tours of produce processing' },
      { id: 'Bersantai di kafe tengah kebun', en: 'Relaxing at the plantation cafe' },
    ],
    tips: [
      { id: 'Kenakan topi dan sepatu tertutup untuk berkeliling kebun.', en: 'Wear a hat and closed shoes for the plantation walk.' },
      { id: 'Datang pagi untuk udara paling segar dan kabut tipis.', en: 'Come early for the freshest air and light mist.' },
      { id: 'Beli hasil kebun segar sebagai oleh-oleh.', en: 'Buy fresh produce as souvenirs.' },
    ],
    best: { id: 'Musim panen; pagi hari sepanjang tahun.', en: 'Harvest season; mornings year-round.' },
    price: [10000, 50000],
    hours: { open: '07:00', close: '17:00' },
  },
  'wisata-kota': {
    short: {
      id: 'Landmark kota yang ikonik dan penuh cerita di {regency}.',
      en: 'An iconic, story-filled city landmark in {regency}.',
    },
    desc: {
      id: '{name} adalah wajah {province} yang paling dikenal. Kawasan ini hidup sepanjang hari — pagi untuk olahraga dan jalan santai, sore untuk menikmati suasana, malam untuk kuliner dan cahaya kota.\n\nAksesnya mudah dijangkau transportasi umum, dikelilingi spot foto, pusat jajanan, dan ruang publik yang tertata.',
      en: '{name} is the most recognizable face of {province}. The area lives all day — mornings for exercise and strolls, afternoons for the vibe, nights for street food and city lights.\n\nEasily reached by public transport, it is ringed by photo spots, food stalls, and well-kept public spaces.',
    },
    history: {
      id: '{name} dibangun sebagai penanda kota dan berkembang menjadi ruang publik kebanggaan {province}.',
      en: '{name} was built as a city marker and evolved into a public space {province} takes pride in.',
    },
    tags: ['landmark', 'kota', 'kuliner', 'malam'],
    facilities: ['parkir', 'toilet', 'warung', 'spot-foto', 'wifi', 'akses-kursi-roda'],
    activities: [
      { id: 'Berfoto di landmark ikonik', en: 'Photos at the iconic landmark' },
      { id: 'Wisata kuliner kaki lima', en: 'Street food hunting' },
      { id: 'Menikmati suasana kota di malam hari', en: 'Enjoying the city vibe at night' },
    ],
    tips: [
      { id: 'Gunakan transportasi umum — parkir terbatas saat akhir pekan.', en: 'Use public transport — parking is scarce on weekends.' },
      { id: 'Waspadai barang bawaan di keramaian.', en: 'Mind your belongings in crowds.' },
      { id: 'Kunjungi malam hari untuk lampu kota terbaik.', en: 'Visit at night for the best city lights.' },
    ],
    best: { id: 'Sore hingga malam; akhir pekan ada pertunjukan jalanan.', en: 'Afternoon to night; weekends feature street performances.' },
    price: [0, 15000],
    hours: { open: '00:00', close: '23:59' },
  },
  'hidden-gem': {
    short: {
      id: 'Permata tersembunyi yang belum banyak terjamah di {regency}.',
      en: 'A hidden gem still untouched by crowds in {regency}.',
    },
    desc: {
      id: '{name} adalah rahasia kecil {province} yang mulai dibicarakan para petualang. Keasliannya masih terjaga — tanpa keramaian, tanpa antrean, hanya kamu dan alam yang memukau.\n\nAkses menuju lokasi butuh sedikit usaha ekstra, namun justru itulah yang menjaga pesonanya. Destinasi sempurna bagi pencari pengalaman berbeda.',
      en: '{name} is the little secret of {province} that adventurers are starting to whisper about. Its authenticity remains — no crowds, no queues, just you and breathtaking nature.\n\nGetting there takes extra effort, which is exactly what preserves its charm. Perfect for seekers of something different.',
    },
    history: {
      id: '{name} lama hanya dikenal warga sekitar sebelum perlahan ditemukan wisatawan pemburu tempat baru.',
      en: '{name} was long known only to locals before being discovered by travelers hunting for new places.',
    },
    tags: ['hidden gem', 'petualangan', 'alam', 'anti-mainstream'],
    facilities: ['parkir', 'warung'],
    activities: [
      { id: 'Menjelajah sudut-sudut yang belum terjamah', en: 'Exploring untouched corners' },
      { id: 'Fotografi lanskap tanpa keramaian', en: 'Crowd-free landscape photography' },
      { id: 'Menikmati ketenangan sejati', en: 'Soaking in true tranquility' },
    ],
    tips: [
      { id: 'Gunakan kendaraan yang prima — akses jalan masih terbatas.', en: 'Use a reliable vehicle — road access is still limited.' },
      { id: 'Bawa bekal dan air minum yang cukup.', en: 'Bring enough food and water.' },
      { id: 'Jaga kebersihan agar tempat ini tetap lestari.', en: 'Leave no trace so the place stays pristine.' },
    ],
    best: { id: 'Musim kemarau, berangkat pagi agar leluasa menjelajah.', en: 'Dry season, leaving early for ample exploring time.' },
    price: [0, 15000],
    hours: { open: '07:00', close: '17:00' },
  },
  'taman-hiburan': {
    short: {
      id: 'Taman rekreasi seru untuk liburan keluarga di {regency}.',
      en: 'An exciting recreation park for family holidays in {regency}.',
    },
    desc: {
      id: '{name} menghadirkan puluhan wahana dan atraksi untuk segala usia di {province}. Dari wahana pemacu adrenalin hingga zona anak, semuanya dirancang dengan standar keamanan tinggi.\n\nArea kuliner, panggung hiburan, dan spot foto tematik melengkapi pengalaman. Satu hari rasanya tak cukup untuk mencoba semuanya!',
      en: '{name} brings dozens of rides and attractions for all ages in {province}. From adrenaline rides to kids’ zones, everything is built to high safety standards.\n\nFood courts, live stages, and themed photo spots complete the experience. One day is hardly enough to try it all!',
    },
    history: {
      id: '{name} dibangun sebagai destinasi rekreasi keluarga dan terus menambah wahana baru setiap tahunnya.',
      en: '{name} was built as a family recreation destination and keeps adding new attractions every year.',
    },
    tags: ['taman hiburan', 'keluarga', 'wahana', 'rekreasi'],
    facilities: ['parkir', 'toilet', 'restoran', 'mushola', 'p3k', 'toko-suvenir', 'akses-kursi-roda'],
    activities: [
      { id: 'Mencoba wahana permainan favorit', en: 'Riding favorite attractions' },
      { id: 'Menonton pertunjukan dan parade', en: 'Watching shows and parades' },
      { id: 'Berfoto di zona-zona tematik', en: 'Photos at themed zones' },
    ],
    tips: [
      { id: 'Beli tiket online untuk harga lebih hemat dan bebas antre.', en: 'Buy tickets online for discounts and shorter queues.' },
      { id: 'Datang saat gerbang buka untuk wahana populer.', en: 'Arrive at opening time for popular rides.' },
      { id: 'Cek jadwal pertunjukan di papan informasi.', en: 'Check show schedules at the info boards.' },
    ],
    best: { id: 'Hari kerja agar antrean singkat; musim liburan penuh acara spesial.', en: 'Weekdays for short queues; holiday seasons for special events.' },
    price: [25000, 150000],
    hours: { open: '09:00', close: '21:00' },
  },
  'wisata-belanja': {
    short: {
      id: 'Kawasan belanja legendaris dengan suasana khas di {regency}.',
      en: 'A legendary shopping district with a distinctive vibe in {regency}.',
    },
    desc: {
      id: '{name} adalah pusat denyut ekonomi rakyat sekaligus destinasi wisata {province}. Dari kerajinan tangan, batik, hingga jajanan khas — semua bisa ditawar dengan senyum.\n\nSuasananya paling hidup menjelang sore hingga malam, ketika lampu-lampu menyala dan musisi jalanan mulai bermain.',
      en: '{name} is both the people’s economic heartbeat and a tourism destination of {province}. Handicrafts, batik, and local snacks — all negotiable with a smile.\n\nThe vibe peaks from late afternoon into the night, when the lights turn on and street musicians start to play.',
    },
    history: {
      id: '{name} tumbuh sebagai kawasan niaga sejak lama dan kini menjadi ikon belanja {province}.',
      en: '{name} grew as a trading area long ago and is now the shopping icon of {province}.',
    },
    tags: ['belanja', 'oleh-oleh', 'kuliner', 'kota'],
    facilities: ['parkir', 'toilet', 'warung', 'restoran', 'mushola', 'wifi'],
    activities: [
      { id: 'Berburu oleh-oleh dan kerajinan khas', en: 'Hunting souvenirs and local crafts' },
      { id: 'Menawar di lapak-lapak legendaris', en: 'Bargaining at legendary stalls' },
      { id: 'Mencicipi jajanan kaki lima', en: 'Sampling street snacks' },
    ],
    tips: [
      { id: 'Tawar dengan sopan — mulai dari 50-70% harga awal.', en: 'Bargain politely — start at 50-70% of the asking price.' },
      { id: 'Bawa tas belanja sendiri.', en: 'Bring your own shopping bag.' },
      { id: 'Simpan dompet di tempat aman saat ramai.', en: 'Keep your wallet secure in crowds.' },
    ],
    best: { id: 'Sore hingga malam hari; hindari musim liburan bila tak suka ramai.', en: 'Late afternoon to night; avoid holiday season if you dislike crowds.' },
    price: [0, 0],
    hours: { open: '09:00', close: '21:00' },
  },
};

/** Fallback template untuk kategori tanpa entri spesifik. */
const FALLBACK = T['wisata-alam'];
export const categoryTemplate = (slug) => T[slug] ?? FALLBACK;

const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
const fillI18n = (tpl, vars) => ({
  id: fill(tpl.id, { ...vars, name: vars.nameId, province: vars.provId, regency: vars.regency }),
  en: fill(tpl.en, { ...vars, name: vars.nameEn, province: vars.provEn, regency: vars.regency }),
});

/* ============================================================
 * Destinasi
 * ============================================================ */

/**
 * Bangun entri destinasi lengkap dari baris katalog.
 * @param {[string, string|null, string, string, number, number, string]} row
 * @param {{slug: string, nameId: string, nameEn: string}} prov
 * @param {Set<string>} usedSlugs
 */
export function buildPlaceEntry(row, prov, usedSlugs) {
  const [nameId, nameEnRaw, category, regency, lat, lng, flags = ''] = row;
  const nameEn = nameEnRaw ?? nameId;
  let slug = slugify(nameId);
  if (usedSlugs.has(slug)) slug = `${slug}-${prov.slug}`;
  usedSlugs.add(slug);

  const h = hash(slug);
  const tpl = categoryTemplate(category);
  const vars = { nameId, nameEn, provId: prov.nameId, provEn: prov.nameEn, regency };

  const [minP, maxP] = tpl.price;
  const price = minP === 0 && maxP === 0 ? 0 : minP + (h % Math.max(1, (maxP - minP) / 5000)) * 5000;

  return {
    name: { id: nameId, en: nameEn },
    slug,
    category,
    province: prov.slug,
    regency,
    district: null,
    address: `${regency}, ${prov.nameId}`,
    postalCode: null,
    lat,
    lng,
    shortDescription: fillI18n(tpl.short, vars),
    description: fillI18n(tpl.desc, vars),
    history: fillI18n(tpl.history, vars),
    tags: tpl.tags,
    facilities: tpl.facilities,
    ticketPrices:
      price === 0
        ? [{ label: { id: 'Masuk Gratis', en: 'Free Entry' }, price: 0 }]
        : [{ label: { id: 'Umum', en: 'General' }, price }],
    openingHours: { default: tpl.hours },
    contact: {},
    website: null,
    socialMedia: {},
    operationalStatus: 'open',
    estimatedVisitorsPerYear: 20000 + (h % 48) * 10000,
    isFeatured: flags.includes('F'),
    isHiddenGem: flags.includes('H'),
    activities: tpl.activities,
    tips: tpl.tips,
    bestTimeToVisit: tpl.best,
    thumbnailUrl: picsum(slug, 800, 600),
    galleryUrls: Array.from({ length: 5 }, (_, i) => picsum(`${slug}-g${i + 1}`)),
  };
}

/** Lengkapi entri handcrafted (bali.json dll.) dengan field baru bila kosong. */
export function enrichEntry(entry) {
  const tpl = categoryTemplate(entry.category);
  return {
    ...entry,
    activities: entry.activities ?? tpl.activities,
    tips: entry.tips ?? tpl.tips,
    bestTimeToVisit: entry.bestTimeToVisit ?? tpl.best,
    thumbnailUrl: entry.thumbnailUrl ?? picsum(entry.slug, 800, 600),
    galleryUrls:
      entry.galleryUrls ?? Array.from({ length: 5 }, (_, i) => picsum(`${entry.slug}-g${i + 1}`)),
  };
}

/* ============================================================
 * Review
 * ============================================================ */
const USERNAMES = [
  'Andi Pratama', 'Siti Rahma', 'Budi Santoso', 'Dewi Lestari', 'Rizky Hidayat',
  'Putri Amelia', 'Agus Wijaya', 'Nur Aini', 'Fajar Ramadhan', 'Maya Sari',
  'Dimas Saputra', 'Intan Permata', 'Hendra Gunawan', 'Laila Fitriani', 'Yoga Prasetyo',
  'Ratna Dewi', 'Arif Rahman', 'Mega Utami', 'Bayu Nugroho', 'Citra Ayu',
  'Doni Kurniawan', 'Eka Safitri', 'Gilang Mahesa', 'Hana Salsabila', 'Irfan Maulana',
  'Kartika Sari', 'Lukman Hakim', 'Nadia Zahra', 'Oscar Simanjuntak', 'Rina Marlina',
  'Taufik Ismail', 'Vina Anggraini', 'Wawan Setiawan', 'Yulia Rahmawati', 'Zaki Alfarizi',
  'TravelerNusantara', 'Backpacker_ID', 'JelajahIndo', 'PejalanSantai', 'WanderlustID',
];

const COMMENTS = [
  { r: 5, t: 'Tempatnya luar biasa indah! Pemandangannya bikin betah, wajib banget dikunjungi kalau ke daerah ini.' },
  { r: 5, t: 'Salah satu destinasi terbaik yang pernah saya datangi. Bersih, tertata, dan warganya ramah-ramah.' },
  { r: 5, t: 'Sunset di sini juara banget! Foto-foto hasilnya bagus semua. Pasti balik lagi.' },
  { r: 5, t: 'Pengalaman yang tak terlupakan. Anak-anak senang, orang tua puas. Recommended untuk liburan keluarga!' },
  { r: 5, t: 'View-nya keren parah, worth it sama perjalanannya. Jangan lupa bawa kamera!' },
  { r: 4, t: 'Bagus dan terawat. Fasilitas cukup lengkap, cuma parkirnya agak penuh saat akhir pekan.' },
  { r: 4, t: 'Tempatnya indah, tiketnya juga terjangkau. Sayang agak ramai pas saya datang.' },
  { r: 4, t: 'Recommended! Akses jalan sudah bagus, cuma sinyal agak susah di beberapa titik.' },
  { r: 4, t: 'Suasananya tenang dan asri. Cocok buat healing dari penatnya kerjaan.' },
  { r: 4, t: 'Spot fotonya banyak banget. Datang pagi lebih enak, belum terlalu ramai.' },
  { r: 4, t: 'Keluarga saya suka semua. Warung makannya enak-enak dan harganya masuk akal.' },
  { r: 3, t: 'Lumayan bagus, tapi fasilitas toiletnya perlu diperbaiki. Semoga makin baik ke depannya.' },
  { r: 3, t: 'Tempatnya oke, cuma agak jauh dari pusat kota dan jalannya sebagian masih rusak.' },
  { r: 3, t: 'Cukup menarik untuk sekali kunjung. Harga makanan di dalam agak mahal.' },
  { r: 5, t: 'Hidden gem beneran! Masih sepi dan alami banget. Semoga tetap terjaga kebersihannya.' },
  { r: 4, t: 'Pemandunya informatif dan ramah. Jadi tahu banyak cerita menarik tentang tempat ini.' },
  { r: 5, t: 'Airnya jernih banget, snorkeling di sini serasa di akuarium raksasa!' },
  { r: 4, t: 'Udara sejuk, pemandangan hijau. Bawa jaket kalau datang pagi-pagi ya.' },
  { r: 5, t: 'Kulinernya mantap, view-nya juara. Paket lengkap buat liburan singkat.' },
  { r: 4, t: 'Tiket masuk murah untuk pengalaman sebagus ini. Pengelolaannya makin profesional.' },
];

/** Bangun daftar review deterministik untuk sebuah destinasi. */
export function buildReviews(slug) {
  const h = hash(slug);
  const count = 2 + (h % 5); // 2-6 review
  const reviews = [];
  for (let i = 0; i < count; i += 1) {
    const hi = hash(`${slug}-r${i}`);
    const c = pick(COMMENTS, hi);
    reviews.push({
      key: `${slug}-r${i}`,
      username: pick(USERNAMES, hi >> 3),
      rating: c.r,
      comment: c.t,
      createdAt: new Date(Date.now() - (hi % 360) * 24 * 3600 * 1000),
    });
  }
  return reviews;
}

/* ============================================================
 * Artikel
 * ============================================================ */
const AUTHORS = ['Raka Pradana', 'Salsabila Putri', 'Yusuf Alamsyah', 'Tiara Maharani', 'Redaksi Destinesia', 'Bima Aditya'];

const p = (...paras) => paras.join('\n\n');

export function buildArticles(provinces, placesByProvince, categories) {
  const articles = [];
  const pushArticle = (a) => articles.push(a);

  // 1) 38 artikel "Destinasi Terbaik di {Provinsi}"
  for (const prov of provinces) {
    const places = (placesByProvince.get(prov.slug) ?? []).slice(0, 6);
    const names = places.map((x) => x.name.id);
    const slug = `destinasi-terbaik-di-${prov.slug}`;
    const h = hash(slug);
    pushArticle({
      slug,
      title: {
        id: `${names.length} Destinasi Terbaik di ${prov.nameId} yang Wajib Kamu Kunjungi`,
        en: `${names.length} Best Destinations in ${prov.nameEn} You Must Visit`,
      },
      excerpt: {
        id: `Dari ${names[0] ?? 'alam'} hingga ${names[names.length - 1] ?? 'budaya'}, inilah daftar destinasi paling memikat di ${prov.nameId}.`,
        en: `From ${names[0] ?? 'nature'} to ${names[names.length - 1] ?? 'culture'}, here are the most captivating destinations in ${prov.nameEn}.`,
      },
      content: {
        id: p(
          `${prov.nameId} menyimpan begitu banyak pesona yang sayang untuk dilewatkan. ${prov.descId ?? ''} Artikel ini merangkum destinasi terbaik yang bisa kamu masukkan ke rencana perjalananmu.`,
          ...places.map(
            (x, i) =>
              `## ${i + 1}. ${x.name.id}\n\n${x.shortDescription.id} Berlokasi di ${x.regency}, destinasi ini ${x.isHiddenGem ? 'masih tergolong hidden gem yang tenang' : 'sudah menjadi favorit wisatawan'}. ${x.tips?.[0]?.id ?? ''}`
          ),
          `Itulah deretan destinasi unggulan di ${prov.nameId}. Susun itinerarymu, siapkan kamera, dan mulailah menjelajah. Selamat berpetualang!`
        ),
        en: p(
          `${prov.nameEn} holds countless charms you should not miss. This article curates the best destinations for your itinerary.`,
          ...places.map(
            (x, i) =>
              `## ${i + 1}. ${x.name.en}\n\n${x.shortDescription.en} Located in ${x.regency}, it is ${x.isHiddenGem ? 'still a tranquil hidden gem' : 'already a traveler favorite'}.`
          ),
          `Those are the top destinations in ${prov.nameEn}. Plan your itinerary, pack your camera, and start exploring!`
        ),
      },
      thumbnail: picsum(`artikel-${slug}`, 1200, 675),
      authorName: pick(AUTHORS, h),
      tags: ['itinerary', prov.slug, 'destinasi'],
      relatedPlaceSlugs: places.map((x) => x.slug),
      publishedAt: new Date(Date.now() - (h % 300) * 24 * 3600 * 1000),
    });
  }

  // 2) Panduan lengkap destinasi featured (maks 36)
  const featured = [...placesByProvince.values()].flat().filter((x) => x.isFeatured).slice(0, 36);
  for (const place of featured) {
    const slug = `panduan-lengkap-${place.slug}`;
    const h = hash(slug);
    const provName = provinces.find((v) => v.slug === place.province)?.nameId ?? place.province;
    pushArticle({
      slug,
      title: {
        id: `Panduan Lengkap Berwisata ke ${place.name.id}: Rute, Tiket, dan Tips`,
        en: `Complete Guide to Visiting ${place.name.en}: Routes, Tickets, and Tips`,
      },
      excerpt: {
        id: `Semua yang perlu kamu tahu sebelum berkunjung ke ${place.name.id} di ${provName} — dari rute perjalanan hingga tips hemat.`,
        en: `Everything you need to know before visiting ${place.name.en} — from routes to money-saving tips.`,
      },
      content: {
        id: p(
          `${place.name.id} adalah salah satu ikon wisata ${provName} yang berlokasi di ${place.regency}. ${place.shortDescription.id}`,
          `## Cara Menuju Lokasi\n\nDestinasi ini dapat dijangkau dengan kendaraan pribadi maupun transportasi umum dari pusat kota. Titik koordinatnya tersedia di halaman detail Destinesia — cukup ikuti navigasi Google Maps.`,
          `## Harga Tiket dan Jam Buka\n\nHarga tiket masuk sangat terjangkau. Destinasi ini paling nyaman dikunjungi ${place.bestTimeToVisit?.id ?? 'pada musim kemarau'}.`,
          `## Aktivitas yang Bisa Dilakukan\n\n${(place.activities ?? []).map((a) => `- ${a.id}`).join('\n')}`,
          `## Tips Berkunjung\n\n${(place.tips ?? []).map((t) => `- ${t.id}`).join('\n')}`,
          `Dengan persiapan matang, kunjunganmu ke ${place.name.id} dijamin berkesan. Jangan lupa jaga kebersihan dan hormati aturan setempat, ya!`
        ),
        en: p(
          `${place.name.en} is an icon of ${provName}, located in ${place.regency}. ${place.shortDescription.en}`,
          `## Getting There\n\nReach it by private vehicle or public transport from the city center — just follow the map coordinates on the Destinesia detail page.`,
          `## Tickets and Hours\n\nEntry is affordable. The best time to visit is ${place.bestTimeToVisit?.en ?? 'during the dry season'}.`,
          `## Things to Do\n\n${(place.activities ?? []).map((a) => `- ${a.en}`).join('\n')}`,
          `## Visiting Tips\n\n${(place.tips ?? []).map((t) => `- ${t.en}`).join('\n')}`,
          `With good preparation, your visit to ${place.name.en} will be memorable. Keep it clean and respect local rules!`
        ),
      },
      thumbnail: picsum(`artikel-${slug}`, 1200, 675),
      authorName: pick(AUTHORS, h),
      tags: ['panduan', place.category, place.province],
      relatedPlaceSlugs: [place.slug],
      publishedAt: new Date(Date.now() - (h % 300) * 24 * 3600 * 1000),
    });
  }

  // 3) Artikel per kategori (20)
  for (const cat of categories) {
    const slug = `menjelajahi-${cat.slug}-terbaik-indonesia`;
    const h = hash(slug);
    const samples = [...placesByProvince.values()].flat().filter((x) => x.category === cat.slug).slice(0, 5);
    if (!samples.length) continue;
    pushArticle({
      slug,
      title: {
        id: `Menjelajahi ${cat.nameId} Terbaik di Indonesia`,
        en: `Exploring Indonesia's Best ${cat.nameEn} Destinations`,
      },
      excerpt: {
        id: `Rekomendasi destinasi ${cat.nameId.toLowerCase()} paling memukau dari barat hingga timur Indonesia.`,
        en: `The most stunning ${cat.nameEn.toLowerCase()} destinations across Indonesia.`,
      },
      content: {
        id: p(
          `Indonesia diberkahi kekayaan ${cat.nameId.toLowerCase()} yang luar biasa. ${cat.descId ?? ''} Berikut rekomendasi terbaik pilihan redaksi Destinesia.`,
          ...samples.map((x, i) => `## ${i + 1}. ${x.name.id} — ${x.regency}\n\n${x.shortDescription.id}`),
          `Dari daftar di atas, mana yang paling ingin kamu kunjungi? Simpan artikel ini sebagai referensi liburanmu berikutnya!`
        ),
        en: p(
          `Indonesia is blessed with extraordinary ${cat.nameEn.toLowerCase()} riches. Here are Destinesia's top picks.`,
          ...samples.map((x, i) => `## ${i + 1}. ${x.name.en} — ${x.regency}\n\n${x.shortDescription.en}`),
          `Which one tops your list? Save this article for your next holiday!`
        ),
      },
      thumbnail: picsum(`artikel-${slug}`, 1200, 675),
      authorName: pick(AUTHORS, h),
      tags: ['rekomendasi', cat.slug],
      relatedPlaceSlugs: samples.map((x) => x.slug),
      publishedAt: new Date(Date.now() - (h % 300) * 24 * 3600 * 1000),
    });
  }

  // 4) Artikel tips umum (12)
  const TIPS_TOPICS = [
    ['tips-hemat-liburan-di-indonesia', 'Tips Hemat Liburan di Indonesia: Nikmati Banyak, Bayar Sedikit', 'Budget Travel Tips in Indonesia', 'tips'],
    ['packing-list-liburan-tropis', 'Packing List Lengkap untuk Liburan di Negara Tropis', 'The Complete Tropical Holiday Packing List', 'tips'],
    ['panduan-musim-terbaik-berwisata', 'Panduan Musim: Kapan Waktu Terbaik Berwisata di Indonesia?', 'Season Guide: The Best Time to Travel in Indonesia', 'panduan'],
    ['wisata-ramah-anak-indonesia', 'Rekomendasi Wisata Ramah Anak di Indonesia', 'Kid-Friendly Destinations in Indonesia', 'keluarga'],
    ['panduan-solo-traveling-aman', 'Panduan Solo Traveling yang Aman dan Menyenangkan', 'A Safe and Fun Solo Traveling Guide', 'tips'],
    ['etika-berwisata-berkelanjutan', 'Etika Wisatawan: Berwisata Tanpa Merusak Alam', 'Traveler Ethics: Exploring Without Harming Nature', 'ekowisata'],
    ['tips-fotografi-landscape-untuk-pemula', 'Tips Fotografi Landscape untuk Pemula saat Traveling', 'Landscape Photography Tips for Beginner Travelers', 'fotografi'],
    ['itinerary-akhir-pekan-hemat', 'Menyusun Itinerary Akhir Pekan yang Hemat dan Efisien', 'Crafting an Efficient Weekend Itinerary', 'itinerary'],
    ['kuliner-wajib-coba-nusantara', '15 Kuliner Nusantara yang Wajib Kamu Coba Sekali Seumur Hidup', '15 Indonesian Dishes to Try Once in Your Life', 'kuliner'],
    ['persiapan-mendaki-gunung-pertama', 'Persiapan Mendaki Gunung untuk Pendaki Pemula', 'First-Time Mountain Hiking Preparation', 'pendakian'],
    ['snorkeling-vs-diving-pemula', 'Snorkeling vs Diving: Mana yang Cocok untuk Pemula?', 'Snorkeling vs Diving: Which Suits Beginners?', 'bahari'],
    ['road-trip-lintas-jawa', 'Panduan Road Trip Lintas Jawa: Rute, Estimasi, dan Tips', 'The Trans-Java Road Trip Guide', 'panduan'],
  ];
  for (const [slug, titleId, titleEn, tag] of TIPS_TOPICS) {
    const h = hash(slug);
    pushArticle({
      slug,
      title: { id: titleId, en: titleEn },
      excerpt: {
        id: 'Tips dan trik dari tim Destinesia agar perjalananmu makin lancar, hemat, dan berkesan.',
        en: 'Tips and tricks from the Destinesia team for smoother, cheaper, more memorable trips.',
      },
      content: {
        id: p(
          `Merencanakan perjalanan yang sempurna butuh persiapan. Tim Destinesia merangkum pengalaman para traveler untuk membantumu menyusun rencana terbaik.`,
          `## Rencanakan Lebih Awal\n\nPemesanan tiket transportasi dan penginapan jauh-jauh hari bisa menghemat hingga 40% bujet. Manfaatkan kalender libur nasional untuk mengatur cuti secara efisien.`,
          `## Susun Prioritas Destinasi\n\nBuat daftar destinasi impian, lalu kelompokkan berdasarkan lokasi. Rute yang efisien menghemat waktu dan biaya transportasi antar-lokasi.`,
          `## Kenali Musim dan Cuaca\n\nMusim kemarau (April–Oktober) umumnya paling aman untuk destinasi alam. Namun musim hujan pun punya pesonanya sendiri — air terjun lebih deras dan suasana lebih sejuk.`,
          `## Hormati Budaya Lokal\n\nSetiap daerah punya adat dan kebiasaan yang berbeda. Sedikit riset tentang etika lokal membuat interaksimu dengan warga jauh lebih hangat.`,
          `Terapkan tips di atas dan rasakan perbedaannya. Jelajahi ribuan destinasi lain di Destinesia untuk inspirasi perjalanan berikutnya!`
        ),
        en: p(
          `Planning the perfect trip takes preparation. The Destinesia team compiled traveler experiences to help you plan better.`,
          `## Plan Early\n\nBooking transport and stays well ahead can save up to 40% of your budget.`,
          `## Prioritize Destinations\n\nList your dream spots, then group them by location for an efficient route.`,
          `## Know the Seasons\n\nThe dry season (April–October) is generally safest for nature destinations.`,
          `## Respect Local Culture\n\nA little research on local etiquette makes interactions warmer.`,
          `Apply these tips and feel the difference. Explore thousands more destinations on Destinesia!`
        ),
      },
      thumbnail: picsum(`artikel-${slug}`, 1200, 675),
      authorName: pick(AUTHORS, h),
      tags: [tag, 'tips'],
      relatedPlaceSlugs: [],
      publishedAt: new Date(Date.now() - (h % 300) * 24 * 3600 * 1000),
    });
  }

  return articles;
}
