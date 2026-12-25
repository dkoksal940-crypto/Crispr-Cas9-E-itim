import type { BadgeDef } from '../types/crispr';

export const BADGE_DEFINITIONS: BadgeDef[] = [
  {
    id: 'genetik-arastirmacisi',
    title: 'Genetik Araştırmacısı',
    description: 'Genetiğin temel kavramlarını keşfetmeye başladın ve ilk bulgularını kaydettin.',
    requirementText: 'En az 3 konu tamamla veya 50 puana ulaş.',
    accent: 'cyan',
  },
  {
    id: 'dna-uzmani',
    title: 'DNA Uzmanı',
    description: 'Baz eşleşmelerini ve mutasyon kavramını doğru şekilde analiz edebiliyorsun.',
    requirementText: 'Gen Eşleştirme oyununu tamamla veya 6 DNA/mutasyon sorusunu doğru çöz.',
    accent: 'blue',
  },
  {
    id: 'crispr-kasifi',
    title: 'CRISPR Kaşifi',
    description: 'Fare modeli üzerinden CRISPR-Cas9 yolculuğunun tüm aşamalarını inceledin.',
    requirementText: '7 aşamalı animasyon ve mini testi tamamla ya da 6 konuyu bitir.',
    accent: 'violet',
  },
  {
    id: 'cas9-ustasi',
    title: 'Cas9 Ustası',
    description: 'Hedef geni, PAM dizisini ve rehber RNA uyumunu ustalıkla yönetebiliyorsun.',
    requirementText: 'Hastalıklı Geni Bul ve CRISPR Laboratuvarı oyunlarını tamamla.',
    accent: 'emerald',
  },
  {
    id: 'gen-duzenleme-uzmani',
    title: 'Gen Düzenleme Uzmanı',
    description: 'Bilimsel doğruluk, oyun görevleri ve bilgi testlerinde üstün başarı gösterdin.',
    requirementText: '350 puana ulaş ve en az 3 eğitici oyunu tamamla.',
    accent: 'amber',
  },
];
