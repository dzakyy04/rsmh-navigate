import {
  NavigationEdge,
  NavigationNode,
  Room,
} from "@/types/navigation";

export type RawPoliRow = {
  grupLokasi: string;
  id: string;
  kodeBagian: string;
  namaBagian: string;
  noLantai: number;
  tpoFarmasi: string;
};

// Data Poli Rawat Jalan aktif sesuai daftar yang diberikan pengguna
export const RAWAT_JALAN_POLI: RawPoliRow[] = [
  { grupLokasi: "REGULAR", id: "218", kodeBagian: "BR10", namaBagian: "KLINIK TUMBUH KEMBANG-PEDIATRIK SOSIAL (TKPS) ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "219", kodeBagian: "BR11", namaBagian: "NEUROLOGI ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "221", kodeBagian: "BR13", namaBagian: "KLINIK GIZI METABOLIK ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "222", kodeBagian: "BS03", namaBagian: "KLINIK NEUROLOGI PAIN & CHEPALGIA", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "224", kodeBagian: "LA02", namaBagian: "RADIOTERAPI", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "225", kodeBagian: "BE04", namaBagian: "KLINIK PKBRS/KLINIK KB", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "226", kodeBagian: "BA00", namaBagian: "KLINIK GIZI", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "GERIATRI", id: "228", kodeBagian: "BQ12", namaBagian: "KLINIK GERIATRI", noLantai: 1, tpoFarmasi: "TPO RAWAT INAP" },
  { grupLokasi: "REGULAR", id: "229", kodeBagian: "MA00", namaBagian: "FORENSIK DAN MEDIKOLEGAL", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "232", kodeBagian: "BG04", namaBagian: "KLINIK PEDODONTI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "233", kodeBagian: "BG05", namaBagian: "KLINIK PENYAKIT MULUT", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "234", kodeBagian: "BG07", namaBagian: "KLINIK PROSTODONTI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "235", kodeBagian: "BG06", namaBagian: "KLINIK PERIODONTI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "236", kodeBagian: "BF10", namaBagian: "KLINIK DERMATOLOGI TROPIS", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "237", kodeBagian: "BF11", namaBagian: "KLINIK DERMATOLOGI ANAK", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "238", kodeBagian: "BQ31", namaBagian: "KLINIK KARDIO-ONKOLOGI DEWASA", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "239", kodeBagian: "BS15", namaBagian: "KLINIK EEG (IRJ)", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "GRAHA", id: "241", kodeBagian: "BB16", namaBagian: "KLINIK NEUROLOGI GRAHA EKSEKUTIF", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "242", kodeBagian: "BJ02", namaBagian: "GENERAL PRACTIONERS GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "245", kodeBagian: "BK00", namaBagian: "BEDAH GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "246", kodeBagian: "BL00", namaBagian: "OBGYN GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "247", kodeBagian: "BM00", namaBagian: "KULIT KELAMIN GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "248", kodeBagian: "BN00", namaBagian: "GIGI GRAHA EXECUTIVE", noLantai: 3, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "249", kodeBagian: "BO00", namaBagian: "MATA GRAHA EXECUTIVE", noLantai: 3, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "250", kodeBagian: "BP00", namaBagian: "THT GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "251", kodeBagian: "BD01", namaBagian: "JIWA GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "253", kodeBagian: "BJ01", namaBagian: "T P K GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "254", kodeBagian: "BU00", namaBagian: "PENYAKIT DALAM GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "255", kodeBagian: "BV00", namaBagian: "SYARAF GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "256", kodeBagian: "BW00", namaBagian: "ANAK GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "257", kodeBagian: "BX00", namaBagian: "GIZI GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "259", kodeBagian: "BU03", namaBagian: "MEDICAL CHECKUP GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "101", kodeBagian: "BU02", namaBagian: "KARDIOLOGI PLUS INTERNIS GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "102", kodeBagian: "KA01", namaBagian: "FISIOTERAPHY GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "103", kodeBagian: "BB18", namaBagian: "ANESTESI GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "104", kodeBagian: "BS14", namaBagian: "PAIN CLINIC GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "106", kodeBagian: "BJ03", namaBagian: "KLINIK HOMECARE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "BHC", id: "108", kodeBagian: "BQ13", namaBagian: "POLI SPJP BHC", noLantai: 1, tpoFarmasi: "TPO BHC" },
  { grupLokasi: "BHC", id: "109", kodeBagian: "BU04", namaBagian: "POLI KKV BHC", noLantai: 1, tpoFarmasi: "TPO BHC" },
  { grupLokasi: "BHC", id: "110", kodeBagian: "BV01", namaBagian: "POLI SYARAF BHC", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "BHC", id: "111", kodeBagian: "KA03", namaBagian: "KLINIK PREVENSI DAN REHABILITASI JANTUNG", noLantai: 1, tpoFarmasi: "TPO BHC" },
  { grupLokasi: "GRAHA", id: "117", kodeBagian: "LA03", namaBagian: "RADIOTERAPI GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "REGULAR", id: "133", kodeBagian: "BH15", namaBagian: "KLINIK INFEKSI DAN IMUNOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "148", kodeBagian: "KA00", namaBagian: "KLINIK REHABILITASI MEDIK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "162", kodeBagian: "BQ29", namaBagian: "KLINIK PEMERIKSAAN VCT", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "175", kodeBagian: "BB13", namaBagian: "KLINIK BEDAH SALURAN PENCERNAAN / DIGESTIF", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "203", kodeBagian: "BI05", namaBagian: "KLINIK OTOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "216", kodeBagian: "BR08", namaBagian: "KLINIK GASTROENTERO HEPATOLOGI ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "231", kodeBagian: "BQ21", namaBagian: "KLINIK MDR", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "119", kodeBagian: "BS07", namaBagian: "KLINIK NEUROVASKULER", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "120", kodeBagian: "BS08", namaBagian: "KLINIK NEUROINTERVENSI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "123", kodeBagian: "BS11", namaBagian: "KLINIK NEUROTRAUMA", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "124", kodeBagian: "BS12", namaBagian: "KLINIK NEUROINFEKSI - IMUNNOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "125", kodeBagian: "BS13", namaBagian: "KLINIK NEUROONKOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "126", kodeBagian: "AA01", namaBagian: "KLINIK CAPD", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "127", kodeBagian: "BI06", namaBagian: "KLINIK ALERGI IMUNOLOGI - THT", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "128", kodeBagian: "BI07", namaBagian: "KLINIK NEUROTOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "129", kodeBagian: "BI08", namaBagian: "KLINIK BRONKOESOFAGOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "130", kodeBagian: "BI09", namaBagian: "KLINIK FASIAL PLASTIK REKONSTRUKSI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "131", kodeBagian: "BH13", namaBagian: "KLINIK PEDIATRIK - OFTALMOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "132", kodeBagian: "BH14", namaBagian: "KLINIK ONKOLOGI MATA", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "135", kodeBagian: "BQ01", namaBagian: "KLINIK PULMONOLOGI", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "136", kodeBagian: "BQ02", namaBagian: "JANTUNG DAN PEMBULUH DARAH", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "137", kodeBagian: "BQ04", namaBagian: "KLINIK GINJAL HIPERTENSI", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "138", kodeBagian: "BQ05", namaBagian: "KLINIK ENDOKRIN METABOLIK DAN DIABETES", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "139", kodeBagian: "BQ07", namaBagian: "KLINIK HEMATOLOGI ONKOLOGI MEDIK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "140", kodeBagian: "BQ08", namaBagian: "KLINIK GASTRO ENTERO HEPATOLOGI", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "141", kodeBagian: "BQ09", namaBagian: "KLINIK REUMATOLOGI", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "143", kodeBagian: "BE01", namaBagian: "KLINIK GINEKOLOGI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "144", kodeBagian: "BE02", namaBagian: "KLINIK ONKOLOGI GINEKOLOGI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "146", kodeBagian: "BG00", namaBagian: "KLINIK GIGI DAN MULUT", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "147", kodeBagian: "BI00", namaBagian: "KLINIK THT TERPADU", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "149", kodeBagian: "085", namaBagian: "KLINIK NEUROLOGI SENTRA", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "151", kodeBagian: "BH08", namaBagian: "KLINIK VITREO RETINA", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "153", kodeBagian: "BB14", namaBagian: "KLINIK PERAWATAN LUKA", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "154", kodeBagian: "BF09", namaBagian: "KLINIK DERMATOLOGI TERPADU", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "155", kodeBagian: "BQ22", namaBagian: "KLINIK PSIKOSOMATIK - PDL", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "156", kodeBagian: "BQ23", namaBagian: "KLINIK KONSUL TERPADU - PDL", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "158", kodeBagian: "BQ25", namaBagian: "KLINIK UMUM TERPADU", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "159", kodeBagian: "BQ26", namaBagian: "KLINIK FARMASI DOT", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "160", kodeBagian: "BQ27", namaBagian: "KLINIK VCT", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "161", kodeBagian: "BQ28", namaBagian: "KLINIK KONSELING VCT", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "163", kodeBagian: "BS05", namaBagian: "KLINIK NEUROBEHAVIOUR, MD, NEUROGERIATRI, DAN NEURORESTORASI", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "165", kodeBagian: "BG02", namaBagian: "KLINIK BEDAH MULUT", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "166", kodeBagian: "BB03", namaBagian: "KLINIK ANESTESI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "168", kodeBagian: "BB05", namaBagian: "KLINIK BEDAH THORAKS KARDIAK DAN VASKULER", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "169", kodeBagian: "BB06", namaBagian: "KLINIK BEDAH SARAF", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "171", kodeBagian: "BB09", namaBagian: "KLINIK BEDAH UROLOGI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "172", kodeBagian: "BB10", namaBagian: "KLINIK ORTHOPAEDI DAN TRAUMATOLOGI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "173", kodeBagian: "BB11", namaBagian: "KLINIK BEDAH PLASTIK REKONSTRUKSI DAN ESTETIK", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "174", kodeBagian: "BB12", namaBagian: "KLINIK BEDAH ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "176", kodeBagian: "BD02", namaBagian: "KLINIK PSIKOSOMATIK (JIWA)", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "177", kodeBagian: "BD03", namaBagian: "KLINIK PSIKIATRIK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "178", kodeBagian: "BD04", namaBagian: "KLINIK PSIKOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "179", kodeBagian: "BE05", namaBagian: "KLINIK UROGINEKOLOGI REKONSTRUKSI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "180", kodeBagian: "BE06", namaBagian: "KLINIK FERTILITAS ENDOKRINOLOGI REPRODUKSI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "181", kodeBagian: "BE07", namaBagian: "KLINIK FETOMATERNAL", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "182", kodeBagian: "BF03", namaBagian: "KLINIK DERMATOLOGI NON INFEKSI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "183", kodeBagian: "BF04", namaBagian: "KLINIK DERMATOLOGI INFEKSI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "184", kodeBagian: "BF05", namaBagian: "KLINIK INFEKSI MENULAR SEKSUAL", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "185", kodeBagian: "BF06", namaBagian: "KLINIK DERMATOLOGI KOSMETIK", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "187", kodeBagian: "BF08", namaBagian: "KLINIK ALERGI IMUNOLOGI - KULIT", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "189", kodeBagian: "BG03", namaBagian: "KLINIK ORTHODONTI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "190", kodeBagian: "BH02", namaBagian: "KLINIK NEURO OPTHALMOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "192", kodeBagian: "BH04", namaBagian: "KLINIK REKONSTRUKSI OKULOPLASTI DAN ONKOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "194", kodeBagian: "BH06", namaBagian: "KLINIK STRABISMUS", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "195", kodeBagian: "BH07", namaBagian: "KLINIK GLAUKOMA", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "196", kodeBagian: "BH09", namaBagian: "KLINIK BEDAH KATARAK DAN LENSA", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "197", kodeBagian: "BH10", namaBagian: "KLINIK DIAGNOSTIK (RUANG)", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "198", kodeBagian: "BH11", namaBagian: "KLINIK REFRAKSI DAN LOW VISION", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "200", kodeBagian: "BI02", namaBagian: "KLINIK ONKOLOGI BEDAH KEPALA LEHER", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "201", kodeBagian: "BI03", namaBagian: "KLINIK RHINOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "202", kodeBagian: "BI04", namaBagian: "KLINIK LARING FARING", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "205", kodeBagian: "BQ16", namaBagian: "KLINIK ALTERNATIF KOMPLEMENTER", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "206", kodeBagian: "BQ17", namaBagian: "KLINIK PENYAKIT TROPIK INFEKSI", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "207", kodeBagian: "BQ18", namaBagian: "KLINIK DOT ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "208", kodeBagian: "BQ19", namaBagian: "KLINIK DM TERPADU", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "209", kodeBagian: "BQ20", namaBagian: "KLINIK DOT DEWASA", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "212", kodeBagian: "BR04", namaBagian: "KLINIK KARDIOLOGI ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "213", kodeBagian: "BR05", namaBagian: "KLINIK PULMONOLOGI ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "214", kodeBagian: "BR06", namaBagian: "KLINIK ALERGI IMUNOLOGI - ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "215", kodeBagian: "BR07", namaBagian: "KLINIK INFEKSI DAN PENYAKIT TROPIK ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "GRAHA", id: "258", kodeBagian: "BU01", namaBagian: "JANTUNG DAN PEMBULUH DARAH GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "1586", kodeBagian: "BL02", namaBagian: "KLINIK BUAH HATI GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "105", kodeBagian: "MA01", namaBagian: "FORENSIK DAN MEDIKOLEGAL GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "GRAHA", id: "244", kodeBagian: "BU05", namaBagian: "MEDICAL CHECK UP STROKE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "REGULAR", id: "188", kodeBagian: "BG01", namaBagian: "KLINIK KONSERVASI GIGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "152", kodeBagian: "BS02", namaBagian: "KLINIK CVD ( STROKE )", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "157", kodeBagian: "BQ24", namaBagian: "KLINIK KARDIOVASKULER", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "164", kodeBagian: "BS06", namaBagian: "KLINIK PALIATIF DAN BEBAS NYERI", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "170", kodeBagian: "BB07", namaBagian: "KLINIK BEDAH ONKOLOGI", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "204", kodeBagian: "BQ15", namaBagian: "KLINIK ALERGI IMUNOLOGI - PDL", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "210", kodeBagian: "BR02", namaBagian: "KLINIK HEMATOLOGI ONKOLOGI ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "217", kodeBagian: "BR09", namaBagian: "KLINIK TERPADU ANAK (IMUNISASI KONSULING)", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "GERIATRI", id: "4226", kodeBagian: "KA01-2", namaBagian: "REHAB MEDIK GERIATRI", noLantai: 1, tpoFarmasi: "TPO RAWAT INAP" },
  { grupLokasi: "GRAHA", id: "243", kodeBagian: "BB17", namaBagian: "PERAWATAN LUKA GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "REGULAR", id: "4207", kodeBagian: "082", namaBagian: "EPILEPSI DAN NEUROFISIOLOGI KLINIS", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "122", kodeBagian: "BS10", namaBagian: "KLINIK NEURO NYERI, NYERI KEPALA", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "145", kodeBagian: "BE03", namaBagian: "KLINIK OBSTETRI DAN GINEKOLOGI SOSIAL", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "191", kodeBagian: "BH03", namaBagian: "KLINIK TINDAKAN NEURO OPTHALMOLOGI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "BHC", id: "107", kodeBagian: "BT01", namaBagian: "POLI JANTUNG DAN PEMBULUH DARAH BHC", noLantai: 1, tpoFarmasi: "TPO BHC" },
  { grupLokasi: "REGULAR", id: "4186", kodeBagian: "081", namaBagian: "KLINIK EPILEPSI", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "GRAHA", id: "4426", kodeBagian: "2026", namaBagian: "CRU", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "REGULAR", id: "4447", kodeBagian: "PAR", namaBagian: "KLINIK PARU", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "REGULAR", id: "4506", kodeBagian: "083", namaBagian: "NEUROMUSKULAR, SARAF PERIFER", noLantai: 3, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "GRAHA", id: "4526", kodeBagian: "BU06", namaBagian: "KLINIK STEM CELL GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "REGULAR", id: "167", kodeBagian: "BB04", namaBagian: "KLINIK BEDAH VASKULER DAN ENDOVASKULER", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "186", kodeBagian: "BF07", namaBagian: "KLINIK TUMOR BEDAH KULIT", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "REGULAR", id: "220", kodeBagian: "BR12", namaBagian: "KLINIK ENDOKRINOLOGI ANAK", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
  { grupLokasi: "GRAHA", id: "4146", kodeBagian: "BD10", namaBagian: "PSIKOLOGI GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "REGULAR", id: "211", kodeBagian: "BR03", namaBagian: "KLINIK NEFROLOGI ANAK", noLantai: 1, tpoFarmasi: "TPO RAWAT JALAN LANTAI 1" },
  { grupLokasi: "GRAHA", id: "4147", kodeBagian: "BM01", namaBagian: "DIVIERS MEDICAL AESTHETIC GRAHA EXECUTIVE", noLantai: 1, tpoFarmasi: "TPO GRAHA EKSEKUTIF" },
  { grupLokasi: "REGULAR", id: "4446", kodeBagian: "144", namaBagian: "KLINIK DERMATOLOGI PEDIATRIK", noLantai: 2, tpoFarmasi: "TPO RAWAT JALAN LANTAI 2" },
];

const ELEVATION_BY_FLOOR: Record<number, number> = {
  1: 0,
  2: 8,
  3: 16,
};

const COLOR_BY_GRUP: Record<string, string> = {
  REGULAR: "#0d7480",
  GRAHA: "#1f3038",
  BHC: "#c83e4d",
  GERIATRI: "#0f766e",
};

export function buildPoliRoomsAndGraph(): {
  rooms: Room[];
  nodes: NavigationNode[];
  edges: NavigationEdge[];
} {
  const rooms: Room[] = [];
  const nodes: NavigationNode[] = [];
  const edges: NavigationEdge[] = [];

  // Filter khusus Grup Lokasi REGULAR (Gedung Rawat Jalan Reguler)
  const byFloor: Record<number, RawPoliRow[]> = { 1: [], 2: [], 3: [] };
  for (const row of RAWAT_JALAN_POLI) {
    if (row.grupLokasi !== "REGULAR") continue;
    const fl = byFloor[row.noLantai] ? row.noLantai : 1;
    byFloor[fl].push(row);
  }

  for (const floorNumber of [1, 2, 3]) {
    const list = byFloor[floorNumber];
    const y = ELEVATION_BY_FLOOR[floorNumber];
    const floorId = `flr-${floorNumber}`;

    // Bagi ke 2 sisi: Barat (x < 0) dan Timur (x > 0)
    const half = Math.ceil(list.length / 2);

    // Kumpulkan titik Z unik per sisi untuk membentuk koridor lurus orthogonal (x = 16 dan x = 40)
    const westCorridorNodes = new Map<number, string>();
    const eastCorridorNodes = new Map<number, string>();

    list.forEach((row, idx) => {
      const isWest = idx < half;
      const sideIdx = isWest ? idx : idx - half;
      const sideTotal = isWest ? half : list.length - half;

      // Susun di dalam Gedung Poli (pusat X = 28, Z = 4, rentang Z = -20 .. +28)
      // Sisi Barat Gedung Poli: x = 10 & 4.5, Sisi Timur Gedung Poli: x = 46 & 51.5
      const col = sideIdx % 2;
      const rowNum = Math.floor(sideIdx / 2);
      const totalRows = Math.ceil(sideTotal / 2);

      const xBase = isWest ? 10 - col * 5.5 : 46 + col * 5.5;
      let zPos: number;
      if (isWest) {
        const zSpan = 29;
        const zStep = totalRows > 1 ? zSpan / (totalRows - 1) : 0;
        zPos = totalRows > 1 ? -6 + rowNum * zStep : 8;
      } else {
        const zSpan = 38;
        const zStep = totalRows > 1 ? zSpan / (totalRows - 1) : 0;
        zPos = totalRows > 1 ? -15 + rowNum * zStep : 4;
      }

      const zRounded = Number(zPos.toFixed(2));
      const nodeId = `n-poli-${row.kodeBagian.toLowerCase()}`;
      const roomId = `rm-poli-${row.kodeBagian.toLowerCase()}`;

      const corridorX = isWest ? 16 : 40;
      const corridorMap = isWest ? westCorridorNodes : eastCorridorNodes;
      let corridorNodeId = corridorMap.get(zRounded);

      if (!corridorNodeId) {
        corridorNodeId = `n-l${floorNumber}-${isWest ? "w" : "e"}-c-${corridorMap.size}`;
        corridorMap.set(zRounded, corridorNodeId);
        nodes.push({
          id: corridorNodeId,
          buildingId: "bld-utama",
          floorId,
          floorNumber,
          label: `Koridor ${isWest ? "Barat" : "Timur"} Lantai ${floorNumber}`,
          type: "corridor",
          x: corridorX,
          y,
          z: zRounded,
        });
      }

      rooms.push({
        id: roomId,
        buildingId: "bld-utama",
        floorId,
        floorNumber,
        name: row.namaBagian,
        code: row.kodeBagian,
        grupLokasi: row.grupLokasi,
        tpoFarmasi: row.tpoFarmasi,
        category: "poliklinik",
        description: `Grup ${row.grupLokasi} • Kode ${row.kodeBagian} • ${row.tpoFarmasi || "Rawat Jalan"}`,
        position: { x: Number(xBase.toFixed(2)), y, z: zRounded },
        size: { width: 4.2, height: 2.6, depth: 2.4 },
        color: COLOR_BY_GRUP[row.grupLokasi] || "#0d7480",
        nodeId,
      });

      nodes.push({
        id: nodeId,
        buildingId: "bld-utama",
        floorId,
        floorNumber,
        label: `${row.namaBagian} (${row.kodeBagian})`,
        type: "room_entrance",
        x: Number(xBase.toFixed(2)),
        y,
        z: zRounded,
      });

      // Hubungkan pintu poli tegak lurus (90 derajat) ke titik koridor tepat di depannya
      const dist = Number(Math.abs(xBase - corridorX).toFixed(1));
      edges.push({
        id: `e-poli-${row.kodeBagian.toLowerCase()}`,
        fromNodeId: corridorNodeId,
        toNodeId: nodeId,
        distance: dist,
        travelTimeSeconds: Math.max(2, Math.round(dist * 1.1)),
        edgeType: "corridor",
        isWheelchairAccessible: true,
        hasStairs: false,
        bidirectional: true,
      });
    });

    // Rangkai titik-titik koridor Barat & Timur secara berurutan (lurus tanpa memotong ruangan)
    const linkCorridorSpine = (
      side: "w" | "e",
      corridorMap: Map<number, string>
    ) => {
      const anchors: { z: number; id: string }[] = [
        { z: -12, id: `n-l${floorNumber}-${side === "w" ? "west" : "east"}-north` },
        { z: 16, id: `n-l${floorNumber}-${side === "w" ? "west" : "east"}-south` },
      ];
      corridorMap.forEach((id, z) => {
        anchors.push({ z, id });
      });
      anchors.sort((a, b) => a.z - b.z);

      for (let k = 0; k < anchors.length - 1; k++) {
        const a = anchors[k];
        const b = anchors[k + 1];
        if (a.id === b.id) continue;
        const d = Math.max(0.5, Number(Math.abs(b.z - a.z).toFixed(1)));
        edges.push({
          id: `e-l${floorNumber}-${side}-seg-${k}`,
          fromNodeId: a.id,
          toNodeId: b.id,
          distance: d,
          travelTimeSeconds: Math.max(1, Math.round(d * 1.1)),
          edgeType: "corridor",
          isWheelchairAccessible: true,
          hasStairs: false,
          bidirectional: true,
        });
      }
    };

    linkCorridorSpine("w", westCorridorNodes);
    linkCorridorSpine("e", eastCorridorNodes);
  }

  return { rooms, nodes, edges };
}
