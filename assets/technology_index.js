const technologyBooks = [
    "https://hemachandranss.github.io/books11/books/visual-books/Django_in_Action_-_Christopher_Trudeau.pdf",
    "https://hemachandranss.github.io/books11/books/visual-books/Django_Visual_Guide_-_Ben_Bloomfield.pdf",
    'https://hemachandranss.github.io/books11/books/visual-books/Eric Matthes - Python Crash Course-No Starch Press (2023)',
    'https://hemachandranss.github.io/books11/books/visual-books/Beyond_the_Basic_Stuff_with_Python_-_Al_Sweigart',
    'https://hemachandranss.github.io/books11/books/visual-books/Dive_into_algorithms_-_Bradford_Tuckfield',
    'https://hemachandranss.github.io/books11/books/visual-books/Object-Oriented_Python_Master_OOP_by_Building_Games_and_GUIs_-_Irv_Kalb',
    'https://hemachandranss.github.io/books11/books/visual-books/Python_Flash_Cards_-_Eric_Matthes',
    'https://hemachandranss.github.io/books11/books/visual-books/The_Recursive_Book_of_Recursion_-_Al_Sweigart',
    'https://hemachandranss.github.io/books11/books/visual-books/The_Big_Book_of_Small_Python_Projects_-_Al_Sweigart',
    'https://hemachandranss.github.io/books17/books/visual-books/Amazon_Web_Services_in_Action_Third_Edition_-_Andreas_Wittig',
    'https://hemachandranss.github.io/books21/books/visual-books/EXCEL_2023__An_Illustrated_Step-by-Step_Guide_for_Beginners_-_Kyle_McAnthony',
    'https://hemachandranss.github.io/books21/books/visual-books/Excel_Your_All-in-One_Illustrated_Guide_-_Michael_Venturino',
    'https://hemachandranss.github.io/books21/books/visual-books/programming-ruby-32-the-pragmatic-programmers-guide',
    'https://hemachandranss.github.io/books21/books/visual-books/Metaprogramming_Ruby_2_Program_Like_the_Ruby_Pros_-_Paolo_Perrotta',
    'https://hemachandranss.github.io/books21/books/visual-books/From_Ruby_to_Elixir_-_Stephen_Bussey',
    'https://hemachandranss.github.io/books21/books/visual-books/(The pragmatic programmers) Dees, Ian_ Marston, Myron - Effective testing with RSpec 3 _ build Ruby apps with confidence-The Pragmatic Bookshelf (2017)',
    'https://hemachandranss.github.io/books21/books/visual-books/agile-web-development-with-rails-7',
    'https://hemachandranss.github.io/books21/books/visual-books/Agile_Web_Development_with_Rails_8_-_Sam_Ruby',
    'https://hemachandranss.github.io/books21/books/visual-books/rails 5 guide',
    'https://hemachandranss.github.io/books21/books/visual-books/rails-5-test-prescriptions-build-a-healthy-codebase-9781680502503-1680502506_compress',
    'https://hemachandranss.github.io/books21/books/visual-books/Rails_Authentication_Authorisation',
    'https://hemachandranss.github.io/books21/books/visual-books/Rails_Debugging',
    'https://hemachandranss.github.io/books21/books/visual-books/Learning Devise for Rails',
    'https://hemachandranss.github.io/books21/books/visual-books/Ruby_on_Rails_Background_Jobs_-_David_Bryant_Copeland',
    'https://hemachandranss.github.io/books21/books/visual-books/Hotwire_Native_for_Rails_Developers_-_Joe_Masilotti',
    'https://hemachandranss.github.io/books21/books/visual-books/modern-front-end-development-for-rails-second-edition-hotwire-stimulus-turbo-and-react',
    'https://hemachandranss.github.io/books21/books/visual-books/High_Performance_PostgreSQL_for_Rails_Reliable_Scalable_Maintainable_Database_Applications_-_Andrew_Atkinson',
    'https://hemachandranss.github.io/books21/books/visual-books/docker-for-rails-developers-build-ship-and-run-your-applications-everywhere',
    'https://hemachandranss.github.io/books26/books/visual-books/Basic_Computer_Coding_PHP_2E_-_3G_Editorial_Board',
    'https://hemachandranss.github.io/books26/books/visual-books/Exploring_PHP_8_-_Paul_Tregoing',
    'https://hemachandranss.github.io/books26/books/visual-books/Building_Finance_Apps_with_Laravel_-_Martin_Joo',
    'https://hemachandranss.github.io/books26/books/visual-books/Laravel_11_Cookbook_-_Sanya_Voltra',
    'https://hemachandranss.github.io/books26/books/visual-books/Laravel_12_Training_Kit_-_Agus_Kurniawan',
    'https://hemachandranss.github.io/books26/books/visual-books/Ultimate_Laravel_for_Modern_Web_Development_-_Drishti_Jain',
    'https://hemachandranss.github.io/books22/books/visual-books/84_Amazing_Maths_Games_-_Anna_Claybourne',
    'https://hemachandranss.github.io/books22/books/visual-books/Acing_the_Frontend_Interview_MEAP_V1_-_Jennifer_Fu',
    'https://hemachandranss.github.io/books22/books/visual-books/Agile_Metrics_in_Action_-_Christopher_Davis',
    'https://hemachandranss.github.io/books22/books/visual-books/AI_Agents_in_Action_-_Micheal_Lanham',
    'https://hemachandranss.github.io/books22/books/visual-books/AI_and_Machine_Learning_in_Action_-_Aniket_Jain',
    'https://hemachandranss.github.io/books22/books/visual-books/Akka_in_Action_2nd_Ed_-_Francisco_Lopez-Sancho_Abraham',
    'https://hemachandranss.github.io/books22/books/visual-books/Algorithms_and_Data_Structures_in_Action_M_-_Marcello_La_Rocca',
    'https://hemachandranss.github.io/books22/books/visual-books/Amazon_Web_Services_in_Action_Third_Edition_-_Andreas_Wittig',
    'https://hemachandranss.github.io/books22/books/visual-books/API_Security_in_Action_MEAP_V10_-_Neil_Madden',
    'https://hemachandranss.github.io/books22/books/visual-books/ASPNET_Core_in_Action_Third_Edition_-_Andrew_Lock',
    'https://hemachandranss.github.io/books22/books/visual-books/ASPNET_Core_Razor_Pages_In_Action_-_Mike_Brind',
    'https://hemachandranss.github.io/books22/books/visual-books/Authorization_in_Action_MEAP_6_-_Phillip_J_Windley',
    'https://hemachandranss.github.io/books22/books/visual-books/Bayesian_Optimization_in_Action_MEAP_V05_-_Quan_Nguyen',
    'https://hemachandranss.github.io/books22/books/visual-books/BDD_in_Action_-_John_Ferguson_Smart',
    'https://hemachandranss.github.io/books22/books/visual-books/Beginning_Arduino_Programming_-_Brian_Evans',
    'https://hemachandranss.github.io/books22/books/visual-books/Blockchain_in_Action_-_Bina_Ramamurthy',
    'https://hemachandranss.github.io/books22/books/visual-books/Build_AI-Enhanced_Web_Apps_-_Theo_Despoudis',
    'https://hemachandranss.github.io/books22/books/visual-books/C_Concurrency_in_Action_-_Anthony_Williams',
    'https://hemachandranss.github.io/books23/books/visual-books/C_in_Action_Learn_with_Projects_-_Govind_Kumawat',
    'https://hemachandranss.github.io/books22/books/visual-books/Cloud_Native_Spring_in_Action_-_Thomas_Vitale',
    'https://hemachandranss.github.io/books22/books/visual-books/Cloud_Observability_in_Action_-_Michael_Hausenblas',
    'https://hemachandranss.github.io/books23/books/visual-books/CoffeeScript_in_Action_-_Patrick_Lee',
    'https://hemachandranss.github.io/books23/books/visual-books/Contract_Testing_in_Action_With_Pact_PactFlow_-_Marie_Cruz',
    'https://hemachandranss.github.io/books23/books/visual-books/CORS_in_Action_-_Monsur_Hossain',
    'https://hemachandranss.github.io/books23/books/visual-books/D3js_in_Action_-_Elijah_Meeks',
    'https://hemachandranss.github.io/books23/books/visual-books/Databricks_ML_in_Action_-_Packt_Publishing',
    'https://hemachandranss.github.io/books23/books/visual-books/Data_Mesh_in_Action_-_Jacek_Majchrzak',
    'https://hemachandranss.github.io/books24/books/visual-books/Deep_Reinforcement_Learning_in_Action_-_Alexander_Zai',
    'https://hemachandranss.github.io/books24/books/visual-books/Digital_Twins_in_Action_MEAP_3_-_Greg_Biegel',
    'https://hemachandranss.github.io/books24/books/visual-books/Django_in_Action_-_Christopher_Trudeau',
    'https://hemachandranss.github.io/books24/books/visual-books/DuckDB_in_Action_-_Mark_Needham',
    'https://hemachandranss.github.io/books25/books/visual-books/Elasticsearch_in_Action_-_Madhusudhan_Konda',
    'https://hemachandranss.github.io/books31/books/visual-books/AI_for_Healthcare_-_Thomas_Klein',
    'https://hemachandranss.github.io/books31/books/visual-books/Application_of_Generative_AI_in_Healthcare_-_Azadeh_Zamanifar',
    'https://hemachandranss.github.io/books31/books/visual-books/Data_Science_for_Healthcare_-_Nitin_Singh',
    'https://hemachandranss.github.io/books31/books/visual-books/Explainable_AI_in_the_Healthcare_Industry_-_Abhishek_Kumar',
    'https://hemachandranss.github.io/books31/books/visual-books/Generative_AI_in_Healthcare_-_Rajendra_Kumar',
    'https://hemachandranss.github.io/books31/books/visual-books/Hacking_Healthcare_-_Fred_Trotter',
    'https://hemachandranss.github.io/books31/books/visual-books/Healthcare_Informatics_with_Explainable_AI_-_Philip_Eappen',
    'https://hemachandranss.github.io/books31/books/visual-books/Health_Care_Information_Systems_5th_edition_-_Wager',
    'https://hemachandranss.github.io/books31/books/visual-books/HL7_For_Busy_Professionals_-_Rahul_Bhagat',
    'https://hemachandranss.github.io/books31/books/visual-books/Industry_50_for_Smart_Healthcare_Technologies_-_Sherin_Zafar',
    'https://hemachandranss.github.io/books31/books/visual-books/mark-l-braunstein-health-informatics-on-fhir-how-hl7x27s-new-api-is-transforming-healthcare-2018-springer-international-publishing-pdf-free',
    'https://hemachandranss.github.io/books31/books/visual-books/Transforming_Healthcare_With_AI_And_IoT_-_Bal_Virdee',
    'https://hemachandranss.github.io/books31/books/visual-books/Transforming_Healthcare_with_AI_-_Harvey_Castro_MD',,
    'https://hemachandranss.github.io/books32/books/visual-books/Cloud_Native_Data_Security_with_OAuth_-_Gary_Archer',
    'https://hemachandranss.github.io/books32/books/visual-books/Keycloak_-_Identity_and_Access_Management_for_Modern_Applications_-_Stian_Thorgersen',
    'https://hemachandranss.github.io/books33/books/visual-books/The_Modern_Guide_to_OAuth_-_Brian_Pontarelli_and_Dan_Moore',
    'https://hemachandranss.github.io/books41/books/visual-books/Spring_Security_in_Action_2nd_Edition_-_Laurentiu_Spilca',
    'https://hemachandranss.github.io/books32/books/visual-books/Comprehensive_Medical_Terminology_-_Carol_Schroeder',
    'https://hemachandranss.github.io/books32/books/visual-books/ICD-10-CM_2025_The_Complete_Official_Codebook_-_American_Medical_Association',
    'https://hemachandranss.github.io/books32/books/visual-books/Mastering_medical_coding_-_Marsha_S_Dimond',
    'https://hemachandranss.github.io/books32/books/visual-books/Medical_Billing_n_Coding_for_Beginners_2023_-_Logan_Taylor',
    'https://hemachandranss.github.io/books32/books/visual-books/Medical_Billing_n_Coding_For_Dummies_4th_Ed_-_Karen_Smiley',
    'https://hemachandranss.github.io/books32/books/visual-books/Medical_Terminology_Active_Learning_Through_Case_Studies_-_Joan-Beth_Gow',
    'https://hemachandranss.github.io/books32/books/visual-books/Medical_Terminology_Complete_4th_edition_-_Bruce_Wingerd',
    'https://hemachandranss.github.io/books32/books/visual-books/Medical_Terminology_-_Darrell_Connolly',
    'https://hemachandranss.github.io/books32/books/visual-books/Medical_Terminology_-_Davi-Ellen_Chabner',
    'https://hemachandranss.github.io/books32/books/visual-books/Medical_Terminology_for_Health_Professions_9th_Edition_-_Ann_Ehrlich',
    'https://hemachandranss.github.io/books32/books/visual-books/Medical_Terminology_-_Paula_Manuel_Bostwick',
    'https://hemachandranss.github.io/books32/books/visual-books/Medical_Terminology_Systems_A_Body_Systems_Approach_-_Barbara_A_Gylys_Mary_Ellen_Wedding',
    'https://hemachandranss.github.io/books32/books/visual-books/JavaScript_Nodejs_React_MongoDB_VS_Code_-_Yuko_Takahashi',
    'https://hemachandranss.github.io/books35/books/visual-books/MongoDB_in_Action_Third_Edition_MEAP_v8_-_Arek_Borucki',
    'https://hemachandranss.github.io/books37/books/visual-books/Neo4j_in_Action_-_Jonas_Partner',
    'https://hemachandranss.github.io/books39/books/visual-books/PostGIS_in_action_-_Leo_S_Hsu',
    'https://hemachandranss.github.io/books41/books/visual-books/Redis_in_Action_-_Josiah_Carlson',
    'https://hemachandranss.github.io/books41/books/visual-books/ScyllaDB_in_Action_-_Bo_Ingram',
    'https://hemachandranss.github.io/books41/books/visual-books/Solr_in_Action_-_Trey_Grainger_Timothy_Potter',
    'https://hemachandranss.github.io/books33/books/visual-books/Elixir_in_Action_3rd_Edition_-_Sasa_Juric',
    'https://hemachandranss.github.io/books33/books/visual-books/F_in_Action_-_Isaac_Abraham',
    'https://hemachandranss.github.io/books33/books/visual-books/Go_in_Action_Second_Edition_MEAP_V5_-_Joel_Holmes',
    'https://hemachandranss.github.io/books33/books/visual-books/gRPC_Microservices_in_Go_-_Huseyin_Babal',
    'https://hemachandranss.github.io/books37/books/visual-books/Nim_in_Action_-_Dominik_Picheta',
    'https://hemachandranss.github.io/books41/books/visual-books/Rust_in_Action_-_Tim_McNamara',
    'https://hemachandranss.github.io/books33/books/visual-books/ENIAC_in_Action_-_Thomas_Haigh',
    'https://hemachandranss.github.io/books39/books/visual-books/Quantum_Computing_for_Developers__A_Java-b_-_Johan_Vos',
    'https://hemachandranss.github.io/books41/books/visual-books/The_Creative_Programmer_-_Wouter_Groeneveld',
    'https://hemachandranss.github.io/books41/books/visual-books/Unity_in_Action_-_Joe_Hocking',
    'https://hemachandranss.github.io/books33/books/visual-books/Entity_Framework_Core_in_Action_-_Jon_P_Smith',
    'https://hemachandranss.github.io/books34/books/visual-books/Java_8_in_Action_-_Raoul-Gabriel_Urma',
    'https://hemachandranss.github.io/books34/books/visual-books/Kotlin_in_Action_2nd_Edition_-_Sebastian_Aigner',
    'https://hemachandranss.github.io/books34/books/visual-books/Kotlin_in_Action_-_Dmitry_Jemerov_Svetlana_Isakova',
    'https://hemachandranss.github.io/books35/books/visual-books/Modern_Java_in_Action_-_Raoul-Gabriel_Urma',
    'https://hemachandranss.github.io/books37/books/visual-books/NET_Maui_in_Action_-_Matt_Goldman',
    'https://hemachandranss.github.io/books37/books/visual-books/NHibernate_in_Action_-_Pierre_Henri_Kuate',
    'https://hemachandranss.github.io/books39/books/visual-books/Quarkus_in_Action_-_Martin_Stefanko',
    'https://hemachandranss.github.io/books41/books/visual-books/Spring_in_action_6th_edition_-_Craig_Walls',
    'https://hemachandranss.github.io/books41/books/visual-books/Spring_Microservices_in_Action_-_John_Carnell',
    'https://hemachandranss.github.io/books33/books/visual-books/GCP_in_Action_A_practical_guide_-_Raymond_Blum',
    'https://hemachandranss.github.io/books33/books/visual-books/Google_Anthos_in_Action_-_Antonio_Gulli',
    'https://hemachandranss.github.io/books34/books/visual-books/Kafka_Streams_in_Action_2nd_Ed_-_Bill_Bejeck',
    'https://hemachandranss.github.io/books34/books/visual-books/Kubernetes_in_Action_2nd_Edition_MEAP_v16_-_Marko_Luksa',
    'https://hemachandranss.github.io/books35/books/visual-books/Microsoft_Azure_in_Action_-_Lars_Klint',
    'https://hemachandranss.github.io/books39/books/visual-books/Podman_in_Action_-_Daniel_Walsh',
    'https://hemachandranss.github.io/books34/books/visual-books/Linear_Algebra_in_Action_-_Harry_Dym',
    'https://hemachandranss.github.io/books35/books/visual-books/MERN_Stack_Web_Development_For_Beginners_-_Nathan_Sebhastian',
    'https://hemachandranss.github.io/books35/books/visual-books/Modern_Full-Stack_React_Projects_-_Daniel_Bugl',
    'https://hemachandranss.github.io/books37/books/visual-books/Nodejs_Design_Patterns_-_Mario_Casciaro',
    'https://hemachandranss.github.io/books37/books/visual-books/Nodejs_in_Practice_-_Alex_R_Young',
    'https://hemachandranss.github.io/books39/books/visual-books/ReactJS_Absolute_Beginners_A_Complete_Guide_-_Kavi_Shila',
    'https://hemachandranss.github.io/books39/books/visual-books/Reactjs_in_Action_Building_Modern_Web_-_Anderson_Rogerio',
    'https://hemachandranss.github.io/books40/books/visual-books/React_Quickly_2nd_Edition_-_Morten_Barklund',
    'https://hemachandranss.github.io/books41/books/visual-books/Svelte_and_Sapper_in_Action_-_Mark_Volkmann',
    'https://hemachandranss.github.io/books41/books/visual-books/The_Road_to_React_The_Reactjs_19_with_Hooks_in_JavaScript_Book_2025_Edition_-_Robin_Wieruch',
    'https://hemachandranss.github.io/books41/books/visual-books/Software_Exploitation_in_Action_-_Luke_Kaur',
    'https://hemachandranss.github.io/books44/books/visual-books/Web_Automation_with_Playwright_and_Python_-_Kailash_Pathak',
    'https://hemachandranss.github.io/books44/books/visual-books/API_Design_Patterns_-_JJ_Geewax',
    'https://hemachandranss.github.io/books44/books/visual-books/NoOps_How_AI_Agents_Are_Reinventing_DevOps_-_Roman_Vorel',
    'https://hemachandranss.github.io/books44/books/visual-books/Operational_AI_with_Docker_-_Ajeet_Singh_Raina',
    'https://hemachandranss.github.io/books44/books/visual-books/SRE_with_AIOps_-_Sunny_Behl',
    'https://hemachandranss.github.io/books44/books/visual-books/Modern_Software_Engineering_with_Codex_-_Derrick_M_Newman',
    'https://hemachandranss.github.io/books41/books/visual-books/101_Claude_Code_Tips_-_Muminjon_Abduraimov_Pablo_Farias',
    'https://hemachandranss.github.io/books44/books/visual-books/Vibe_Coding_with_Cursor_Windsurf_and_Lovable_-_Greg_Lim',
];

