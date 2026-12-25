import { useState } from 'react';
import {
  ArrowLeft,
  Scale,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  ThumbsUp,
  AlertTriangle,
} from 'lucide-react';
import { playClickSound, playCorrectSound } from '../../utils/audio';

interface DecisionOption {
  id: 'cautious' | 'support' | 'pause';
  label: string;
  tag: string;
  feedback: string;
  points: number;
}

interface EthicsScenario {
  id: string;
  title: string;
  area: string;
  situation: string;
  pros: string[];
  risks: string[];
  ethicalQuestion: string;
  options: DecisionOption[];
}

const SCENARIOS: EthicsScenario[] = [
  {
    id: 'wheat',
    title: 'Vaka 1 · Kuraklığa Dayanıklı Buğday',
    area: 'Tarım ve Gıda Güvenliği · Canlı Bitki Yetiştiriciliği (In Vivo)',
    situation:
      'Sıcaklık artışının ve kuraklığın tarım verimini düşürdüğü bir bölgede, bilim insanları bütün halindeki canlı buğday bitkileri üzerinde uygulanacak (In Vivo) CRISPR düzenlemesiyle su kaybını azaltan bir gen bölgesini hedeflemeyi öneriyor.',
    pros: [
      'Daha az suyla daha fazla ürün alınabilir.',
      'İklim değişikliğine bağlı gıda riski azaltılabilir.',
    ],
    risks: [
      'Hedef dışı değişiklikler bitkinin besin değerini etkileyebilir.',
      'Doğal buğday çeşitlerinin biyoçeşitliliği zarar görebilir.',
    ],
    ethicalQuestion: 'Yeni tohumlara çiftçiler eşit erişebilecek mi, yoksa yalnızca büyük şirketlerin kontrolünde mi olacak?',
    options: [
      {
        id: 'cautious',
        label: 'Sıkı güvenlik testleri ve şeffaf etiketleme ile araştırılsın',
        tag: 'Dengeli Yaklaşım',
        feedback:
          'Bilimsel açıdan güçlü bir karar! Önce çevre ve besin güvenliği test edilir, ardından toplumsal fayda gözetilerek ilerlenir.',
        points: 25,
      },
      {
        id: 'support',
        label: 'Hiç ek test beklemeden tüm tarlalarda hemen kullanılsın',
        tag: 'Hızlı Uygulama',
        feedback:
          'Acil gıda ihtiyacı önemli olsa da güvenlik ve ekosistem testlerini atlamak beklenmeyen tarımsal risklere yol açabilir.',
        points: 10,
      },
      {
        id: 'pause',
        label: 'Tüm tarımsal gen düzenleme araştırmaları tamamen yasaklansın',
        tag: 'Tam Durdurma',
        feedback:
          'Risklerden kaçınma isteği anlaşılır; ancak sıkı denetimli araştırmaları tamamen durdurmak kuraklık sorununa çözüm bulmayı zorlaştırabilir.',
        points: 15,
      },
    ],
  },
  {
    id: 'blood',
    title: 'Vaka 2 · Kalıtsal Kan Hastalığı Araştırması',
    area: 'Tıp (Somatik Hücre) · Alınan Hücrelerin Dışarıda Düzenlenmesi (Ex Vivo)',
    situation:
      'Bir araştırma ekibi, hastadan alınan kan hücrelerini laboratuvarda vücut dışında düzenleyip geri vererek (Ex Vivo) kalıtsal bir kan hastalığının etkilerini azaltacak somatik bir klinik çalışma yürütmek istiyor.',
    pros: [
      'Değişiklik yalnızca o bireyle sınırlıdır, gelecek nesillere geçmez.',
      'Hastanın yaşam kalitesini önemli ölçüde artırma potansiyeli vardır.',
    ],
    risks: [
      'Hedef dışı kesim (off-target) riski tamamen sıfır değildir.',
      'Tedavi maliyeti yüksek olursa her hasta ulaşamayabilir.',
    ],
    ethicalQuestion: 'Yüksek maliyetli bir tedavi yalnızca belirli kişilere ulaşırsa sağlıkta eşitsizlik büyür mü?',
    options: [
      {
        id: 'cautious',
        label: 'Hasta bilgilendirmesi, etik kurul onayı ve uzun süreli izlemle yürütülsün',
        tag: 'Dengeli Yaklaşım',
        feedback:
          'Tıpta altın standart budur! Hem hastanın güvenliği korunur hem de kalıtsal olmayan faydalı tedavilerin önü açılır.',
        points: 25,
      },
      {
        id: 'support',
        label: 'Etik kurul onayına gerek olmadan doğrudan uygulansın',
        tag: 'Hızlı Uygulama',
        feedback:
          'İyi niyetle bile olsa klinik etik onay ve takip süreçleri olmadan yapılan uygulamalar hastalar için ciddi tehlike yaratır.',
        points: 10,
      },
      {
        id: 'pause',
        label: 'İnsanlar üzerinde her türlü araştırma süresiz durdurulsun',
        tag: 'Tam Durdurma',
        feedback:
          'Güvenlik kaygıları değerlidir ancak denetimli somatik araştırmaları durdurmak ciddi hastaların umut verici tedavilere erişimini engelleyebilir.',
        points: 15,
      },
    ],
  },
  {
    id: 'germline',
    title: 'Vaka 3 · İnsan Embriyosunda Kalıtsal Değişiklik',
    area: 'Biyoetik (Germline) · Petri Kabında Embriyo Hücresi Gözlemi (In Vitro)',
    situation:
      'Bir laboratuvar, kontrollü deney kabında erken embriyo hücreleri üzerinde yapılan gözlemlerin (In Vitro) ötesine geçip ileride doğacak nesillere aktarılacak bir CRISPR düzenlemesini tartışmaya açıyor.',
    pros: [
      'Teoride ağır bir kalıtsal hastalığın aile soyundan silinmesi mümkün olabilir.',
    ],
    risks: [
      'İstenmeyen bir hata çocuğa ve ondan sonraki tüm kuşaklara aktarılabilir.',
      '“Hastalık önleme” ile “istenilen fiziksel özellik seçimi” sınırı belirsizleşebilir.',
    ],
    ethicalQuestion: 'Henüz doğmamış ve onay veremeyen gelecek nesillerin DNA’sını değiştirme hakkımız var mı?',
    options: [
      {
        id: 'pause',
        label: 'Uluslararası bilimsel uzlaşı ve tam güvenlik oluşana kadar ertelensin',
        tag: 'Temkinli / Bilimsel Konsensüs',
        feedback:
          'Bugün dünya çapındaki pek çok bilim insanı ve etik kurul da aynı görüştedir: kalıtsal insan düzenlemesi için erken ve yüksek risklidir.',
        points: 25,
      },
      {
        id: 'cautious',
        label: 'Yalnızca doğum yapılmayan temel laboratuvar gözlemleri etik sınırlarla incelensin',
        tag: 'Kontrollü Araştırma',
        feedback:
          'Doğumla sonuçlanmayan, sıkı etik denetimli temel araştırmalar bilgi birikimini artırabilir; ancak sınırlar şeffaf olmalıdır.',
        points: 20,
      },
      {
        id: 'support',
        label: 'Aileler isterse fiziksel özellikleri seçmek için serbest bırakılsın',
        tag: 'Sınırsız Uygulama',
        feedback:
          'Tıbbi zorunluluk dışındaki kalıtsal seçimler ciddi eşitsizlik, güvenlik ve insan hakları tartışmaları doğurur.',
        points: 10,
      },
    ],
  },
  {
    id: 'mosquito',
    title: 'Vaka 4 · Hastalık Taşıyan Sivrisinek Kontrolü',
    area: 'Ekoloji ve Halk Sağlığı · Bilgisayar Modeli (In Silico) ve Canlı Popülasyon (In Vivo)',
    situation:
      'Sıtma gibi bulaşıcı hastalıkların yaygın olduğu bir bölgede, önce bilgisayar simülasyonlarıyla etkisi hesaplanan (In Silico) ardından doğadaki bütün canlı sivrisinek popülasyonuna uygulanacak (In Vivo) bir gen düzenleme çalışması öneriliyor.',
    pros: [
      'Kimyasal ilaç kullanımını azaltabilir ve binlerce insanın sağlığını koruyabilir.',
    ],
    risks: [
      'Doğadaki besin zinciri ve yerel ekosistem beklenmedik biçimde etkilenebilir.',
      'Düzenlenen popülasyon başka bölgelere kontrolsüzce yayılabilir.',
    ],
    ethicalQuestion: 'Tek bir türde yapılan değişiklik tüm ekosistemi nasıl etkiler ve yerel halkın onayı nasıl alınır?',
    options: [
      {
        id: 'cautious',
        label: 'Önce kapalı simülasyonlar ve yerel halkın katılımıyla aşamalı değerlendirilsin',
        tag: 'Dengeli Yaklaşım',
        feedback:
          'Harika değerlendirme! Ekolojiyle ilgili kararlarda hem bilimsel modelleme hem de etkilenen toplumların görüşü birlikte alınmalıdır.',
        points: 25,
      },
      {
        id: 'support',
        label: 'Hiç ekoloji testi yapmadan doğaya hemen salınsın',
        tag: 'Hızlı Uygulama',
        feedback:
          'Büyük ekosistemlere geri dönüşü zor müdahaleler, önce kontrollü test yapılmadan uygulanırsa beklenmedik zincirleme etkiler doğurabilir.',
        points: 10,
      },
      {
        id: 'pause',
        label: 'Sadece geleneksel önlemler kullanılsın, yeni teknoloji hiç incelenmesin',
        tag: 'Tam Durdurma',
        feedback:
          'Geleneksel yöntemler elbette çok önemlidir; ancak yeni bilimsel çözümleri tamamen incelememek uzun vadede hastalıkla mücadeleyi sınırlayabilir.',
        points: 15,
      },
    ],
  },
  {
    id: 'peanut',
    title: 'Vaka 5 · Alerjen Olmayan Yer Fıstığı',
    area: 'Gıda ve Tüketici Sağlığı · Laboratuvar Testi (In Vitro) ve Canlı Bitki (In Vivo)',
    situation:
      'Ciddi gıda alerjilerini önlemek için araştırmacılar, önce deney tüplerinde protein tepkilerini test ederek (In Vitro) ardından canlı yer fıstığı bitkilerinde yetiştirerek (In Vivo) alerjik protein genlerini CRISPR ile susturmak istiyor.',
    pros: [
      'Alerjisi olan çocuk ve yetişkinler için hayati riskler azalabilir.',
      'Gıda israfını ve üretimdeki çapraz bulaşma kaygısını azaltabilir.',
    ],
    risks: [
      'Hatalı etiketleme halinde insanlar alerjisi tamamen bitti sanıp risk alabilir.',
      'Bitkinin kendi savunma direnci zayıflayabilir.',
    ],
    ethicalQuestion: 'Böyle bir ürün markete çıkarsa tüketicinin hangi bilgileri açıkça görme hakkı vardır?',
    options: [
      {
        id: 'cautious',
        label: 'Alerjen testleri ve açık etiketleme zorunluluğuyla aşamalı onaylansın',
        tag: 'Dengeli Yaklaşım',
        feedback:
          'Tüketici güvenliği için en doğru yol budur. Bilimsel doğrulama ve açık bilgilendirme birlikte yürütülür.',
        points: 25,
      },
      {
        id: 'support',
        label: 'Herhangi bir alerji etiketi olmadan doğrudan raflara konsun',
        tag: 'Hızlı Uygulama',
        feedback:
          'Alerjen düzeyleri yüzde yüz sıfırlanmamış olabileceği için etiketsiz satış ciddi sağlık tehlikesi yaratabilir.',
        points: 10,
      },
      {
        id: 'pause',
        label: 'Gıdada hiçbir alerjen azaltma araştırmasına izin verilmesin',
        tag: 'Tam Durdurma',
        feedback:
          'Temkinli olmak anlaşılır; ancak sıkı denetlenen çalışmalar milyonlarca alerjik bireyin güvenliğini artırabilir.',
        points: 15,
      },
    ],
  },
  {
    id: 'conservation',
    title: 'Vaka 6 · Nesli Tükenen Canlıları Koruma',
    area: 'Doğa Koruma · Doğadaki Canlı Türler Üzerinde Çalışma (In Vivo)',
    situation:
      'İklim ve mantar hastalığı yüzünden nesli tükenmek üzere olan bütün halindeki canlı bir kurbağa türünün (In Vivo) bağışıklık genlerini güçlendirmek için CRISPR kullanılması tartışılıyor.',
    pros: [
      'Doğadaki kritik bir türün tamamen yok olmasının önüne geçilebilir.',
      'Bölgedeki sulak alan ekosisteminin dengesi korunabilir.',
    ],
    risks: [
      'Doğa koruma çabaları asıl sorun olan habitat kaybını çözmekten uzaklaşabilir.',
      'Doğal gen havuzu yapay müdahaleyle değişebilir.',
    ],
    ethicalQuestion: 'Nesli kurtarmak için gen düzenlemeye mi, yoksa yaşam alanlarını korumaya mı öncelik verilmelidir?',
    options: [
      {
        id: 'cautious',
        label: 'Habitat korumayla birlikte yalnızca sınırlı ve izlenebilir pilot çalışma yapılsın',
        tag: 'Dengeli Yaklaşım',
        feedback:
          'Mükemmel denge! Genetik araçlar doğa korumanın yerini almaz; asıl yaşam alanlarını korumakla birlikte destekleyici olarak değerlendirilir.',
        points: 25,
      },
      {
        id: 'support',
        label: 'Çevre koruma önlemleri yerine yalnızca gen düzenlemeye güvenilsin',
        tag: 'Hızlı Uygulama',
        feedback:
          'Yaşam alanları yok edilmeye devam ederse tek başına genetik değişiklikler türleri uzun vadede kurtaramaz.',
        points: 10,
      },
      {
        id: 'pause',
        label: 'Türler yok olsa bile doğaya bilimsel hiçbir müdahale yapılmasın',
        tag: 'Tam Durdurma',
        feedback:
          'Doğal süreçlere saygı önemlidir; ancak insan kaynaklı yıkımları telafi etmek için kontrollü bilimsel seçenekleri incelemek faydalı olabilir.',
        points: 15,
      },
    ],
  },
  {
    id: 'livestock',
    title: 'Vaka 7 · Hastalıklara Dayanıklı Çiftlik Hayvanları',
    area: 'Hayvancılık ve Refah · Bütün Canlı Hayvanlarda Uygulama (In Vivo)',
    situation:
      'Bir proje, bütün halindeki canlı domuz ve sığır gibi çiftlik hayvanlarında (In Vivo) ağır solunum hastalıklarına karşı genetik direnç kazandırarak antibiyotik kullanımını azaltmayı hedefliyor.',
    pros: [
      'Hayvanların acı çekmesi ve hastalık yayılımı azalabilir.',
      'Antibiyotik direnci sorununa karşı halk sağlığına katkı sunabilir.',
    ],
    risks: [
      'Sırf daha fazla et veya süt üretimi için hayvan refahı geri planda kalabilir.',
      'Uzun vadeli sağlık etkileri tam olarak bilinmeyebilir.',
    ],
    ethicalQuestion: 'Gen düzenleme hayvanın sağlığını iyileştirmekle mi, yoksa yalnızca verim artışıyla mı sınırlı olmalıdır?',
    options: [
      {
        id: 'cautious',
        label: 'Yalnızca hayvan sağlığını koruyan, veteriner etik onaylı çalışmalara izin verilsin',
        tag: 'Dengeli Yaklaşım',
        feedback:
          'Harika bir ayrım! Öncelik ticari verim değil hayvanın acısını azaltmak ve antibiyotik direncini düşürmek olduğunda etik zemin güçlenir.',
        points: 25,
      },
      {
        id: 'support',
        label: 'Hiçbir etik sınır olmadan hızlı verim artışı için kullanılsın',
        tag: 'Hızlı Uygulama',
        feedback:
          'Yalnızca verime odaklanmak hayvanlarda beklenmedik sağlık ve refah sorunları doğurabilir.',
        points: 10,
      },
      {
        id: 'pause',
        label: 'Hayvan sağlığını iyileştiren tüm genetik çalışmalar tamamen durdurulsun',
        tag: 'Tam Durdurma',
        feedback:
          'Endişeler haklı olsa da veteriner gözetimli araştırmaları tamamen durdurmak hayvanların hastalıklardan korunma şansını azaltabilir.',
        points: 15,
      },
    ],
  },
  {
    id: 'sports',
    title: 'Vaka 8 · Spor Performansı İçin Gen Düzenleme',
    area: 'Spor Etiği ve Adalet · Canlı İnsan Organizmasında Müdahale (In Vivo)',
    situation:
      'Gelecekte bazı sporcuların kas gelişimini artırmak amacıyla bütün halindeki canlı insan vücudu üzerinde (In Vivo) tedavi amacı taşımayan gen düzenlemelerine (gen dopingi) başvurabileceği tartışılıyor.',
    pros: [
      'İleri düzey spor sakatlıklarının iyileşmesinde dolaylı tıbbi bilgiler üretilebilir.',
    ],
    risks: [
      'Sporculara ciddi kalp, doku ve uzun vadeli sağlık riski yükleyebilir.',
      'Adil rekabet ilkesi ve olimpiyat ruhu zedelenebilir.',
    ],
    ethicalQuestion: 'Tedavi ile “performans geliştirme” arasındaki sınırı kim ve hangi kurallarla belirlemelidir?',
    options: [
      {
        id: 'pause',
        label: 'Gen dopingi yasaklansın, yalnızca sakatlık tedavisi araştırmalarına izin verilsin',
        tag: 'Temkinli / Etik Standart',
        feedback:
          'Doğru bir karar! Uluslararası spor kuruluşları da sporcu sağlığını ve adil rekabeti korumak için gen dopingine kesin olarak karşıdır.',
        points: 25,
      },
      {
        id: 'cautious',
        label: 'Performans artırıcı kullanım sıkı tıbbi gözetimle tartışılsın ama denetlenmeden açılmasın',
        tag: 'Kontrollü Tartışma',
        feedback:
          'Bilimsel gelişmeleri izlemek ve sınırları şeffafça tartışmak önemlidir; ancak sağlıklı bireylerde risk ve adalet sorunu sürer.',
        points: 15,
      },
      {
        id: 'support',
        label: 'İsteyen her sporcu performansını artırmak için serbestçe kullanabilsin',
        tag: 'Sınırsız Uygulama',
        feedback:
          'Serbest kullanım genç sporcular üzerinde baskı yaratır, sağlığı tehlikeye atar ve maddi gücü olanlara haksız avantaj sağlar.',
        points: 10,
      },
    ],
  },
  {
    id: 'algae',
    title: 'Vaka 9 · Temiz Enerji Üreten Algler',
    area: 'Çevre Teknolojisi · Kapalı Laboratuvar Kabında Alg Kültürü (In Vitro)',
    situation:
      'Bilim insanları, kontrollü kapalı deney kapları ve biyoreaktör kültürleri içinde tutulan (In Vitro) alglerin karbondioksit emip biyoplastik üretmesini sağlayan genleri CRISPR ile optimize ediyor.',
    pros: [
      'Fosil yakıtlara ve petrol bazlı plastiklere alternatif oluşturabilir.',
      'Karbon emisyonlarının azaltılmasına katkı sağlayabilir.',
    ],
    risks: [
      'Tesislerden sızan algler göl veya denizlerde aşırı çoğalıp dengeyi bozabilir.',
      'Üretim maliyeti yüksek kalabilir.',
    ],
    ethicalQuestion: 'Doğada yaşamaması gereken düzenlenmiş mikroorganizmaların dışarı sızmasını nasıl önleriz?',
    options: [
      {
        id: 'cautious',
        label: 'Kapalı biyogüvenlik sistemlerinde ve kendiliğinden çoğalamama kilidiyle kullanılsın',
        tag: 'Dengeli Yaklaşım',
        feedback:
          'İklim teknolojilerinde en akılcı yaklaşım! Hem temiz enerji avantajından yararlanılır hem de doğal sulara yayılma riski engellenir.',
        points: 25,
      },
      {
        id: 'support',
        label: 'Hiç güvenlik bariyeri olmadan açık göletlerde doğrudan üretilsin',
        tag: 'Hızlı Uygulama',
        feedback:
          'Açık ortamdaki hızlı üreme su ekosisteminde oksijen azalmasına ve tür dengesinin bozulmasına yol açabilir.',
        points: 10,
      },
      {
        id: 'pause',
        label: 'Biyoteknolojik temiz enerji araştırmalarına hiç bütçe ayrılmasın',
        tag: 'Tam Durdurma',
        feedback:
          'Güneş ve rüzgâr elbette önceliklidir; ancak güvenli alg araştırmalarını tamamen dışlamak iklim krizine karşı elimizdeki araçları azaltır.',
        points: 15,
      },
    ],
  },
  {
    id: 'patent',
    title: 'Vaka 10 · Nadir Hastalıklarda Patent ve Eşit Erişim',
    area: 'Sağlık Adaleti · Alınan Hücrede (Ex Vivo) ve Canlıda (In Vivo) Tedaviler',
    situation:
      'Hastadan alınan hücrelerin dışarıda düzenlenip geri verilmesiyle (Ex Vivo) veya doğrudan canlı vücudunda (In Vivo) uygulanan nadir hastalık tedavilerini geliştiren bir şirket, maliyet nedeniyle çok yüksek bir fiyat belirliyor.',
    pros: [
      'Patent ve gelir modeli yeni tedaviler geliştirmeye yatırım çekebilir.',
    ],
    risks: [
      'Sadece çok varlıklı hastalar veya zengin ülkeler bu tedaviye ulaşabilir.',
      'Hayat kurtaran bilgi kamu yararından uzaklaşabilir.',
    ],
    ethicalQuestion: 'İnovasyonu desteklerken hayat kurtaran genetik tedavilere herkesin ulaşmasını nasıl sağlayabiliriz?',
    options: [
      {
        id: 'cautious',
        label: 'Kamu destekli ortaklıklar ve kademeli fiyatlandırma ile erişim güvence altına alınsın',
        tag: 'Dengeli Yaklaşım',
        feedback:
          'Sağlıkta adalet için güçlü bir çözüm! Hem araştırmacının emeği ve yeni keşifler desteklenir hem de dar gelirli hastalar dışlanmaz.',
        points: 25,
      },
      {
        id: 'support',
        label: 'Fiyat tamamen piyasaya bırakılsın, hiçbir erişim düzenlemesi yapılmasın',
        tag: 'Hızlı Uygulama',
        feedback:
          'Tamamen piyasa odaklı fiyatlandırma, yaşam hakkının gelir düzeyine bağlanması gibi ciddi bir etik eşitsizliğe yol açabilir.',
        points: 10,
      },
      {
        id: 'pause',
        label: 'Tüm ilaç ve tedavi şirketlerinin özel araştırma yapması yasaklansın',
        tag: 'Tam Durdurma',
        feedback:
          'Eşitlik arayışı çok değerlidir; ancak tüm özel araştırmaları durdurmak yeni tedavilerin geliştirilme hızını ciddi biçimde düşürebilir.',
        points: 15,
      },
    ],
  },
];

