import { text } from "./locale-copy";
import type { ProofMediaItem } from "./types";

export const portraitAssets = {
  hero: "/images/landing/portraits/hero-faris-main.jpg",
  officeHeadset: "/images/landing/portraits/portrait-faris-01.png",
  formalHeadshot: "/images/landing/portraits/portrait-faris-02.png",
  wideWorkspace: "/images/landing/portraits/portrait-faris-03.png",
  deskPortrait: "/images/landing/portraits/portrait-faris-04.png",
  teachingHoodie: "/images/landing/portraits/portrait-faris-05.JPG",
  teacherTrainer: "/images/landing/portraits/portrait-faris-07.jpg",
  profileClassic: "/images/landing/portraits/portrait-faris-06.JPG",
} as const;

export const proofMedia: ProofMediaItem[] = [
  {
    id: "business-shared-screen",
    trackIds: ["business"],
    src: "/images/faris-teaching-zoom-01.png",
    alt: text("A laptop showing a shared lesson screen with the tutor on video", {
      ar: "حاسوب يعرض شاشة حصة مشتركة مع ظهور المعلم بالفيديو",
      tr: "Öğretmenin görüntüsüyle paylaşılan ders ekranını gösteren bir dizüstü bilgisayar",
      es: "Un portátil que muestra una pantalla de clase compartida con el profesor en vídeo",
      it: "Un portatile che mostra uno schermo di lezione condiviso con il tutor in video",
      de: "Ein Laptop mit geteiltem Unterrichtsbildschirm und dem Tutor im Video",
      fr: "Un ordinateur portable montrant un écran de cours partagé avec le professeur en vidéo",
      uk: "Ноутбук зі спільним екраном уроку та викладачем на відео",
    }),
    caption: text("Shared screen in a live lesson", {
      ar: "شاشة مشتركة داخل حصة مباشرة",
      tr: "Canlı derste paylaşılan ekran",
      es: "Pantalla compartida en una clase en vivo",
      it: "Schermo condiviso in una lezione live",
      de: "Geteilter Bildschirm im Live-Unterricht",
      fr: "Écran partagé pendant un cours en direct",
      uk: "Спільний екран на живому уроці",
    }),
  },
  {
    id: "ielts-lesson-slides",
    trackIds: ["ielts"],
    src: "/images/faris-teaching-zoom-03.png",
    alt: text("A laptop showing lesson slides and notes with the tutor on video", {
      ar: "حاسوب يعرض شرائح الحصة وملاحظاتها مع ظهور المعلم بالفيديو",
      tr: "Öğretmenin görüntüsüyle ders slaytlarını ve notları gösteren bir dizüstü bilgisayar",
      es: "Un portátil que muestra diapositivas y notas de la clase con el profesor en vídeo",
      it: "Un portatile che mostra slide e appunti della lezione con il tutor in video",
      de: "Ein Laptop mit Unterrichtsfolien und Notizen und dem Tutor im Video",
      fr: "Un ordinateur portable montrant les diapositives et notes du cours avec le professeur en vidéo",
      uk: "Ноутбук зі слайдами та нотатками уроку і викладачем на відео",
    }),
    caption: text("Lesson slides and notes", {
      ar: "شرائح الحصة والملاحظات",
      tr: "Ders slaytları ve notlar",
      es: "Diapositivas y notas de la clase",
      it: "Slide e appunti della lezione",
      de: "Unterrichtsfolien und Notizen",
      fr: "Diapositives et notes du cours",
      uk: "Слайди та нотатки уроку",
    }),
  },
  {
    id: "general-lesson-prep",
    trackIds: ["general"],
    src: "/images/faris-workspace-02.webp",
    alt: text("The tutor's desk with a laptop, notebook and lesson notes", {
      ar: "مكتب المعلم عليه حاسوب ودفتر وملاحظات الحصة",
      tr: "Öğretmenin masasında dizüstü bilgisayar, defter ve ders notları",
      es: "El escritorio del profesor con un portátil, un cuaderno y notas de clase",
      it: "La scrivania del tutor con portatile, quaderno e appunti della lezione",
      de: "Der Schreibtisch des Tutors mit Laptop, Notizbuch und Unterrichtsnotizen",
      fr: "Le bureau du professeur avec un ordinateur portable, un carnet et des notes de cours",
      uk: "Стіл викладача з ноутбуком, блокнотом і нотатками до уроку",
    }),
    caption: text("Lesson prep at my desk", {
      ar: "التحضير للحصة على مكتبي",
      tr: "Masamda derse hazırlık",
      es: "Preparación de la clase en mi escritorio",
      it: "Preparazione della lezione alla mia scrivania",
      de: "Unterrichtsvorbereitung an meinem Schreibtisch",
      fr: "Préparation du cours à mon bureau",
      uk: "Підготовка до уроку за моїм столом",
    }),
  },
];

export function getMediaForTrack(trackId: ProofMediaItem["trackIds"][number]) {
  return proofMedia.filter((item) => item.trackIds.includes(trackId));
}
