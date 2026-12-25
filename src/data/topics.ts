import type { TopicItem } from '../types/crispr';

export const TOPICS: TopicItem[] = [
  {
    id: 'dna-nedir',
    order: 1,
    group: 'temel',
    category: 'dna-gen-kromozom',
    title: 'DNA Nedir?',
    subtitle: 'Canlıların genetik bilgi deposu ve çift sarmal yapısı',
    summary:
      'DNA (Deoksiribonükleik Asit), tüm hücreli canlıların büyüme, gelişme ve yaşamsal faaliyetleri için gereken yönergeleri taşıyan moleküldür.',
    details: [
      'DNA, birbirine sarılı iki iplikten oluşan çift sarmal yapıdadır.',
      'Bu iplikler nükleotid adı verilen yapı taşlarından meydana gelir. Her nükleotidde şeker (deoksiriboz), fosfat ve azotlu organik baz bulunur.',
      'Dört temel baz vardır: Adenin (A), Timin (T), Guanin (G) ve Sitozin (C).',
      'Karşılıklı zincirlerde daima A ile T (ikili hidrojen bağı), G ile C (üçlü hidrojen bağı) eşleşir.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Dev Tarif Kitabı',
    analogyText:
      'DNA, bir hücrenin içindeki dev bir yemek kitabı gibidir. Sadece 4 harflik (A, T, G, C) bir alfabe kullanarak canlıdaki tüm proteinlerin nasıl yapılacağını yazar.',
    keyTerms: [
      { term: 'Nükleotid', desc: 'DNA’nın fosfat, şeker ve bazdan oluşan temel yapı birimi.' },
      { term: 'Çift Sarmal', desc: 'DNA’nın bükülmüş merdiveni andıran üç boyutlu şekli.' },
      { term: 'Baz Eşleşmesi', desc: 'A–T ve G–C arasındaki tamamlayıcı hidrojen bağı kuralı.' },
    ],
    diagramType: 'dna',
    checkQuestions: [
      {
        id: 't1-q1',
        question: 'Bir DNA zincirinde Adenin (A) bazının karşısına hangisi gelir?',
        options: ['Guanin (G)', 'Timin (T)', 'Sitozin (C)', 'Urasil (U)'],
        correctIndex: 1,
        explanation: 'DNA’da Adenin (A) ile Timin (T), Guanin (G) ile Sitozin (C) eşleşir.',
      },
      {
        id: 't1-q2',
        question: 'DNA molekülü hangi dört organik bazdan oluşur?',
        options: ['A, T, G, U', 'A, T, G, C', 'A, B, C, D', 'C, G, U, T'],
        correctIndex: 1,
        explanation: 'DNA’da Urasil yerine Timin bulunur; dört baz A, T, G ve C’dir.',
      },
      {
        id: 't1-q3',
        question: 'DNA’nın şeker-fosfat omurgası ne işe yarar?',
        options: [
          'Merdivenin yan kollarını oluşturarak bazları bir arada tutar',
          'Yalnızca enerji üretir',
          'Hücre zarını eritir',
          'Sadece virüslerde bulunur',
        ],
        correctIndex: 0,
        explanation: 'Şeker ve fosfat molekülleri kovalent bağlarla bağlanarak DNA’nın dayanıklı dış omurgasını oluşturur.',
      },
    ],
  },
  {
    id: 'rna-nedir',
    order: 2,
    group: 'temel',
    category: 'dna-gen-kromozom',
    title: 'RNA Nedir?',
    subtitle: 'DNA’daki bilgiyi taşıyan ve uygulayan tek zincirli molekül',
    summary:
      'RNA (Ribonükleik Asit), DNA’daki genetik bilgiyi okuyup protein üretimine taşıyan ve hücrede çeşitli görevler üstlenen tek zincirli bir nükleik asittir.',
    details: [
      'DNA genellikle çift zincirli iken RNA çoğunlukla tek zincirlidir ve şekeri ribozdur.',
      'RNA’da Timin (T) bazı bulunmaz; bunun yerine Urasil (U) bazı yer alır. Adenin (A) ile Urasil (U) eşleşir.',
      'Üç temel türü mRNA (mesajcı), tRNA (taşıyıcı) ve rRNA (ribozomal) protein sentezinde görev alır.',
      'CRISPR-Cas9 sisteminde ise özel olarak tasarlanan rehber RNA (gRNA), Cas9 proteinini hedef DNA dizisine götürür.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Tarifin Kopya Kâğıdı',
    analogyText:
      'Ana tarif kitabı (DNA) kütüphanede güvende kalır. RNA ise o kitaptan alınan tek sayfalık fotokopi gibidir; mutfağa (ribozoma) gider ve tarifin uygulanmasını sağlar.',
    keyTerms: [
      { term: 'Urasil (U)', desc: 'RNA’da Timin (T) yerine bulunan ve Adenin ile eşleşen baz.' },
      { term: 'Riboz', desc: 'RNA’nın yapısında yer alan beş karbonlu şeker molekülü.' },
      { term: 'Tek Zincir', desc: 'RNA’nın esnek kıvrımlarla farklı görevlere uyum sağlamasını sağlar.' },
    ],
    diagramType: 'rna',
    checkQuestions: [
      {
        id: 't-rna-q1',
        question: 'RNA molekülünde Timin (T) bazının yerine hangi baz bulunur?',
        options: ['Guanin (G)', 'Urasil (U)', 'Sitozin (C)', 'Adenin (A)'],
        correctIndex: 1,
        explanation: 'RNA’nın dört organik bazı A, U, G ve C’dir; Timin yerine Urasil yer alır.',
      },
      {
        id: 't-rna-q2',
        question: 'CRISPR-Cas9 sisteminde hangi RNA türü Cas9 proteinini hedef DNA’ya yönlendirir?',
        options: ['Rehber RNA (gRNA)', 'Sadece tRNA', 'Yalnızca rRNA', 'Lipit RNA'],
        correctIndex: 0,
        explanation: 'Rehber RNA (gRNA), hedef DNA dizisine tamamlayıcı yapısıyla Cas9’un adres bulmasını sağlar.',
      },
      {
        id: 't-rna-q3',
        question: 'DNA ile RNA arasındaki temel yapısal farklardan biri hangisidir?',
        options: [
          'RNA genellikle tek zincirli olup şeker olarak riboz taşır',
          'RNA’da hiç organik baz bulunmaz',
          'DNA sadece sitoplazmada bulunur',
          'RNA hücrede hiç üretilemez',
        ],
        correctIndex: 0,
        explanation: 'DNA çift sarmallı ve deoksiribozludur; RNA ise çoğunlukla tek zincirli ve riboz şekerlidir.',
      },
    ],
  },
  {
    id: 'gen-nedir',
    order: 3,
    group: 'temel',
    category: 'dna-gen-kromozom',
    title: 'Gen Nedir?',
    subtitle: 'DNA üzerindeki anlamlı bilgi birimleri',
    summary:
      'Gen, DNA üzerinde belirli bir proteini veya işlevsel RNA’yı kodlayan anlamlı nükleotid dizisidir.',
    details: [
      'Bir DNA molekülü boyunca yüzlerce ya da binlerce farklı gen arka arkaya sıralanabilir.',
      'Genler; göz rengi, enzim üretimi, hücre bölünmesinin düzenlenmesi gibi kalıtsal özelliklerin temel kodlarını içerir.',
      'Gen ifadesi, hücrenin o genin bilgisini okuyarak RNA ve protein üretme sürecidir.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Kitaptaki Tek Bir Tarif',
    analogyText:
      'Eğer DNA dev bir kitap ise, her bir gen o kitaptaki belirli bir sayfa ya da tek bir yemek tarifidir.',
    keyTerms: [
      { term: 'Gen Bölgesi', desc: 'Belirli bir protein veya RNA sentezinden sorumlu DNA kesiti.' },
      { term: 'Protein Kodlama', desc: 'Baz dizisindeki bilginin amino asit sırasına çevrilmesi.' },
      { term: 'Alel', desc: 'Aynı genin farklı varyasyonları (ör. farklı çiçek renkleri).' },
    ],
    diagramType: 'gene',
    checkQuestions: [
      {
        id: 't2-q1',
        question: 'Gen için aşağıdakilerden hangisi en doğru tanımdır?',
        options: [
          'Hücre zarındaki yağ molekülüdür',
          'DNA üzerinde belirli bir proteini veya RNA’yı kodlayan anlamlı bölgedir',
          'Kromozomun dış kılıfıdır',
          'Yalnızca bakterilerde bulunan organeldir',
        ],
        correctIndex: 1,
        explanation: 'Gen, DNA dizisi içindeki işlevsel ve kalıtsal bilgi birimidir.',
      },
      {
        id: 't2-q2',
        question: 'Aynı bireyin farklı hücrelerinde (ör. kas ve sinir) aynı genler bulunmasına rağmen hücreler neden farklıdır?',
        options: [
          'Farklı hücrelerde DNA tamamen farklıdır',
          'Farklı genler aktif veya pasif hâlde çalıştırılır',
          'Kas hücrelerinde DNA yoktur',
          'Sinir hücreleri sadece RNA taşır',
        ],
        correctIndex: 1,
        explanation: 'Tüm vücut hücreleri temelde aynı DNA’yı taşır ancak her hücre tipi kendine özgü genleri aktif kullanır.',
      },
    ],
  },
  {
    id: 'kromozom-nedir',
    order: 4,
    group: 'temel',
    category: 'dna-gen-kromozom',
    title: 'Kromozom Nedir?',
    subtitle: 'DNA’nın hücre çekirdeğine sığmasını sağlayan paketlenmiş hâli',
    summary:
      'Kromozom, uzun DNA zincirinin histon adı verilen proteinler etrafına sarılarak düzenli ve sıkı biçimde paketlenmiş yapısıdır.',
    details: [
      'İnsan vücut hücrelerinin çekirdeğinde toplam yaklaşık 2 metre uzunluğunda DNA bulunur.',
      'Bu uzun DNA, proteinlerle sarılarak mikroskobik çekirdeğe sığacak kromatin ve kromozomlara dönüşür.',
      'İnsanlarda genellikle 46 (23 çift), laboratuvar farelerinde ise 40 (20 çift) kromozom bulunur.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Makara ve İplik',
    analogyText:
      'Kromozom, kilometrelerce uzunluktaki bir dikiş ipliğinin (DNA) düğümlenmemesi için düzenli makaralara (histon proteinleri) sarılmış hâli gibidir.',
    keyTerms: [
      { term: 'Histon', desc: 'DNA’nın etrafına sarıldığı özel paketleyici protein.' },
      { term: 'Kromatin', desc: 'Hücre bölünmezken DNA ve proteinlerin oluşturduğu gevşek ağ.' },
      { term: 'Çekirdek', desc: 'Ökaryotik hücrelerde kromozomların korunduğu yönetim merkezi.' },
    ],
    diagramType: 'chromosome',
    checkQuestions: [
      {
        id: 't3-q1',
        question: 'Büyükten küçüğe doğru genetik yapı sıralaması hangisidir?',
        options: [
          'Nükleotid > Gen > DNA > Kromozom',
          'Kromozom > DNA > Gen > Nükleotid',
          'Gen > Kromozom > Nükleotid > DNA',
          'DNA > Kromozom > Nükleotid > Gen',
        ],
        correctIndex: 1,
        explanation: 'Kromozom DNA ve proteinlerden oluşur; DNA genleri, genler de nükleotid dizilerini içerir.',
      },
      {
        id: 't3-q2',
        question: 'DNA’nın kromozom şeklinde paketlenmesinin temel avantajı nedir?',
        options: [
          'DNA’nın hücre çekirdeğine düzenli sığması ve bölünme sırasında korunması',
          'Bazların yerini değiştirmesi',
          'Hücrenin oksijen tüketmesini engellemesi',
          'Tüm genleri silmesi',
        ],
        correctIndex: 0,
        explanation: 'Paketleme sayesinde DNA kırılmadan korunur ve hücre bölünürken eşit dağıtılır.',
      },
    ],
  },
  {
    id: 'mutasyon-nedir',
    order: 5,
    group: 'temel',
    category: 'mutasyon',
    title: 'Genetik Mutasyon Nedir?',
    subtitle: 'DNA dizisindeki kalıcı veya geçici değişiklikler',
    summary:
      'Mutasyon, DNA’daki nükleotid dizisinde meydana gelen baz değişimi, eklenme (insersiyon) veya eksilme (delesyon) gibi farklılıklardır.',
    details: [
      'Bazı mutasyonlar hücreye hiçbir etki etmez (nötr), bazıları zararlı olabilir, nadiren de avantajlı yeni özellikler kazandırabilir.',
      'Nokta mutasyonu tek bir harfin değişmesidir (ör. A yerine G gelmesi).',
      'Çerçeve kayması, 1 veya 2 bazın eklenmesi ya da silinmesiyle okuma düzeninin bozulmasıdır.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Yazım Hatası',
    analogyText:
      'Bir cümlede “KAPI” yerine “KATI” yazmak tek harf değişimine (nokta mutasyonu), bir harfi tamamen silmek ise cümlenin anlamının kaymasına benzer.',
    keyTerms: [
      { term: 'Nokta Mutasyonu', desc: 'DNA dizisinde tek bir bazın başka bir bazla yer değiştirmesi.' },
      { term: 'Delesyon / İnsersiyon', desc: 'Diziden baz eksilmesi veya diziye baz eklenmesi (indel).' },
      { term: 'Kalıtsal / Somatik', desc: 'Üreme hücresindeyse yavruya geçer, vücut hücresindeyse bireyle sınırlıdır.' },
    ],
    diagramType: 'mutation',
    checkQuestions: [
      {
        id: 't4-q1',
        question: 'Mutasyonlar hakkında aşağıdakilerden hangisi doğrudur?',
        options: [
          'Tüm mutasyonlar mutlaka hastalık yapar',
          'Mutasyonlar nötr, zararlı veya nadiren faydalı olabilir',
          'Mutasyonlar yalnızca radyasyonla oluşur',
          'Mutasyonlar DNA’yı değil sadece hücre duvarını etkiler',
        ],
        correctIndex: 1,
        explanation: 'Mutasyonun etkisi, değişikliğin gerçekleştiği gene ve proteinin işlevine bağlıdır.',
      },
      {
        id: 't4-q2',
        question: 'Bir DNA dizisinden 1 bazın silinmesi ne tür bir mutasyondur?',
        options: ['Delesyon', 'Translokasyon', 'Replikasyon', 'Transkripsiyon'],
        correctIndex: 0,
        explanation: 'DNA dizisinden bir veya daha fazla nükleotidin eksilmesine delesyon denir.',
      },
    ],
  },
  {
    id: 'crispr-nedir',
    order: 6,
    group: 'temel',
    category: 'crispr-cas9',
    title: 'CRISPR Nedir?',
    subtitle: 'Bakterilerin doğal bağışıklık hafızasından doğan teknoloji',
    summary:
      'CRISPR, bakterilerin kendilerine daha önce saldıran virüslerin DNA parçalarını sakladığı tekrarlı DNA dizisi arşividir.',
    details: [
      'Açılımı: Clustered Regularly Interspaced Short Palindromic Repeats (Düzenli Aralıklarla Bölünmüş Kısa Palindromik Tekrarlar).',
      'Doğada bakteriler bu arşiv sayesinde aynı virüs tekrar geldiğinde onu tanır ve savunma yapar.',
      'Bilim insanları bu doğal sistemi programlanabilir bir gen düzenleme aracına uyarlamıştır.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Arananlar Dosyası',
    analogyText:
      'CRISPR, bakterinin virüslere ait “arananlar fotoğraf albümü” gibidir. Aynı virüs geri döndüğünde albümden eşleştirilerek hemen fark edilir.',
    keyTerms: [
      { term: 'Palindromik Tekrar', desc: 'DNA üzerinde belirli aralıklarla yinelenen kısa koruyucu diziler.' },
      { term: 'Ara Parça (Spacer)', desc: 'Virüsten kopyalanıp hafızada tutulan benzersiz DNA parçası.' },
      { term: 'Doğal Bağışıklık', desc: 'Bakterilerin faj adı verilen virüslere karşı geliştirdiği savunma.' },
    ],
    diagramType: 'crispr',
    checkQuestions: [
      {
        id: 't5-q1',
        question: 'CRISPR sistemi doğada ilk olarak hangi canlılarda keşfedilmiştir?',
        options: ['Bitkiler', 'Bakteriler ve arkeler', 'Memeli hayvanlar', 'Mantarlar'],
        correctIndex: 1,
        explanation: 'CRISPR, bakteri ve arkelerin virüslere karşı kullandığı doğal bir bağışıklık sistemidir.',
      },
      {
        id: 't5-q2',
        question: 'CRISPR dizilerindeki ara parçalar (spacer) neyi temsil eder?',
        options: [
          'Hücrenin enerji moleküllerini',
          'Daha önce karşılaşılan virüslerden alınan hafıza DNA parçalarını',
          'Hücre zarı proteinlerini',
          'Yalnızca gereksiz atık maddeleri',
        ],
        correctIndex: 1,
        explanation: 'Bu ara parçalar virüsün kimliğini saklar ve rehber RNA üretiminde kalıp görevi görür.',
      },
    ],
  },
  {
    id: 'cas9-nedir',
    order: 7,
    group: 'temel',
    category: 'crispr-cas9',
    title: 'Cas9 Proteini Nedir?',
    subtitle: 'DNA’yı çift zincir olarak kesebilen moleküler makas',
    summary:
      'Cas9 (CRISPR-associated protein 9), rehber RNA’nın yönlendirdiği tam noktada DNA’nın iki zincirini birden kesen bir enzimdir (nükleaz).',
    details: [
      'Cas9 tek başına nereyi keseceğini bilmez; rehber RNA’ya bağlanarak aktif bir kompleks oluşturur.',
      'Hedef DNA dizisi ve uygun PAM dizisi doğrulandığında, Cas9 içindeki iki kesici bölge (HNH ve RuvC) devreye girer.',
      'Oluşan kesik, çift zincir kırığı (DSB) olarak adlandırılır ve hücrenin onarım sistemini tetikler.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Programlanabilir Makas',
    analogyText:
      'Cas9 keskin bir makas gibidir. Kendi başına rastgele kesim yapmaz; eline verilen adres kâğıdına (rehber RNA) bakarak tam işaretlenen yeri keser.',
    keyTerms: [
      { term: 'Endonükleaz', desc: 'DNA zincirini iç kısımlardan kesebilen enzim sınıfı.' },
      { term: 'Çift Zincir Kırığı', desc: 'DNA sarmalının her iki ipliğinin aynı bölgeden kesilmesi.' },
      { term: 'HNH ve RuvC', desc: 'Cas9’un iki ayrı DNA zincirini kesen aktif bölgeleri.' },
    ],
    diagramType: 'cas9',
    checkQuestions: [
      {
        id: 't6-q1',
        question: 'Cas9 proteininin temel görevi nedir?',
        options: [
          'Yeni hücre zarı sentezlemek',
          'Rehber RNA’nın gösterdiği hedef DNA bölgesini kesmek',
          'Sadece ATP üretmek',
          'Kromozomları hücre dışına atmak',
        ],
        correctIndex: 1,
        explanation: 'Cas9 bir nükleaz enzimidir ve rehber RNA ile birlikte hedeflenen DNA noktasında kesik açar.',
      },
      {
        id: 't6-q2',
        question: 'Cas9 proteini rehber RNA olmadan çalışabilir mi?',
        options: [
          'Evet, tüm genleri kendisi bulur',
          'Hayır, hedef diziyi tanımak için rehber RNA’ya ihtiyaç duyar',
          'Sadece geceleri çalışır',
          'Sadece RNA’yı keser',
        ],
        correctIndex: 1,
        explanation: 'Hedef özgüllüğünü sağlayan bileşen rehber RNA’dır; Cas9 onsuz doğru hedefi bulamaz.',
      },
    ],
  },
  {
    id: 'arastirma-ortamlari',
    order: 8,
    group: 'temel',
    category: 'crispr-cas9',
    title: 'In Vitro, In Silico, In Vivo ve Ex Vivo Nedir?',
    subtitle: 'Biyoteknoloji ve CRISPR araştırmalarının 4 temel deney ortamı',
    summary:
      'Gen düzenleme ve ilaç geliştirme araştırmaları tek bir ortamda tamamlanmaz; dijital simülasyondan (in silico) cam laboratuvara (in vitro), korunan dokuya (ex vivo) ve canlı organizmaya (in vivo) uzanan aşamalı testlerle doğrulanır.',
    details: [
      'In Vitro (Cam İçinde): Canlı bir organizmanın kendi doğal ortamı dışında, kontrollü laboratuvar koşullarında (deney tüpü, petri kabı vb.) yapılan çalışmaları ifade eder. Hücre kültürleri, bakteri testleri veya tüp bebek (in vitro fertilizasyon) bu kapsama girer.',
      'In Silico (Silikon/Bilgisayar Ortamında): Deneylerin tamamen bilgisayar simülasyonları, algoritmalar ve yapay zeka modelleri kullanılarak dijital ortamda gerçekleştirilmesidir. İlaç moleküllerinin hedef proteinlerle nasıl etkileşime gireceğini önceden tahmin etmek için sıkça kullanılır.',
      'In Vivo (Canlı İçinde): Deneylerin doğrudan bütün halindeki canlı bir organizma (deney hayvanları, bitkiler veya klinik araştırmalarda insanlar) üzerinde yapılmasıdır. In vitro aşamasını geçen bir ilacın canlı vücudundaki gerçek etkisini görmek için uygulanır.',
      'Ex Vivo (Canlı Dışında): Canlı bir organizmadan alınan doku veya organın, doğal yapısını ve işlevini koruyacak şekilde dış ortamda incelenmesidir. Örneğin; ameliyatla alınan bir dokunun laboratuvarda test edilmesi ex vivo bir çalışmadır.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Uçak Tasarım Aşamaları',
    analogyText:
      'Yeni bir uçak önce bilgisayarda simüle edilir (In Silico), parçaları rüzgâr tünelinde denenir (In Vitro), gerçek kokpit modülü dışarıda test edilir (Ex Vivo) ve son olarak gökyüzünde tam uçuşa çıkar (In Vivo).',
    keyTerms: [
      {
        term: 'In Vitro (Cam İçinde)',
        desc: 'Doğal organizma dışında petri kabı veya deney tüpünde yürütülen hücre kültürü, bakteri testi ve tüp bebek çalışmaları.',
      },
      {
        term: 'In Silico (Bilgisayar Ortamında)',
        desc: 'Algoritmalar, bilgisayar simülasyonları ve yapay zeka ile molekül–protein etkileşimi ve gRNA tahmini.',
      },
      {
        term: 'In Vivo (Canlı İçinde)',
        desc: 'Deney hayvanları, bitkiler veya klinik araştırmalardaki insanlar gibi bütün canlı organizmalar üzerinde yapılan çalışmalar.',
      },
      {
        term: 'Ex Vivo (Canlı Dışında)',
        desc: 'Canlıdan alınan doku veya organın doğal yapısını ve işlevini koruyarak dış ortamda incelenmesi.',
      },
    ],
    diagramType: 'research-models',
    checkQuestions: [
      {
        id: 't-env-q1',
        question:
          'İlaç moleküllerinin hedef proteinlerle nasıl etkileşime gireceğini yapay zeka ve algoritmalarla önceden tahmin etmek hangi çalışma türüdür?',
        options: ['In Vitro', 'In Silico', 'In Vivo', 'Ex Vivo'],
        correctIndex: 1,
        explanation:
          'Bilgisayar simülasyonları, algoritmalar ve yapay zeka modelleri kullanılarak dijital ortamda yapılan çalışmalar In Silico olarak adlandırılır.',
      },
      {
        id: 't-env-q2',
        question:
          'Ameliyatla canlı bir organizmadan alınan bir dokunun doğal yapısını ve işlevini koruyacak şekilde laboratuvarda test edilmesi hangisine örnektir?',
        options: ['Ex Vivo', 'In Silico', 'Sadece In Vivo', 'Mutasyon'],
        correctIndex: 0,
        explanation:
          'Ex Vivo, canlıdan alınan doku veya organın doğal yapısını ve işlevini koruyacak biçimde dış ortamda incelenmesidir.',
      },
      {
        id: 't-env-q3',
        question:
          'In vitro aşamasını geçen bir ilacın bütün hâlindeki canlı organizma (deney hayvanı veya insan) vücudundaki gerçek etkisini görmek için yapılan deney hangisidir?',
        options: ['In Silico', 'In Vitro', 'In Vivo', 'Ex Vivo'],
        correctIndex: 2,
        explanation:
          'In Vivo, deneylerin doğrudan bütün halindeki canlı organizma üzerinde uygulanmasını ifade eder.',
      },
    ],
  },
  {
    id: 'grna-nedir',
    order: 9,
    group: 'mekanizma',
    category: 'grna-pam',
    title: 'Rehber RNA (gRNA) Nedir?',
    subtitle: 'Hedef DNA dizisini bulan moleküler navigasyon',
    summary:
      'Rehber RNA, yaklaşık 20 nükleotidlik hedefleyici dizisi sayesinde Cas9 proteinini DNA üzerindeki doğru adrese götüren RNA molekülüdür.',
    details: [
      'gRNA, hedef DNA zinciriyle baz eşleşmesi (tamamlayıcılık) kurarak doğru bölgeyi kontrol eder.',
      'Rehber RNA’nın dizisi değiştirildiğinde aynı Cas9 proteini bambaşka bir gene yönlendirilebilir.',
      'Eğer hedef dışındaki benzer bir diziye yanlışlıkla bağlanırsa “hedef dışı etki” (off-target) riski doğabilir.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Anahtar–Kilit ve GPS',
    analogyText:
      'Rehber RNA, Cas9 makasına takılan bir GPS adresi ya da yalnızca belirli bir kilidi (hedef DNA dizisi) açan özel bir anahtar gibidir.',
    keyTerms: [
      { term: 'Tamamlayıcılık', desc: 'RNA ile DNA bazlarının (A-U/T, G-C) birbirine tam uyması.' },
      { term: 'sgRNA', desc: 'Tek zincir hâlinde birleştirilmiş pratik rehber RNA formu.' },
      { term: 'Hedef Dışı Etki', desc: 'Benzer başka bir DNA bölgesinin istenmeden tanınması.' },
    ],
    diagramType: 'grna',
    checkQuestions: [
      {
        id: 't7-q1',
        question: 'CRISPR-Cas9’da farklı bir geni hedeflemek için genellikle ne değiştirilir?',
        options: ['Hücrenin sıcaklığı', 'Rehber RNA dizisi', 'Kromozom sayısı', 'Hücre çekirdeği zarı'],
        correctIndex: 1,
        explanation: 'Cas9 aynı kalır; yalnızca hedef DNA’ya uyumlu yaklaşık 20 bazlık rehber RNA dizisi yenilenir.',
      },
      {
        id: 't7-q2',
        question: 'Rehber RNA’nın DNA üzerindeki hedefini tanıması hangi ilkeye dayanır?',
        options: [
          'Tamamlayıcı baz eşleşmesine',
          'Elektromanyetik çekime',
          'Sıcaklık farkına',
          'Su basıncına',
        ],
        correctIndex: 0,
        explanation: 'Rehber RNA, hedef DNA zincirinin baz sırasıyla hidrojen bağı yaparak tam eşleşme kurar.',
      },
    ],
  },
  {
    id: 'pam-nedir',
    order: 10,
    group: 'mekanizma',
    category: 'grna-pam',
    title: 'PAM Dizisi Nedir?',
    subtitle: 'Cas9’un kesim öncesi aradığı güvenlik işareti',
    summary:
      'PAM (Protospacer Adjacent Motif), hedef DNA bölgesinin hemen bitişiğinde bulunan ve Cas9’un DNA’ya bağlanabilmesi için zorunlu kısa bir dizidir.',
    details: [
      'En yaygın kullanılan SpCas9 proteini için PAM dizisi “NGG” biçimindedir (N: herhangi bir baz; G: Guanin).',
      'Cas9 önce DNA boyunca PAM dizilerini tarar; uygun PAM görmezse rehber RNA hedefe benzese bile kesim yapmaz.',
      'Doğada bu kural, bakterinin kendi CRISPR hafızasını yanlışlıkla kesmesini önleyen bir güvenlik kilididir.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Durak Tabelası',
    analogyText:
      'PAM dizisi, Cas9’un “Burada dur ve kimlik kontrolü yap!” diyen kırmızı durak tabelası gibidir. Tabela yoksa makas hiç durmadan yoluna devam eder.',
    keyTerms: [
      { term: 'NGG', desc: 'En yaygın SpCas9 enziminin tanıdığı 3 bazlık PAM dizisi.' },
      { term: 'Bağlanma Kilidi', desc: 'PAM yoksa Cas9’un hedef DNA’yı açıp kesememesi kuralı.' },
      { term: 'Öz-Koruma', desc: 'Bakterinin kendi CRISPR dizisini kesmekten korunma yolu.' },
    ],
    diagramType: 'pam',
    checkQuestions: [
      {
        id: 't8-q1',
        question: 'En yaygın Cas9 (SpCas9) proteininin tanıdığı PAM dizisi hangisidir?',
        options: ['AAA', 'NGG', 'TTT', 'CAT'],
        correctIndex: 1,
        explanation: 'SpCas9 enzimi hedef bölgenin hemen yanında 5’-NGG-3’ dizisini arar (N herhangi bir baz olabilir).',
      },
      {
        id: 't8-q2',
        question: 'Aşağıdaki dizilerden hangisi NGG kuralına uygun bir PAM dizisidir?',
        options: ['ATG', 'CGG', 'TTC', 'GAA'],
        correctIndex: 1,
        explanation: 'CGG dizisinde ilk baz herhangi bir baz (C), sonraki iki baz ise GG olduğu için NGG kuralına uyar.',
      },
    ],
  },
  {
    id: 'nasil-calisir',
    order: 11,
    group: 'mekanizma',
    category: 'crispr-cas9',
    title: 'CRISPR-Cas9 Nasıl Çalışır?',
    subtitle: 'Bul, tanı, kontrol et, kes ve onar döngüsü',
    summary:
      'CRISPR-Cas9 süreci dört temel aşamada ilerler: kompleks oluşturma, hedef ve PAM tanıma, çift zincir kesimi ve hücresel DNA onarımı.',
    details: [
      '1. Hazırlık: Rehber RNA ile Cas9 proteini bir araya gelerek tek bir kompleks oluşturur.',
      '2. Tarama: Kompleks DNA üzerinde uygun bir PAM dizisi (ör. NGG) arar.',
      '3. Eşleşme ve Kesim: PAM bulunduğunda gRNA hedef DNA ile eşleşir; tam uyum varsa Cas9 iki zinciri de keser.',
      '4. Onarım: Hücrenin kendi tamir enzimleri devreye girer ve kesiyi NHEJ veya HDR yoluyla onarır.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Metin Editöründe “Bul ve Değiştir”',
    analogyText:
      'Tıpkı bir belgede yanlış yazılmış kelimeyi arayıp bulmak, silmek ve yerine yenisini yazmak gibidir; ancak hücrenin kendi onarım kurallarına tabidir.',
    keyTerms: [
      { term: 'Kompleks', desc: 'Cas9 proteini ve rehber RNA’nın birlikte oluşturduğu işlevsel birim.' },
      { term: 'R-Halkası', desc: 'gRNA DNA ile eşleşirken iki DNA zincirinin geçici açıldığı bölge.' },
      { term: 'Onarım Aşaması', desc: 'Kesimden sonra hücrenin devreye soktuğu NHEJ veya HDR süreci.' },
    ],
    diagramType: 'workflow',
    checkQuestions: [
      {
        id: 't9-q1',
        question: 'CRISPR-Cas9 çalışma sırası hangi seçenekte doğru verilmiştir?',
        options: [
          'Kesim → PAM arama → gRNA bağlanma → Onarım',
          'gRNA-Cas9 birleşimi → PAM ve hedef tanıma → Kesim → Onarım',
          'Onarım → Kesim → DNA eşleşmesi → Protein yıkımı',
          'PAM silme → Onarım → Hedef seçme → Kesim',
        ],
        correctIndex: 1,
        explanation: 'Önce kompleks kurulur, ardından PAM ve hedef dizi doğrulanır, sonra kesim ve hücresel onarım gerçekleşir.',
      },
      {
        id: 't9-q2',
        question: 'DNA kesildikten sonra onarımı hangi sistem gerçekleştirir?',
        options: [
          'Hücrenin kendi DNA onarım mekanizmaları',
          'Yalnızca Cas9 proteini',
          'Hücre zarı fosfolipidleri',
          'Dışarıdan verilen ışık dalgası',
        ],
        correctIndex: 0,
        explanation: 'Cas9 sadece kesim yapar; kesilen uçları birleştirme veya yeniden yazma işini hücrenin onarım enzimleri üstlenir.',
      },
    ],
  },
  {
    id: 'dna-onarimi',
    order: 12,
    group: 'mekanizma',
    category: 'onarim',
    title: 'DNA Onarım Mekanizmaları Nelerdir?',
    subtitle: 'NHEJ ile hızlı yapıştırma, HDR ile şablonlu onarım',
    summary:
      'Çift zincir kırığı oluştuğunda hücre hayatta kalmak için kırığı hızla onarmaya çalışır. Başlıca iki yol NHEJ ve HDR’dir.',
    details: [
      'NHEJ (Homolog Olmayan Uç Birleştirme): Şablona ihtiyaç duymaz ve hızlı çalışır. Ancak kırık uçlarda küçük baz eklemeleri veya silmeleri (indel) bırakabilir; bu da genin susturulmasına yol açabilir.',
      'HDR (Homoloji Yönlendirmeli Onarım): Benzer dizilere sahip bir DNA şablonu kullanılarak çalışır. Daha hassastır ve belirli bir dizinin düzeltilmesine ya da yeni bir parçanın eklenmesine olanak tanır.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Bantlamak vs. Yedek Parçayla Onarmak',
    analogyText:
      'NHEJ yırtılan bir sayfayı hızlıca bantlamaya benzer (hızlıdır ama küçük izler bırakabilir). HDR ise aynı sayfanın sağlam bir kopyasına bakarak eksik satırı özenle yeniden yazmaya benzer.',
    keyTerms: [
      { term: 'NHEJ', desc: 'Hızlı, şablonsuz uç birleştirme; küçük ekleme/silmelere açıktır.' },
      { term: 'HDR', desc: 'DNA şablonu kullanan daha hassas ve kontrollü onarım yolu.' },
      { term: 'İndel', desc: 'Onarım sırasında oluşan küçük baz eklenmesi veya silinmesi.' },
    ],
    diagramType: 'repair',
    checkQuestions: [
      {
        id: 't10-q1',
        question: 'Hangi onarım mekanizması bir DNA şablonu kullanarak hassas değişiklik yapılmasına imkân verir?',
        options: ['NHEJ', 'HDR', 'ATP sentezi', 'Ozmoz'],
        correctIndex: 1,
        explanation: 'HDR (Homoloji Yönlendirmeli Onarım), uyumlu bir DNA şablonuna göre hassas onarım gerçekleştirir.',
      },
      {
        id: 't10-q2',
        question: 'NHEJ onarımı sırasında hangi durum sıklıkla gözlenebilir?',
        options: [
          'Küçük baz ekleme veya silmeleri (indel)',
          'Kromozomun tamamen iki katına çıkması',
          'Tüm proteinlerin renk değiştirmesi',
          'DNA’nın RNA’ya dönüşüp yok olması',
        ],
        correctIndex: 0,
        explanation: 'NHEJ hızlı ancak hataya açık olduğu için kesim noktasında küçük indel değişimleri oluşabilir.',
      },
    ],
  },
  {
    id: 'kullanim-alanlari',
    order: 13,
    group: 'mekanizma',
    category: 'uygulama-etik',
    title: 'Gen Düzenlemenin Kullanım Alanları',
    subtitle: 'Tıp, tarım ve temel bilim araştırmalarında CRISPR',
    summary:
      'CRISPR-Cas9, genetik hastalıkların araştırılmasından dayanıklı tarım ürünlerine kadar geniş bir bilimsel alanda incelenmektedir.',
    details: [
      'Tıp ve Araştırma: Bazı kan hastalıkları (ör. orak hücre hastalığı) ve kalıtsal bozukluklar için laboratuvar ve klinik araştırmalarda kullanılmaktadır.',
      'Tarım ve Gıda: Kuraklığa veya bitki hastalıklarına daha dayanıklı bitki çeşitlerinin geliştirilmesinde değerlendirilmektedir.',
      'Temel Biyoloji: Bir genin hücrede hangi görevi üstlendiğini anlamak için gen susturma veya etiketleme çalışmalarında yararlanılır.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Çok Amaçlı Bilim Aleti',
    analogyText:
      'Mikroskop nasıl hücre dünyasını görmemizi sağladıysa, CRISPR da bilim insanlarının genlerin görevini deneysel olarak test etmesini sağlayan güçlü bir araştırma aracıdır.',
    keyTerms: [
      { term: 'Model Organizma', desc: 'Gen işlevlerini incelemek için araştırmalarda kullanılan canlılar.' },
      { term: 'Gen Susturma', desc: 'Bir genin çalışmasını durdurarak etkisini gözlemleme yöntemi.' },
      { term: 'Klinik Araştırma', desc: 'Yeni tedavilerin güvenliğini ve etkisini denetleyen bilimsel süreç.' },
    ],
    diagramType: 'applications',
    checkQuestions: [
      {
        id: 't11-q1',
        question: 'CRISPR-Cas9’un temel bilim araştırmalarındaki önemli katkılarından biri nedir?',
        options: [
          'Belirli bir genin işlevini anlamak için hedefe yönelik değişiklikler yapılabilmesi',
          'Canlıların suya ihtiyacını tamamen ortadan kaldırması',
          'Bakterileri tamamen yok etmesi',
          'Tüm hastalıkları tek günde bitirmesi',
        ],
        correctIndex: 0,
        explanation: 'Bilim insanları bir geni değiştirerek veya susturarak hücrede hangi görevden sorumlu olduğunu araştırabilir.',
      },
      {
        id: 't11-q2',
        question: 'Tarım alanında gen düzenleme araştırmaları genellikle hangi amaçla yapılır?',
        options: [
          'Kuraklığa ve hastalıklara daha dayanıklı bitkiler geliştirmek için',
          'Toprağı tamamen yok etmek için',
          'Güneş ışığını engellemek için',
          'Bitkilerin fotosentezini durdurmak için',
        ],
        correctIndex: 0,
        explanation: 'İklim değişikliklerine ve zararlılara karşı dirençli çeşitler elde etmek önemli araştırma başlıkları arasındadır.',
      },
    ],
  },
  {
    id: 'avantaj-riskler',
    order: 14,
    group: 'mekanizma',
    category: 'uygulama-etik',
    title: 'Avantajları, Riskleri ve Etik Boyut',
    subtitle: 'Bilimsel sorumluluk ve dikkatli değerlendirme',
    summary:
      'CRISPR-Cas9 hızlı ve esnek bir araç olsa da istenmeyen değişiklikler ve toplumsal/etik sorular nedeniyle sıkı kurallarla değerlendirilmelidir.',
    details: [
      'Avantajlar: Önceki gen düzenleme araçlarına göre daha hızlı tasarlanır, daha ekonomiktir ve rehber RNA değiştirilerek farklı hedeflere kolayca uyarlanır.',
      'Riskler: Hedef dışı kesimler (off-target), beklenmeyen onarım sonuçları (mozaiklik) ve her hücrede aynı verimde çalışmaması önemli sınırlılıklardır.',
      'Etik Boyut: Somatik (vücut hücresi) düzenlemeler ile gelecek nesillere geçebilen üreme hücresi (germline) düzenlemeleri birbirinden ayrılır; insan embriyosu üzerinde kalıtsal değişiklikler ciddi etik tartışma konusudur.',
    ],
    analogyTitle: 'Günlük Hayat Benzetmesi: Güçlü Bir Cerrahi Alet',
    analogyText:
      'Güçlü bir cerrahi alet doğru elde ve sıkı güvenlik kurallarıyla hayat kurtarabilir; ancak kontrolsüz veya aceleci kullanım beklenmeyen hasarlara yol açabilir.',
    keyTerms: [
      { term: 'Off-Target (Hedef Dışı)', desc: 'Hedef olmayan benzer bir DNA bölgesinin yanlışlıkla kesilmesi.' },
      { term: 'Mozaiklik', desc: 'Aynı dokudaki bazı hücrelerin düzenlenip bazılarının değişmemesi.' },
      { term: 'Biyoetik', desc: 'Biyoloji ve tıp alanındaki gelişmelerin ahlaki ve toplumsal kurallarını inceleyen alan.' },
    ],
    diagramType: 'pros-cons',
    checkQuestions: [
      {
        id: 't12-q1',
        question: '“Hedef dışı etki (off-target)” ne anlama gelir?',
        options: [
          'Cas9’un yalnızca hedef geni kesmesi',
          'Hedeflenen bölgeye benzeyen başka bir DNA bölgesinin istenmeden kesilmesi',
          'DNA’nın kendini daha hızlı kopyalaması',
          'Rehber RNA’nın ışık yayması',
        ],
        correctIndex: 1,
        explanation: 'Rehber RNA’ya çok benzeyen başka bir DNA bölgesi yanlışlıkla kesildiğinde istenmeyen değişiklikler oluşabilir.',
      },
      {
        id: 't12-q2',
        question: 'Somatik hücre düzenlemesi ile üreme hücresi (germline) düzenlemesi arasındaki temel fark nedir?',
        options: [
          'Hiçbir fark yoktur',
          'Somatik değişiklikler bireyle sınırlıdır; germline değişiklikler sonraki nesillere aktarılabilir',
          'Somatik değişiklikler her zaman daha hızlı kalıtılır',
          'Germline değişiklikler yalnızca bitkilerde görülür',
        ],
        correctIndex: 1,
        explanation: 'Üreme hücrelerindeki değişiklikler gelecek kuşaklara aktarılabileceği için çok daha sıkı etik tartışmalara ve kurallara tabidir.',
      },
    ],
  },
];