const normalizeBookPath = (value) => {
    if (!value) return '';

    try {
        const url = new URL(value, window.location.href);
        const pathname = url.pathname
            .replace(/^\/+/, '')
            .replace(/\/+$/, '');

        const booksIndex = pathname.indexOf('books/');

        return booksIndex >= 0 ? pathname.slice(booksIndex) : pathname;
    } catch {
        const cleaned = String(value)
            .replace(/^\/+/, '')
            .replace(/\/+$/, '');

        const booksIndex = cleaned.indexOf('books/');

        return booksIndex >= 0 ? cleaned.slice(booksIndex) : cleaned;
    }
};

const relativeTechnologyBooks = technologyBooks.map((book) =>
    normalizeBookPath(book)
);

const bookCount = relativeTechnologyBooks.length;

const label = bookCount === 1 ? 'Book' : 'Books';

document.getElementById('count').textContent = `${bookCount} ${label}`;

document.getElementById('visualCount').textContent = `${bookCount} ${label}`;

const rubyCountEl = document.getElementById('rubyCount');
if (rubyCountEl) rubyCountEl.textContent = '4 Books';

const railsCountEl = document.getElementById('railsCount');
if (railsCountEl) railsCountEl.textContent = '12 Books';

const phpCountEl = document.getElementById('phpCount');
if (phpCountEl) phpCountEl.textContent = '6 Books';

