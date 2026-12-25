import type { MiniQuestion } from '../types/crispr';

export interface StoryStage {
  id: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  keyTakeaway: string;
  narrationText: string;
  analogy: string;
  badgeLabel: string;
}

export const MOUSE_STORY_DISCLAIMER =
  'Bilimsel Bilgilendirme: Bu animasyonda kullanılan laboratuvar faresi, kırmızıyla işaretlenen “hedef gen” ve genetik değişiklik tamamen eğitim amacıyla kurgulanmış bir örnektir; gerçek bir fare hastalığına veya belirli bir gene ilişkin bilimsel iddia içermez.';

export const MOUSE_STORY_STAGES: StoryStage[] = [
  {
    id: 0,
    title: '1. Fare ve Hücrelerin Tanıtılması',
    shortTitle: 'Fare & Hücre',
    subtitle: 'Canlı organizma gözleminden (In Vivo) hücre çekirdeğine yakınlaşma',
    description:
      'Eğitim amaçlı kurgulanmış bu senaryoda, bütün halindeki canlı laboratuvar faresi üzerinde gözlem yapılarak (In Vivo) dokuya ve hücre çekirdeğindeki kromozomlara yakından bakıyoruz.',
    keyTakeaway: 'Kromozomlar, hücre çekirdeği içinde düzenli paketlenmiş uzun DNA sarmallarından oluşur.',
    narrationText:
      'Fare ve hücrelerin tanıtılması. 1. aşama: Fare ve hücrelerin tanıtılması. Eğitim amacıyla kurgulanmış bu örnekte, bir laboratuvar faresinin hücrelerine yakınlaşıyoruz. Hücrenin çekirdeğinde kromozomlar ve onların içinde yaşamın şifresini taşıyan DNA sarmalı bulunur.',
    analogy: 'Hücre bir kütüphane, çekirdek arşiv odası, kromozomlar ise raflardaki ciltli kitaplardır.',
    badgeLabel: 'Gözlem (In Vivo)',
  },
  {
    id: 1,
    title: '2. Hastalıklı Genin Bulunması',
    shortTitle: 'Hedef Gen',
    subtitle: 'Bilgisayar ortamında hedef DNA dizisinin taranması (In Silico)',
    description:
      'DNA sarmalı açıldığında ve dijital sekans analiziyle tarandığında (In Silico), belirli bir bölgede kırmızı renkle işaretlenmiş hedef gen dizisi dikkat çeker. Varsayımsal bu gende oluşan yazım hatası (mutasyon), üretilen proteinin normal şeklini etkileyebilir.',
    keyTakeaway: 'Tek bir gen bölgesindeki nükleotid değişimi bile üretilen proteinin işlevini değiştirebilir.',
    narrationText:
      'Hastalıklı genin bulunması. 2. aşama: Hastalıklı genin bulunması. DNA sarmalı üzerindeki hedef gen bölgesi kırmızı ile işaretlenmiştir. Varsayımsal bu dizideki mutasyon, hücrenin ürettiği proteinin görevini düzgün yapamamasına yol açabilir.',
    analogy: 'Uzun bir tarif kitabında tek bir satırın yanlış yazılması, çıkan yemeğin tadını değiştirebilir.',
    badgeLabel: 'Tarama (In Silico)',
  },
  {
    id: 2,
    title: '3. Rehber RNA (gRNA)',
    shortTitle: 'Rehber RNA',
    subtitle: 'Bilgisayar destekli tamamlayıcı eşleşme tasarımı (In Silico)',
    description:
      'Rehber RNA (gRNA), bilgisayar algoritmalarıyla hedef DNA dizisine tamamlayıcı olacak şekilde tasarlanan (In Silico) bir rehber moleküldür. Doğru diziye yaklaştığında bazlar birbirine anahtar–kilit gibi uyum sağlar.',
    keyTakeaway: 'gRNA yaklaşık 20 bazlık eşleşme bölgesiyle hedef özgüllüğünü sağlar.',
    narrationText:
      'Rehber RNA (gRNA). 3. aşama: Rehber RNA. Turkuaz renkli rehber RNA, DNA üzerindeki hedef diziyi tamamlayıcı baz eşleşmesiyle tanır. Tıpkı özel bir anahtarın sadece kendi kilidine uyması gibi, rehber RNA da doğru adrese yönelir.',
    analogy: 'Rehber RNA bir anahtar, hedef DNA dizisi ise yalnızca ona uyan kilit yuvasıdır.',
    badgeLabel: 'Tasarım (In Silico)',
  },
  {
    id: 3,
    title: '4. Cas9 Proteini',
    shortTitle: 'Cas9 Makası',
    subtitle: 'Kontrollü laboratuvar tüpünde kompleks oluşturma (In Vitro)',
    description:
      'Cas9 proteini tek başına hangi geni hedefleyeceğini bilmez. Kontrollü laboratuvar kabında rehber RNA ile bir araya getirilerek (In Vitro) tek bir kompleks oluşturulur ve DNA boyunca hedef kesim bölgesine yaklaşır.',
    keyTakeaway: 'Cas9 proteini kesici araçtır; nereye gideceğini ise rehber RNA belirler.',
    narrationText:
      'Cas9 proteini. 4. aşama: Cas9 proteini. Moleküler makas görevi gören Cas9 proteini, rehber RNA ile birleşerek DNA’ya yaklaşır. İkili kompleks birlikte hareket ederek doğru kesim noktasını aramaya başlar.',
    analogy: 'Cas9 güçlü bir makas, rehber RNA ise makası tutan ve çizgiyi takip eden eldir.',
    badgeLabel: 'Hazırlık (In Vitro)',
  },
  {
    id: 4,
    title: '5. Hedef DNA’nın Kesilmesi',
    shortTitle: 'PAM & Kesim',
    subtitle: 'Laboratuvar hücre kültüründe PAM kontrolü ve çift zincir kırığı (In Vitro)',
    description:
      'Cas9 kesim yapmadan önce hedef bölgenin hemen yanındaki kısa PAM dizisini (ör. NGG) kontrol eder. Laboratuvar hücre kültürü ortamında (In Vitro) PAM doğrulandığında, Cas9 her iki DNA zincirini birden keserek çift zincir kırığı oluşturur.',
    keyTakeaway: 'PAM dizisi yoksa Cas9 kesim yapmaz; bu önemli bir güvenlik ve tanıma adımıdır.',
    narrationText:
      'Hedef DNA’nın kesilmesi. 5. aşama: Hedef DNA’nın kesilmesi. Cas9 önce hedef bölgenin yanındaki PAM dizisini doğrular. Ardından rehber RNA hedefe bağlanır ve Cas9 DNA’nın iki zincirinde birden hassas bir kesik oluşturur.',
    analogy: 'PAM dizisi, makasın durup işlem yapmadan önce baktığı yeşil onay ışığıdır.',
    badgeLabel: 'Kesim (In Vitro)',
  },
  {
    id: 5,
    title: '6. DNA’nın Onarılması (NHEJ / HDR)',
    shortTitle: 'Onarım',
    subtitle: 'Hücre kültüründe (In Vitro) veya alınan dokuda (Ex Vivo) tamir mekanizmaları',
    description:
      'Kesik oluştuktan sonra hücre kültüründe (In Vitro) ya da canlıdan alınan doku hücrelerinde (Ex Vivo) doğal onarım enzimleri devreye girer. NHEJ uçları hızlıca birleştirirken küçük izler bırakabilir; HDR ise uygun şablonla hassas düzeltme sağlar.',
    keyTakeaway: 'NHEJ hızlı ama küçük indel risklidir; HDR ise şablon DNA ile daha kontrollü onarım sağlar.',
    narrationText:
      'DNA’nın onarılması (NHEJ / HDR). 6. aşama: DNA’nın onarılması. Hücre kırılan DNA’yı iki ana yolla onarmaya çalışır. NHEJ yöntemi hızlıdır fakat küçük ekleme veya silmeler bırakabilir. HDR yöntemi ise uygun bir DNA şablonu kullanarak belirli bir düzeltmenin yapılmasına imkân verir.',
    analogy: 'NHEJ hızlıca bantlamak, HDR ise yedek şablona bakarak dikkatle yeniden yazmaktır.',
    badgeLabel: 'Onarım (In Vitro / Ex Vivo)',
  },
  {
    id: 6,
    title: '7. Sonuç ve Bilimsel Değerlendirme',
    shortTitle: 'Sonuç',
    subtitle: 'Bilgisayar analizinde öncesi ve sonrası DNA karşılaştırması (In Silico)',
    description:
      'Düzenleme öncesi ve sonrası diziler bilgisayar ortamında karşılaştırıldığında (In Silico) hedef bölgedeki değişim görülür. Ancak gerçek canlı organizmalarda (In Vivo) gen düzenleme her zaman %100 başarılı olmaz; hedef dışı etkiler mutlaka incelenmelidir.',
    keyTakeaway: 'Bilimsel uyarı: Hedef dışı kesimler ve istenmeyen onarım değişiklikleri riski her zaman değerlendirilmelidir.',
    narrationText:
      'Sonuç ve bilimsel değerlendirme. 7. aşama: Sonuç. Önceki ve sonraki DNA dizilerini karşılaştırdığımızda, hedeflenen bölgede değişiklik oluştuğunu görürüz. Ancak bilimsel olarak unutmamalıyız ki gen düzenleme her zaman başarılı olmaz ve hedef dışı istenmeyen değişiklikler de meydana gelebilir.',
    analogy: 'Bir metinde değişiklik yaptıktan sonra tüm sayfayı tekrar okuyup başka hata olup olmadığını kontrol etmek gerekir.',
    badgeLabel: 'Analiz (In Silico)',
  },
];

