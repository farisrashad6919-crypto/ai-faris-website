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

/**
 * Real photographs Faris supplied on 11 December 2026. No generated,
 * composited or upscaled material belongs in this list.
 */
export const proofMedia: ProofMediaItem[] = [
  {
    id: "live-lesson-desk",
    trackIds: ["ielts", "business", "general"],
    src: "/images/landing/classes/class-live-lesson-faris-01.jpg",
    alt: text(
      "Faris in a checked shirt and headset at his desk, with a monitor beside him showing his lesson slides",
      {
        ar: "فارس بقميص كاروهات وسماعة رأس على مكتبه، وإلى جانبه شاشة تعرض شرائح الحصة",
        tr: "Faris masasında ekose gömlek ve kulaklıkla; yanındaki monitörde ders slaytları görünüyor",
        es: "Faris con camisa de cuadros y auriculares en su escritorio, con un monitor al lado mostrando sus diapositivas de clase",
        it: "Faris con camicia a quadri e cuffie alla scrivania, con un monitor accanto che mostra le sue slide della lezione",
        de: "Faris im karierten Hemd mit Headset am Schreibtisch, daneben ein Monitor mit seinen Unterrichtsfolien",
        fr: "Faris en chemise à carreaux et casque à son bureau, un écran à côté montrant ses diapositives de cours",
        uk: "Фарис у картатій сорочці з гарнітурою за столом, поруч монітор зі слайдами уроку",
      },
    ),
    caption: text("Live lesson", {
      ar: "حصة مباشرة",
      tr: "Canlı ders",
      es: "Clase en vivo",
      it: "Lezione live",
      de: "Live-Unterricht",
      fr: "Cours en direct",
      uk: "Живий урок",
    }),
  },
  {
    id: "lesson-prep-desk",
    trackIds: ["ielts", "business", "general"],
    src: "/images/landing/classes/class-lesson-prep-faris-01.jpg",
    alt: text(
      "Faris at his desk in profile, with a dictionary in the foreground and his own video tile on the monitor",
      {
        ar: "فارس على مكتبه من الجانب، وأمامه قاموس وعلى الشاشة صورته في الحصة",
        tr: "Faris masasında yandan; önünde bir sözlük, monitörde kendi görüntüsü",
        es: "Faris de perfil en su escritorio, con un diccionario en primer plano y su propia imagen en el monitor",
        it: "Faris di profilo alla scrivania, con un dizionario in primo piano e la sua immagine sul monitor",
        de: "Faris im Profil am Schreibtisch, im Vordergrund ein Wörterbuch und auf dem Monitor sein eigenes Videobild",
        fr: "Faris de profil à son bureau, un dictionnaire au premier plan et sa propre image sur l'écran",
        uk: "Фарис у профіль за столом, на передньому плані словник, а на моніторі його власне відео",
      },
    ),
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
  {
    id: "teaching-desk",
    trackIds: ["ielts", "business", "general"],
    src: "/images/landing/classes/class-teaching-desk-faris-01.jpg",
    alt: text(
      "Faris seated at the desk where he teaches, with his certificates on the wall behind him",
      {
        ar: "فارس جالس على مكتبه الذي يدرّس عليه، وخلفه شهاداته على الحائط",
        tr: "Faris ders verdiği masada oturuyor; arkasındaki duvarda sertifikaları var",
        es: "Faris sentado en el escritorio donde enseña, con sus certificados en la pared detrás",
        it: "Faris seduto alla scrivania dove insegna, con i suoi certificati sulla parete dietro di lui",
        de: "Faris an dem Schreibtisch, an dem er unterrichtet, mit seinen Zertifikaten an der Wand dahinter",
        fr: "Faris assis au bureau où il enseigne, avec ses certificats au mur derrière lui",
        uk: "Фарис за столом, за яким викладає, а на стіні позаду його сертифікати",
      },
    ),
    caption: text("At my teaching desk", {
      ar: "على مكتب التدريس",
      tr: "Ders masamda",
      es: "En mi escritorio de clases",
      it: "Alla mia scrivania di lavoro",
      de: "An meinem Unterrichtstisch",
      fr: "À mon bureau de cours",
      uk: "За моїм робочим столом",
    }),
  },
  {
    id: "classroom-cafe",
    trackIds: ["ielts", "business", "general"],
    src: "/images/landing/classes/class-classroom-cafe-faris-01.jpg",
    alt: text(
      "A laptop on a cafe table with the online classroom open on screen, a headset and keys beside it",
      {
        ar: "حاسوب على طاولة مقهى وفيه غرفة الصف الإلكترونية مفتوحة، وبجانبه سماعة ومفاتيح",
        tr: "Kafe masasında çevrimiçi sınıfın açık olduğu bir dizüstü bilgisayar; yanında kulaklık ve anahtarlar",
        es: "Un portátil en una mesa de cafetería con el aula virtual abierta, junto a unos auriculares y llaves",
        it: "Un portatile su un tavolo di caffè con l'aula virtuale aperta, con cuffie e chiavi accanto",
        de: "Ein Laptop auf einem Cafétisch mit geöffnetem Online-Klassenzimmer, daneben Kopfhörer und Schlüssel",
        fr: "Un ordinateur portable sur une table de café avec la salle de classe en ligne ouverte, un casque et des clés à côté",
        uk: "Ноутбук на столику в кафе з відкритим онлайн-класом, поруч гарнітура й ключі",
      },
    ),
    caption: text("Teaching from a cafe", {
      ar: "التدريس من المقهى",
      tr: "Kafeden ders vermek",
      es: "Enseñar desde una cafetería",
      it: "Insegnare da un bar",
      de: "Unterrichten aus dem Café",
      fr: "Enseigner depuis un café",
      uk: "Викладання з кафе",
    }),
  },
];

export function getMediaForTrack(trackId: ProofMediaItem["trackIds"][number]) {
  return proofMedia.filter((item) => item.trackIds.includes(trackId));
}