const cloudCountEl = document.getElementById('cloudCount');
if (cloudCountEl) cloudCountEl.textContent = '13 Books';

const jsCountEl = document.getElementById('jsCount');
if (jsCountEl) jsCountEl.textContent = '15 Books';

const javaCountEl = document.getElementById('javaCount');
if (javaCountEl) javaCountEl.textContent = '13 Books';

const languagesCountEl = document.getElementById('languagesCount');
if (languagesCountEl) languagesCountEl.textContent = '8 Books';

const databasesCountEl = document.getElementById('databasesCount');
if (databasesCountEl) databasesCountEl.textContent = '9 Books';

const aiCountEl = document.getElementById('aiCount');
if (aiCountEl) aiCountEl.textContent = '6 Books';

const testingCountEl = document.getElementById('testingCount');
if (testingCountEl) testingCountEl.textContent = '4 Books';

const securityCountEl = document.getElementById('securityCount');
if (securityCountEl) securityCountEl.textContent = '8 Books';

const mathCountEl = document.getElementById('mathCount');
if (mathCountEl) mathCountEl.textContent = '3 Books';

const computingCountEl = document.getElementById('computingCount');
if (computingCountEl) computingCountEl.textContent = '9 Books';

const healthcareCountEl = document.getElementById('healthcareCount');
if (healthcareCountEl) healthcareCountEl.textContent = '25 Books';

// Show the "no books" empty state when the list is empty,
// and hide the grid.
const emptyState = document.querySelector('.empty');
const visualGrid = document.getElementById('visualGrid');

if (bookCount === 0) {
    if (emptyState) emptyState.style.display = 'block';
    if (visualGrid) visualGrid.style.display = 'none';
} else {
    if (emptyState) emptyState.style.display = 'none';
    if (visualGrid) visualGrid.style.display = '';
}