export const MOUSE_STORY_QUIZ: MiniQuestion[] = [
  {
    id: 'msq-1',
    question: 'Kurgusal fare modelinde DNA üzerindeki kırmızı bölge neyi temsil etmektedir?',
    options: [
      'Hücrenin enerji deposunu',
      'Eğitim amaçlı hastalıkla ilişkili olduğu varsayılan hedef gen bölgesini',
      'Cas9 proteininin kuyruğunu',
      'Hücre dışındaki besinleri',
    ],
    correctIndex: 1,
    explanation: 'Kırmızı işaret, CRISPR-Cas9’un hedeflediği kurgusal mutasyonlu gen bölgesini göstermek için kullanılmıştır.',
  },
  {
    id: 'msq-2',
    question: 'Rehber RNA (gRNA) animasyonda hangi benzetmeyle açıklanmıştır?',
    options: [
      'Anahtar–kilit uyumu',
      'Isı yalıtımı',
      'Manyetik pusula',
      'Sıvı buharlaşması',
    ],
    correctIndex: 0,
    explanation: 'gRNA hedef DNA dizisini tamamlayıcı baz eşleşmesiyle tanıdığı için anahtar–kilit benzetmesi kullanılır.',
  },
  {
    id: 'msq-3',
    question: 'Cas9 proteini DNA’yı kesmeden önce hangi kısa diziyi kontrol etmek zorundadır?',
    options: ['DNA ucu', 'PAM dizisi (ör. NGG)', 'Lipit tabakası', 'Ribozom'],
    correctIndex: 1,
    explanation: 'PAM dizisi olmadan Cas9 hedef bölgeye kararlı bağlanıp kesim başlatamaz.',
  },
  {
    id: 'msq-4',
    question: 'Uygun bir DNA şablonu kullanılarak daha kontrollü değişiklik yapılmasına imkân veren onarım yolu hangisidir?',
    options: ['NHEJ', 'HDR', 'Fotosentez', 'Difüzyon'],
    correctIndex: 1,
    explanation: 'HDR (Homoloji Yönlendirmeli Onarım), verilen DNA şablonuna göre hassas onarım yapılmasını sağlar.',
  },
  {
    id: 'msq-5',
    question: 'Animasyonun sonunda vurgulanan bilimsel uyarı aşağıdakilerden hangisidir?',
    options: [
      'Gen düzenleme her zaman %100 hatasız çalışır',
      'Gen düzenleme yalnızca bir kez denenebilir',
      'Gen düzenleme her zaman başarılı olmayabilir ve istenmeyen (hedef dışı) değişiklikler oluşabilir',
      'DNA onarımı hiçbir hücrede gerçekleşmez',
    ],
    correctIndex: 2,
    explanation: 'Bilimsel doğruluk gereği hedef dışı etkiler, indel oluşumu ve düzenleme veriminin değişkenliği dikkate alınmalıdır.',
  },
];