interface EthicsGameProps {
  soundEnabled: boolean;
  onBack?: () => void;
  onFinish: (score: number) => void;
}

export function EthicsGame({ soundEnabled, onBack, onFinish }: EthicsGameProps) {
  const [idx, setIdx] = useState(0);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [profileCounts, setProfileCounts] = useState({ balanced: 0, fast: 0, stop: 0 });
  const [finished, setFinished] = useState(false);

  const scenario = SCENARIOS[idx];
  const chosenOption = scenario.options.find((o) => o.id === chosenId) || null;
  const progressPct = Math.round(((idx + (chosenId ? 1 : 0)) / SCENARIOS.length) * 100);

  const handleChoose = (opt: DecisionOption) => {
    if (chosenId) return;
    playCorrectSound(soundEnabled);
    setChosenId(opt.id);
    setScore((s) => s + opt.points);
    setProfileCounts((p) => ({
      balanced: p.balanced + (opt.points >= 20 ? 1 : 0),
      fast: p.fast + (opt.id === 'support' && opt.points < 20 ? 1 : 0),
      stop: p.stop + (opt.id === 'pause' && opt.points < 20 ? 1 : 0),
    }));
  };

  const handleNext = () => {
    playClickSound(soundEnabled);
    if (idx < SCENARIOS.length - 1) {
      setIdx((i) => i + 1);
      setChosenId(null);
    } else {
      setFinished(true);
      onFinish(score);
    }
  };

  const handleRestart = () => {
    playClickSound(soundEnabled);
    setIdx(0);
    setChosenId(null);
    setScore(0);
    setProfileCounts({ balanced: 0, fast: 0, stop: 0 });
    setFinished(false);
  };

  const balancedThreshold = Math.ceil(SCENARIOS.length * 0.6);
  const profileText =
    profileCounts.balanced >= balancedThreshold
      ? 'Sorumlu ve Dengeli Bilim İnsanı: Hem bilimsel ilerlemeyi hem de güvenlik, eşitlik ve etik ilkelerini birlikte gözetiyorsun.'
      : profileCounts.fast > profileCounts.stop
      ? 'Yenilikçi ve Hızlı Karar Verici: Çözümlere hızla ulaşmayı seviyorsun; risk testlerini ve etik süreçleri de hesaba katmak seni daha güçlü yapar.'
      : 'Temkinli Değerlendirici: Risklere karşı oldukça dikkatlisin; denetimli araştırmaların sunabileceği faydaları da gözden kaçırmamak önemli.';

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0b1b33] px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:border-cyan-400/60 min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Geri Dön</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300">
            <Scale className="w-4 h-4" />
            <span>Örnek Vaka ve Biyoetik Karar Oyunu</span>
          </div>
        )}

        <div className="text-xs sm:text-sm text-slate-300 tabular-nums">
          Vaka {idx + 1} / {SCENARIOS.length} · <strong className="text-cyan-300">{score} Puan</strong>
        </div>
      </div>

      {/* Slim case progress bar */}
      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-violet-400 to-cyan-400 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {!finished ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-5 sm:p-7 space-y-6">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-violet-300">{scenario.area}</div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">{scenario.title}</h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{scenario.situation}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <ThumbsUp className="w-4 h-4" />
                <span>Olası Avantajlar</span>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-4">
                {scenario.pros.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                <AlertTriangle className="w-4 h-4" />
                <span>Olası Riskler</span>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-4">
                {scenario.risks.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            <strong>Etik Soru:</strong> {scenario.ethicalQuestion}
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-400">Senin kararın nedir?</div>
            <div className="grid grid-cols-1 gap-3">
              {scenario.options.map((opt) => {
                const picked = chosenId === opt.id;
                let cls = 'border-slate-700 bg-[#081529] text-slate-100 hover:border-cyan-400/70';
                if (chosenId) {
                  cls = picked
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-slate-800 bg-[#071224] text-slate-400 opacity-70';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={chosenId !== null}
                    onClick={() => handleChoose(opt)}
                    className={`rounded-xl border px-4 py-3.5 text-left transition-colors space-y-1 min-h-[56px] ${cls}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm sm:text-base font-medium">{opt.label}</span>
                      {picked && <CheckCircle2 className="w-5 h-5 text-cyan-300 shrink-0" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {chosenOption && (
            <div className="rounded-xl border border-slate-700 bg-[#071326] p-4 space-y-3">
              <div className="text-xs font-semibold text-cyan-300">
                {chosenOption.tag} · +{chosenOption.points} puan
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{chosenOption.feedback}</p>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
              >
                <span>{idx < SCENARIOS.length - 1 ? 'Sonraki Vaka' : 'Değerlendirmeyi Gör'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-[#0b1b33] p-6 sm:p-8 text-center space-y-5">
          <div className="text-xs font-medium text-emerald-300">
            Tüm {SCENARIOS.length} Vaka Tamamlandı
          </div>
          <h2 className="text-3xl font-bold text-white tabular-nums">{score} Puan</h2>
          <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto leading-relaxed">
            {profileText}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0e213d] px-5 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Vakaları Tekrar Değerlendir</span>
            </button>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="rounded-lg bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#061021] hover:bg-cyan-300"
              >
                Oyun Menüsü
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
