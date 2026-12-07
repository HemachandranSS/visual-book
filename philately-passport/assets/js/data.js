/** TN Philately Passport — official 58 PPCs (booklet index, Oct 2026). */
const PHILATELY_MEDIA_ROOT = "philately-passport/assets/media";

const PHILATELY_PASSPORT_REGIONS = [
    "Chennai City",
    "Central",
    "Western",
    "Southern",
];

const PHILATELY_FAMILY = [
    { id: "me", label: "Me", emoji: "🧑" },
    { id: "wife", label: "Wife", emoji: "👩" },
    { id: "child", label: "Child", emoji: "🧒" },
    { id: "family", label: "Family trip", emoji: "👨‍👩‍👧" },
];

const PHILATELY_DESTINATIONS = [
  // Chennai City (PPCs 1–16)
    { id: 1, page: 12, slug: "chennai-gpo", name: "Chennai GPO", place: "Chennai GPO · 600001", district: "Chennai", region: "Chennai City", category: "Post office" },
    { id: 2, page: 14, slug: "anna-road", name: "Anna Road H.O", place: "Anna Road H.O · Philatelic Bureau · 600002", district: "Chennai", region: "Chennai City", category: "Post office" },
    { id: 3, page: 16, slug: "mylapore", name: "Mylapore", place: "Mylapore H.O · 600004", district: "Chennai", region: "Chennai City", category: "Temple" },
    { id: 4, page: 18, slug: "madras-university", name: "University of Madras", place: "Madras University S.O · 600005", district: "Chennai", region: "Chennai City", category: "Institution" },
    { id: 5, page: 20, slug: "pulicat", name: "Pulicat", place: "Pulicat S.O · 601205", district: "Tiruvallur", region: "Chennai City", category: "Coast" },
    { id: 6, page: 22, slug: "mamallapuram", name: "Mamallapuram", place: "Mamallapuram S.O · 603104", district: "Chengalpattu", region: "Chennai City", category: "Heritage" },
    { id: 7, page: 24, slug: "vedanthangal", name: "Vedanthangal", place: "Vedanthangal B.O · 603314", district: "Chengalpattu", region: "Chennai City", category: "Wildlife" },
    { id: 8, page: 26, slug: "gingee", name: "Gingee Fort", place: "Gingee S.O · 604202", district: "Viluppuram", region: "Chennai City", category: "Fort" },
    { id: 9, page: 28, slug: "pondicherry", name: "Puducherry", place: "Pondicherry H.O · 605001", district: "Puducherry", region: "Chennai City", category: "Heritage" },
    { id: 10, page: 30, slug: "aurobindo-ashram", name: "Sri Aurobindo Ashram", place: "Sri Aurobindo Ashram S.O · 605002", district: "Puducherry", region: "Chennai City", category: "Heritage" },
    { id: 11, page: 32, slug: "tiruvannamalai", name: "Tiruvannamalai", place: "Tiruvannamalai H.O · 606601", district: "Tiruvannamalai", region: "Chennai City", category: "Temple" },
    { id: 12, page: 34, slug: "ramanashramam", name: "Sri Ramanashramam", place: "Sri Ramanashramam S.O · 606603", district: "Tiruvannamalai", region: "Chennai City", category: "Heritage" },
    { id: 13, page: 36, slug: "kanchipuram", name: "Kanchipuram", place: "Kanchipuram H.O · 631501", district: "Kancheepuram", region: "Chennai City", category: "Temple" },
    { id: 14, page: 38, slug: "tiruttani", name: "Tiruttani", place: "Tiruttani S.O · 631209", district: "Tiruvallur", region: "Chennai City", category: "Temple" },
    { id: 15, page: 40, slug: "cmc-vellore", name: "CMC Vellore", place: "CMC Hospital S.O · 632004", district: "Vellore", region: "Chennai City", category: "Institution" },
    { id: 16, page: 42, slug: "vellore-fort", name: "Vellore Fort", place: "Vellore Fort S.O · 632004", district: "Vellore", region: "Chennai City", category: "Fort" },
  // Central (PPCs 17–31)
    { id: 17, page: 46, slug: "tiruchirappalli", name: "Tiruchirappalli", place: "Tiruchirappalli H.O · 620001", district: "Tiruchirappalli", region: "Central", category: "Heritage" },
    { id: 18, page: 48, slug: "srirangam", name: "Srirangam", place: "Srirangam H.O · 620006", district: "Tiruchirappalli", region: "Central", category: "Temple" },
    { id: 19, page: 50, slug: "thogur", name: "Thogur (Kallanai)", place: "Thogur S.O · 613102", district: "Thanjavur", region: "Central", category: "Heritage" },
    { id: 20, page: 52, slug: "thiruvaiyaru", name: "Thiruvaiyaru", place: "Thiruvaiyaru S.O · 613204", district: "Thanjavur", region: "Central", category: "Heritage" },
    { id: 21, page: 54, slug: "thanjavur", name: "Thanjavur", place: "Thanjavur H.O · 613001", district: "Thanjavur", region: "Central", category: "Temple" },
    { id: 22, page: 56, slug: "tiruvarur", name: "Tiruvarur", place: "Tiruvarur H.O · 610001", district: "Tiruvarur", region: "Central", category: "Temple" },
    { id: 23, page: 58, slug: "nagore-dargah", name: "Nagore", place: "Durgashariff S.O · 611002", district: "Nagapattinam", region: "Central", category: "Heritage" },
    { id: 24, page: 60, slug: "vailankanni", name: "Vailankanni", place: "Vailankanni S.O · 611111", district: "Nagapattinam", region: "Central", category: "Heritage" },
    { id: 25, page: 62, slug: "kodikkarai", name: "Kodikkarai", place: "Kodikkarai S.O · 614807", district: "Nagapattinam", region: "Central", category: "Wildlife" },
    { id: 26, page: 64, slug: "swamimalai", name: "Swamimalai", place: "Swamimalai S.O · 612302", district: "Thanjavur", region: "Central", category: "Temple" },
    { id: 27, page: 66, slug: "darasuram", name: "Darasuram", place: "Darasuram S.O · 612702", district: "Thanjavur", region: "Central", category: "Temple" },
    { id: 28, page: 68, slug: "gangaikondacholapuram", name: "Gangaikondacholapuram", place: "Gangaikondacholapuram S.O · 612901", district: "Ariyalur", region: "Central", category: "Temple" },
    { id: 29, page: 70, slug: "vadalur", name: "Vadalur", place: "Vadalur S.O · 607303", district: "Cuddalore", region: "Central", category: "Heritage" },
    { id: 30, page: 72, slug: "chidambaram", name: "Chidambaram", place: "Chidambaram H.O · 608001", district: "Cuddalore", region: "Central", category: "Temple" },
    { id: 31, page: 74, slug: "killai", name: "Pichavaram (Killai)", place: "Killai S.O · 608102", district: "Cuddalore", region: "Central", category: "Nature" },
  // Western (PPCs 32–44)
    { id: 32, page: 78, slug: "lawley-road", name: "Coimbatore (Lawley Road)", place: "Lawley Road S.O · 641003", district: "Coimbatore", region: "Western", category: "City" },
    { id: 33, page: 80, slug: "perur", name: "Perur", place: "Perur Coimbatore S.O · 641010", district: "Coimbatore", region: "Western", category: "Temple" },
    { id: 34, page: 82, slug: "anaikatti", name: "Anaikatti", place: "Anaikatti B.O · 641108", district: "Coimbatore", region: "Western", category: "Wildlife" },
    { id: 35, page: 84, slug: "ishana-vihar", name: "Adiyogi · Isha", place: "Ishana Vihar B.O · 641114", district: "Coimbatore", region: "Western", category: "Landmark" },
    { id: 36, page: 86, slug: "karumathampatti", name: "Karumathampatti", place: "Karumathampatti S.O · 641659", district: "Coimbatore", region: "Western", category: "Heritage" },
    { id: 37, page: 88, slug: "topslip", name: "Topslip", place: "TopSlip B.O · 642133", district: "Coimbatore", region: "Western", category: "Wildlife" },
    { id: 38, page: 90, slug: "udagamandalam", name: "Ooty", place: "Udagamandalam H.O · 643001", district: "The Nilgiris", region: "Western", category: "Hill station" },
    { id: 39, page: 92, slug: "coonoor-railway", name: "Coonoor", place: "Coonoor Railway Station S.O · 643102", district: "The Nilgiris", region: "Western", category: "Heritage" },
    { id: 40, page: 94, slug: "mudumalai", name: "Mudumalai", place: "Mudumalai Sanctuary B.O · 643211", district: "The Nilgiris", region: "Western", category: "Wildlife" },
    { id: 41, page: 96, slug: "tiruchengodu", name: "Tiruchengodu", place: "Tiruchengodu H.O · 637211", district: "Namakkal", region: "Western", category: "Temple" },
    { id: 42, page: 98, slug: "bhavani", name: "Bhavani", place: "Bhavani H.O · 638301", district: "Erode", region: "Western", category: "Temple" },
    { id: 43, page: 100, slug: "hastampatti", name: "Hastampatti", place: "Hasthampatti S.O · 636007", district: "Salem", region: "Western", category: "Heritage" },
    { id: 44, page: 102, slug: "kavalur", name: "Kavalur Observatory", place: "Kavalur B.O · 635701", district: "Tirupattur", region: "Western", category: "Science" },
  // Southern (PPCs 45–58)
    { id: 45, page: 106, slug: "madurai", name: "Madurai", place: "Madurai H.O · 625001", district: "Madurai", region: "Southern", category: "Temple" },
    { id: 46, page: 108, slug: "madurai-bazaar", name: "Madurai (Bazaar)", place: "Madurai Bazaar S.O · 625001", district: "Madurai", region: "Southern", category: "Temple" },
    { id: 47, page: 110, slug: "tiruparankundram", name: "Tirupparankunram", place: "Tiruparankundram S.O · 625005", district: "Madurai", region: "Southern", category: "Temple" },
    { id: 48, page: 112, slug: "alagarkovil", name: "Alagarkoil", place: "Alagarkovil S.O · 625301", district: "Madurai", region: "Southern", category: "Temple" },
    { id: 49, page: 114, slug: "kodaikanal", name: "Kodaikanal", place: "Kodaikanal S.O · 624101", district: "Dindigul", region: "Southern", category: "Hill station" },
    { id: 50, page: 116, slug: "palani", name: "Palani", place: "Palani H.O · 624601", district: "Dindigul", region: "Southern", category: "Temple" },
    { id: 51, page: 118, slug: "kalakad", name: "Kalakad", place: "Kalakad S.O · 627501", district: "Tirunelveli", region: "Southern", category: "Wildlife" },
    { id: 52, page: 120, slug: "courtallam", name: "Courtallam", place: "Courtallam S.O · 627802", district: "Tenkasi", region: "Southern", category: "Nature" },
    { id: 53, page: 122, slug: "rameswaram", name: "Rameswaram", place: "Rameswaram S.O · 623526", district: "Ramanathapuram", region: "Southern", category: "Temple" },
    { id: 54, page: 124, slug: "manapad", name: "Manapad", place: "Manapad S.O · 628209", district: "Thoothukudi", region: "Southern", category: "Coast" },
    { id: 55, page: 126, slug: "tiruchendur", name: "Tiruchendur", place: "Tiruchendur H.O · 628215", district: "Thoothukudi", region: "Southern", category: "Temple" },
    { id: 56, page: 128, slug: "ettaiyapuram", name: "Ettaiyapuram", place: "Ettaiyapuram S.O · 628902", district: "Thoothukudi", region: "Southern", category: "Heritage" },
    { id: 57, page: 130, slug: "muttom", name: "Muttom", place: "Muttom S.O · 629202", district: "Kanniyakumari", region: "Southern", category: "Coast" },
    { id: 58, page: 132, slug: "kanniyakumari", name: "Kanniyakumari", place: "Kanniyakumari S.O · 629702", district: "Kanniyakumari", region: "Southern", category: "Landmark" },
];

function philatelySlug(dest) {
    return String(dest.id).padStart(2, "0") + "-" + dest.slug;
}

function philatelyMediaBase(who, dest) {
    return `${PHILATELY_MEDIA_ROOT}/family/${who}/${philatelySlug(dest)}`;
}