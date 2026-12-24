// Podstrony SEO detaildesk.pl – treść. Układ, stopkę i mapę witryny dokłada scripts/build-site.mjs.
// Opisujemy wyłącznie funkcje, które DetailDesk faktycznie ma.

export const CTA_URL = 'https://app.detaildesk.pl/rejestracja/';

// Usługodawca – stopka wszystkich stron detaildesk.pl (te same dane co w regulaminie)
export const COMPANY = {
  name: 'Tomasz Szkutnik',
  address: 'Arcelin 16B, 09-100 Płońsk',
  nip: '9462612305',
  email: 'kontakt@detaildesk.pl',
  phone: '691 192 432',
  whatsapp: 'https://wa.me/48691192432',
};

export const PAGES = [
  {
    slug: 'program-dla-studia-detailingowego',
    shots: ['kalendarz', 'protokol', 'finanse'],
    nav: 'Program dla studia detailingowego',
    title: 'Program dla studia detailingowego – DetailDesk',
    description: 'Program dla studia detailingowego: rezerwacje online, wyceny, protokół przyjęcia auta i kalendarz w telefonie. 30 dni za darmo, potem 49 zł/mies.',
    h1: 'Program dla studia detailingowego, który ogarnia wszystko od zapytania do odbioru auta',
    body: `
<p class="lead">Prowadzisz studio i masz dość zapytań rozrzuconych po Messengerze, SMS-ach i zeszycie przy kasie? DetailDesk to jedno miejsce na rezerwacje, wyceny, przyjęcie auta i kontakt z klientem. Działa w telefonie, bez instalowania niczego ze sklepu.</p>

<h2>Od zapytania do terminu w kilka minut</h2>
<p>Klient wchodzi na Twój link, np. <b>detaildesk.pl/twoje-studio</b>, wybiera usługi z Twojego cennika, zaznacza wielkość auta i stan lakieru przy korekcie. Od razu widzi cenę orientacyjną i proponuje dwa lub trzy terminy. Ty dostajesz powiadomienie na telefon i e-mail. Wybierasz termin, klikasz „Potwierdź” – klient dostaje e-mail z terminem, plikiem do kalendarza i linkiem do swojego zlecenia. Dzień przed wizytą system sam wysyła mu przypomnienie.</p>

<h2>Wyceny bez liczenia na kartce</h2>
<p>Ustawiasz cenę bazową każdej usługi i mnożniki: małe auto, sedan/kombi, SUV, a przy korektach stan lakieru. Wycena liczy się sama i zaokrągla do dziesięciu złotych. Jednym przyciskiem wysyłasz gotowego SMS-a albo ofertę PDF z Twoim logo. Jeśli klient nie odpisze, po kilku dniach aplikacja przypomni Ci, żeby zapytać o decyzję.</p>

<h2>Przyjęcie auta, które chroni Cię przy reklamacji</h2>
<p>Protokół przyjęcia robisz na telefonie przy aucie: przebieg, pomiar grubości lakieru na dziewięciu elementach, zdjęcia uszkodzeń z opisem, uwagi i podpis klienta palcem na ekranie. PDF idzie mailem do klienta. Kiedy po odbiorze padnie pytanie „a ta rysa była wcześniej?”, masz zdjęcie z datą i podpis.</p>

<h2>Klient widzi postęp, Ty nie odbierasz telefonów</h2>
<p>W trakcie pracy dodajesz zdjęcia etapów: mycie, dekontaminacja, korekta, powłoka, wnętrze. Klient ogląda je na swojej stronie zlecenia, bez logowania. Gdy klikniesz „Auto gotowe” i wpiszesz kwotę, dostaje e-mail „Zapraszamy po odbiór”. Mniej telefonów z pytaniem „i jak tam moje auto?”.</p>

<h2>Karta auta, przypomnienia i finanse</h2>
<p>Każde auto ma swoją kartę: historia usług, użyta chemia, ceny, zdjęcia przed i po. Aplikacja sama podpowiada, komu wysłać zaproszenie na serwis powłoki, odświeżenie wosku albo sealantu – terminy ustawiasz przy każdej usłudze. W zakładce Finanse widzisz przychód z dziś, tygodnia i miesiąca, nieopłacone wizyty i najlepiej sprzedające się usługi. To zestawienie pomocnicze, nie kasa fiskalna.</p>

<h2>Co z danymi?</h2>
<p>Dane każdego studia są oddzielone od innych na poziomie bazy, serwery stoją w UE. Logujesz się kodem z e-maila, a aplikacja zapamiętuje Cię na telefonie. W każdej chwili możesz wyeksportować dane do pliku.</p>

<h2>Najczęstsze pytania</h2>
<p><b>Czy muszę mieć komputer?</b> Nie. DetailDesk dodajesz do ekranu telefonu jak zwykłą aplikację – na iPhonie i Androidzie. Na komputerze działa w przeglądarce, jeśli wolisz robić wyceny przy biurku.</p>
<p><b>Ile trwa start?</b> Po rejestracji przechodzisz krótką konfigurację: nazwa studia, logo, usługi wybrane z listy z Twoimi cenami. Zajmuje to kilka minut, a na końcu dostajesz gotowy link do rezerwacji dla klientów.</p>
<p><b>Czy klient musi coś instalować albo zakładać konto?</b> Nie. Klient korzysta z linków: formularza rezerwacji i strony swojego zlecenia. Wszystko otwiera się w zwykłej przeglądarce.</p>
<p><b>Czy mogę przenieść klientów z zeszytu?</b> Auta i klientów dodajesz ręcznie albo przy pierwszej wizycie – przy przyjęciu auta karta tworzy się sama. Po kilku tygodniach masz całą bazę stałych klientów w telefonie.</p>

<h2>Ile to kosztuje?</h2>
<p>Pierwsze 30 dni za darmo, bez podawania karty. Potem 49 zł miesięcznie, a dla pierwszych dziesięciu studiów 29 zł/mies., dopóki korzystasz. Cena końcowa, bez VAT (zwolnienie z art. 113 ust. 1). Bez prowizji od rezerwacji i bez umowy na rok – rezygnujesz, kiedy chcesz.</p>
`,
  },
  {
    slug: 'rezerwacje-online-detailing',
    shots: ['formularz', 'zapytanie', 'kalendarz'],
    nav: 'Rezerwacje online dla detailingu',
    title: 'Rezerwacje online dla studia detailingowego – DetailDesk',
    description: 'Rezerwacje online dla detailingu: klient wybiera usługi, widzi cenę orientacyjną i proponuje terminy. Ty potwierdzasz jednym kliknięciem. 30 dni za darmo.',
    h1: 'Rezerwacje online dla detailingu – klient sam wybiera usługi i proponuje termin',
    body: `
<p class="lead">W detailingu nie da się po prostu wystawić kalendarza z wolnymi godzinami. Korekta na SUV-ie to nie mycie hatchbacka, a cena zależy od stanu lakieru. Dlatego rezerwacje w DetailDesk działają tak, jak naprawdę umawiasz klientów: klient pokazuje, czego chce i kiedy mu pasuje, a Ty decydujesz.</p>

<h2>Jak to wygląda u klienta</h2>
<p>Klient otwiera Twój link – wstawiasz go na stronę, Instagram, Facebooka i do wizytówki Google. Wpisuje markę i model, zaznacza wielkość auta, wybiera usługi z Twojego cennika. Przy korektach wybiera też stan lakieru: dobry, średni albo zły. Od razu widzi cenę orientacyjną z dopiskiem, że ostateczną potwierdzisz po oględzinach. Na koniec proponuje dwa lub trzy terminy, podaje imię, telefon i e-mail. Nie zakłada konta i nic nie instaluje.</p>

<h2>Jak to wygląda u Ciebie</h2>
<p>Dostajesz powiadomienie push na telefon i e-mail „Nowe zapytanie” z autem, usługami, ceną i proponowanymi terminami. Otwierasz zlecenie, stukasz w termin, który Ci pasuje – albo wpisujesz inny – i klikasz „Potwierdź termin”. Klient dostaje e-mail z terminem, przyciskiem „Dodaj do kalendarza” i linkiem do swojego zlecenia. Jednym przyciskiem możesz też wysłać mu gotowego SMS-a z potwierdzeniem.</p>

<h2>Mniej niedojazdów</h2>
<p>Dzień przed wizytą klient automatycznie dostaje e-mail z przypomnieniem, adresem i linkiem do zlecenia. Nie musisz pamiętać o pisaniu do każdego. Jednym kliknięciem doda termin do kalendarza w telefonie, więc wizyta nie wypadnie mu z głowy.</p>

<h2>Twój cennik, Twoje zasady</h2>
<p>Cennik ustawiasz sam: nazwy usług, opisy, ceny, kolejność na liście. Możesz ukryć usługę, której w danym sezonie nie robisz – zniknie z formularza, ale zostanie w historii zleceń. Mnożniki za wielkość auta i stan lakieru też są Twoje. Ceny w formularzu liczą się według tych samych zasad, co wyceny w aplikacji.</p>

<h2>Klient widzi, co się dzieje z autem</h2>
<p>Po potwierdzeniu link do zlecenia pokazuje status: termin potwierdzony, auto w trakcie prac, gotowe, odebrane. Gdy dodajesz zdjęcia z kolejnych etapów, klient widzi je na bieżąco. Kiedy auto jest gotowe, dostaje e-mail z kwotą do zapłaty.</p>

<h2>Bez prowizji od rezerwacji</h2>
<p>Platformy rezerwacyjne często biorą procent od wizyty albo pokazują klientowi konkurencję obok Ciebie. Tu płacisz stały abonament: 49 zł miesięcznie, 29 zł dla pierwszych dziesięciu studiów. Pierwsze 30 dni za darmo, bez karty. Formularz jest Twój i prowadzi tylko do Twojego studia.</p>

<h2>Najczęstsze pytania</h2>
<p><b>Czy klient rezerwuje konkretną godzinę bez mojej zgody?</b> Nie. Klient proponuje terminy, a dopiero Ty je potwierdzasz. Dzięki temu nie dostaniesz trzech korekt na ten sam dzień ani wizyty w godzinie, w której już stoisz przy innym aucie.</p>
<p><b>A jeśli żaden z proponowanych terminów mi nie pasuje?</b> Wpisujesz własną datę i godzinę, potwierdzasz, a klient dostaje e-mail z nowym terminem. Możesz od razu wysłać mu też SMS-a z potwierdzeniem.</p>
<p><b>Czy cena z formularza jest wiążąca?</b> Formularz pokazuje cenę orientacyjną z wyraźnym dopiskiem, że ostateczną potwierdzisz po oględzinach. Kwotę końcową wpisujesz sam przy oddaniu auta.</p>
<p><b>Gdzie wstawić link?</b> W opisie profilu na Instagramie i Facebooku, w wizytówce Google, na stronie www i w stopce maila. Link jest stały, więc wystarczy wstawić go raz.</p>

<h2>Co, jeśli abonament wygaśnie?</h2>
<p>Formularz pokaże klientom komunikat, że rezerwacje są chwilowo niedostępne, a Ty zachowasz dostęp do wszystkich danych w trybie tylko do odczytu. Nic nie przepada i w każdej chwili możesz dane wyeksportować.</p>
`,
  },
  {
    slug: 'protokol-przyjecia-auta',
    shots: ['protokol', 'karta', 'gotowe'],
    nav: 'Protokół przyjęcia auta',
    title: 'Protokół przyjęcia auta do detailingu – w telefonie, z PDF',
    description: 'Protokół przyjęcia auta w telefonie: przebieg, pomiar lakieru na 9 elementach, zdjęcia uszkodzeń, podpis klienta palcem i PDF mailem. 30 dni za darmo.',
    h1: 'Protokół przyjęcia auta do detailingu – zdjęcia, pomiar lakieru i podpis klienta',
    body: `
<p class="lead">Każdy, kto robi korekty, zna ten moment: klient odbiera auto, chodzi dookoła i nagle pokazuje rysę albo przetarty lakier na krawędzi. Bez protokołu zostaje słowo przeciwko słowu. W DetailDesk protokół przyjęcia robisz na telefonie w pięć minut, przy aucie, razem z klientem.</p>

<h2>Co jest w protokole</h2>
<p>Dane auta i klienta oraz przebieg. Pomiar grubości lakieru na dziewięciu elementach zaznaczonych na schemacie auta: błotniki, maska, dach, drzwi i klapa. Wartości powyżej progu – domyślnie 250 µm – podświetlają się na pomarańczowo, więc od razu widać szpachlę albo wcześniejsze lakierowanie. Próg zmienisz w ustawieniach.</p>

<h2>Zdjęcia uszkodzeń z opisem</h2>
<p>Robisz zdjęcia aparatem telefonu, a do każdego dopisujesz krótki opis, np. „rysa na zderzaku, lewy narożnik” albo „odprysk na masce”. Zdjęcia są automatycznie zmniejszane, żeby nie zapchać telefonu, i trafiają do protokołu oraz na kartę auta. Możesz też dopisać uwagi: rzeczy zostawione w aucie, poziom paliwa, życzenia klienta.</p>

<h2>Podpis klienta palcem</h2>
<p>Na końcu klient podpisuje się palcem na ekranie telefonu. Podpis trafia do PDF-u razem z datą i godziną przyjęcia. Nie potrzebujesz drukarki ani papieru.</p>

<h2>PDF mailem jednym przyciskiem</h2>
<p>Po zapisaniu klikasz „Wyślij mailem do klienta”. Klient dostaje PDF protokołu, a w wiadomości link do strony zlecenia, na której zobaczy zdjęcia z kolejnych etapów pracy. Ty masz w aplikacji informację, kiedy i na jaki adres poszedł protokół. Jeśli klient nie ma e-maila, PDF możesz udostępnić inaczej, np. komunikatorem.</p>

<h2>Dlaczego to się opłaca</h2>
<p>Protokół z pomiarem i zdjęciami to Twoja ochrona przy reklamacji, ale też argument sprzedażowy. Klient, który widzi, że mierzysz lakier i dokumentujesz stan auta, ufa Ci bardziej i łatwiej akceptuje cenę korekty. Pomiar przed korektą mówi też Tobie, gdzie uważać z polerką.</p>

<h2>Protokół to część zlecenia</h2>
<p>Przyjęcie auta automatycznie zmienia status zlecenia na „w trakcie”. Od tej chwili dodajesz zdjęcia etapów pracy, a na końcu klikasz „Auto gotowe”, wpisujesz kwotę końcową i formę płatności. Cała historia zostaje na karcie auta – przy następnej wizycie widzisz wcześniejsze pomiary, zdjęcia i użytą chemię.</p>

<h2>Najczęstsze pytania</h2>
<p><b>Czy potrzebuję specjalnego miernika?</b> Używasz swojego miernika grubości lakieru – w aplikacji tylko wpisujesz odczyty przy każdym elemencie. Wpisanie dziewięciu wartości zajmuje chwilę, a schemat auta pokazuje je w przejrzysty sposób, także w PDF-ie.</p>
<p><b>Co, jeśli klient nie chce się podpisać?</b> Protokół możesz zapisać bez podpisu – aplikacja zapyta, czy na pewno. Zdjęcia z datą i opisem i tak zostają w zleceniu i na karcie auta.</p>
<p><b>Ile miejsca zajmują zdjęcia?</b> Zdjęcia są zmniejszane przed wysłaniem, więc nawet kilkanaście fotek uszkodzeń nie obciąża telefonu ani transferu. Przechowujemy je w chmurze na serwerach w UE, oddzielnie dla każdego studia.</p>
<p><b>Czy klient zobaczy mój protokół online?</b> Klient dostaje PDF mailem. Na jego stronie zlecenia widać status i zdjęcia z etapów pracy – zdjęcia uszkodzeń z protokołu zostają w PDF-ie i w Twojej aplikacji.</p>

<h2>Wypróbuj na swoim aucie</h2>
<p>Załóż konto, zrób protokół na własnym aucie i wyślij PDF sobie na maila. Masz 30 dni za darmo, bez karty. Potem 49 zł miesięcznie albo 29 zł dla pierwszych dziesięciu studiów.</p>
`,
  },
  {
    slug: 'aplikacja-dla-myjni-recznej',
    shots: ['ustawienia', 'karta', 'kalendarz'],
    nav: 'Aplikacja dla myjni ręcznej',
    title: 'Aplikacja dla myjni ręcznej – rezerwacje i stali klienci',
    description: 'Aplikacja dla myjni ręcznej: rezerwacje online, cennik mycia z woskiem i sealantem, przypomnienia dla stałych klientów i przychody w telefonie. 30 dni za darmo.',
    h1: 'Aplikacja dla myjni ręcznej – rezerwacje online i klienci, którzy wracają',
    body: `
<p class="lead">Ręczna myjnia żyje ze stałych klientów. Ktoś przyjeżdża co miesiąc na mycie z woskiem, ktoś raz na kwartał na wnętrze. DetailDesk pomaga ich umawiać, pamiętać o nich i przypominać im o sobie – bez arkuszy i karteczek.</p>

<h2>Cennik mycia gotowy na start</h2>
<p>Na start masz w cenniku trzy podstawowe pozycje: mycie zewnętrzne (ręczne, dwa wiadra, felgi, osuszanie), mycie z woskiem i mycie z sealantem. Do tego detailing wnętrza i pranie tapicerki. Ceny ustawiasz sam, a aplikacja przelicza je według wielkości auta – osobno małe, sedan/kombi i SUV. Usługi możesz dodawać, ukrywać i ustawiać w kolejności, w jakiej klient ma je widzieć.</p>

<h2>Rezerwacje bez dzwonienia</h2>
<p>Klient wchodzi na Twój link, wybiera mycie, widzi cenę dla swojego auta i proponuje termin. Dostajesz powiadomienie na telefon, potwierdzasz jednym kliknięciem, a klient dostaje e-mail z terminem i plikiem do kalendarza. Dzień przed wizytą system sam mu przypomni. Mniej telefonów w trakcie mycia, mniej pustych stanowisk.</p>

<h2>Przypomnienia, które przyprowadzają klientów z powrotem</h2>
<p>Wosk trzyma kilka tygodni, sealant kilka miesięcy. Przy każdej usłudze ustawiasz, po ilu miesiącach zaprosić klienta na odświeżenie – domyślnie wosk po 2, sealant po 5 miesiącach. Gdy termin minie, na ekranie „Dziś” pojawia się przypomnienie. Jedno stuknięcie otwiera gotowego SMS-a do klienta, np. „Minęły 2 miesiące od mycia z woskiem, zapraszam na odświeżenie”. To najprostszy sposób, żeby klient wrócił do Ciebie, a nie do konkurencji obok.</p>

<h2>Karta każdego auta</h2>
<p>Przy każdym aucie masz historię: kiedy było, co było robione, jaka chemia, ile kosztowało. Możesz dodać zdjęcia przed i po. Kiedy stały klient dzwoni „to samo co ostatnio”, wiesz od razu, co to znaczy.</p>

<h2>Przychody pod ręką</h2>
<p>Przy oddaniu auta wpisujesz kwotę i formę płatności: gotówka, karta, przelew albo BLIK. W zakładce Finanse widzisz przychód z dziś, tygodnia i miesiąca, wykres z ostatniego roku, najlepiej sprzedające się usługi i listę nieopłaconych wizyt. Zestawienie możesz wyeksportować do pliku CSV. To pomoc w ogarnianiu biznesu – nie zastępuje kasy fiskalnej ani księgowości.</p>

<h2>Działa w telefonie</h2>
<p>DetailDesk dodajesz do ekranu telefonu jak zwykłą aplikację – na iPhonie i Androidzie. Nie potrzebujesz komputera na stanowisku. Klienci nic nie instalują; dostają linki w e-mailach.</p>

<h2>Najczęstsze pytania</h2>
<p><b>Czy to ma sens przy samym myciu, bez korekt i powłok?</b> Tak. Przy myciu najwięcej daje kalendarz bez telefonów, przypomnienia dla stałych klientów i szybki podgląd przychodów. Protokół przyjęcia i pomiar lakieru możesz po prostu pominąć.</p>
<p><b>Czy obsłużę kilka aut dziennie?</b> Na ekranie „Dziś” widzisz auta umówione na dziś, te w trakcie i gotowe do odbioru. Statusy zmieniasz w kilka sekund, a gdy oznaczysz auto jako gotowe i wpiszesz kwotę, klient dostaje e-mail z zaproszeniem po odbiór.</p>
<p><b>Mam stanowisko bez zasięgu Wi-Fi.</b> Wystarczy internet w telefonie. Aplikacja jest lekka, a zdjęcia są zmniejszane przed wysłaniem.</p>

<h2>Spróbuj w sezonie</h2>
<p>Pierwsze 30 dni są za darmo, bez podawania karty. Potem 49 zł miesięcznie, a dla pierwszych dziesięciu studiów i myjni 29 zł/mies., dopóki korzystasz. Bez prowizji od rezerwacji i bez długiej umowy.</p>
`,
  },
];
