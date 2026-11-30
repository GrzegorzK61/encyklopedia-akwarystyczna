# Encyklopedia roślin akwariowych — karta przekazania projektu

**Stan na:** 30 listopada 2026 r.  
**Repozytorium:** https://github.com/GrzegorzK61/encyklopedia-akwarystyczna  
**Cel:** rozbudować polską bazę roślin, mchów i epifitów nadających się do uprawy w akwarium, bez naruszania istniejącego importu VBA.

## 1. Pliki bazowe — zachować obydwa

1. `rosliny.csv` — główna baza czytana przez VBA. Ma mieć dokładnie 29 kolumn, separator średnik `;`, kodowanie UTF-8 z BOM i kropkę jako separator dziesiętny. Nie dodawać tu kolumn źródłowych.
2. `rosliny_zrodla.csv` — oddzielny rejestr pochodzenia i statusu informacji. Nie importować go do obecnego VBA. Może leżeć w tym samym repozytorium.
3. `rosliny.txt` — pierwotny wzorzec z 27 roślinami.
4. `rosliny(2).csv` — eksport pierwotnego `rosliny.csv` z GitHuba, użyty do sprawdzenia zgodności.

## 2. Stan plików w chwili przekazania

- `rosliny.csv`: 285 rekordów danych, 29 kolumn, 0 pustych komórek, 285 różnych nazw łacińskich.
- Pierwsze 27 rekordów głównej bazy są zgodne z załączonym eksportem GitHuba (`rosliny(2).csv`) **we wszystkich polach**.
- `rosliny_zrodla.csv`: 354 wiersze rejestru, 11 kolumn.
- W rejestrze 248 pozycji (LP 29–285) ma status wpisu roboczego, bez indywidualnie przypisanego adresu URL źródła. To właśnie zasadniczy zakres do przyszłego audytu.
- 27 rekordów wzorcowych jest zachowanych, ale ich historyczne pochodzenie źródłowe nie zostało w rejestrze przypisane do konkretnych pól.
- Pozostałe wpisy rejestru zawierają odnośniki lub informacje częściowe. Samo istnienie URL w rejestrze nie oznacza, że wszystkie 29 pól rekordu zostały sprawdzone.

**Ważne:** brak pustych komórek nie oznacza, że wszystkie wartości są potwierdzone. Nie traktować obecnej bazy jako gotowej, w pełni zweryfikowanej encyklopedii. To baza robocza do dalszego audytu.

## 3. Zasady merytoryczne

- Włączać rośliny nadające się do uprawy w akwarium; zakres obejmuje rośliny zanurzone, mchy, wątrobowce i epifity, a nie rośliny wyłącznie lądowe lub bagienne bez potwierdzonej przydatności akwariowej.
- Jedna pozycja = rozpoznawalny gatunek, podgatunek lub odmiana uprawna/handlowa mająca odrębne cechy uprawowe. Nie tworzyć osobnych rekordów dla synonimów tej samej rośliny.
- Zachować oryginalną nazwę naukową/handlową, ale sprawdzić aktualną nazwę akceptowaną i synonimy. Nie utożsamiać automatycznie profilu gatunku bazowego z konkretną odmianą.
- Zwracać szczególną uwagę na nazwy handlowe i błędne/niejednoznaczne etykiety, np. przypadki, w których roślina w handlu występuje pod inną nazwą niż taksonomicznie poprawna.
- Wartości temperatury, pH, GH, KH, wysokości, światła, tempa wzrostu, CO2 i nawożenia wymagają źródła gatunkowego albo jawnego oznaczenia braku wiarygodnych danych. Nie wyprowadzać GH z KH ani odwrotnie.
- Nie wpisywać „ładnie wyglądających” liczb bez podstawy. Jeżeli źródła podają różne zakresy, zachować rozbieżność w uwagach i opisać przyjętą wartość/zakres.

## 4. Uzgodniona polityka własnych zaleceń

Użytkownik wybrał wariant A: tam, gdzie cztery katalogi nie podają uniwersalnych zaleceń, można uzupełniać **rozsądne zalecenia akwarystyczne**, ale rejestr musi jednoznacznie oznaczać, że to rekomendacje własne, a nie dane źródłowe.

Zakres pierwotnie uzgodnionych ogólnych zaleceń obejmuje przede wszystkim:
- `Min_litraz_L` — orientacyjny minimalny litraż, z zastrzeżeniem, że zależy od rozmiaru i aranżacji;
- `Dlugosc_dnia_h` — zalecany fotoperiod;
- `Podmiany_wody` — ogólna praktyka pielęgnacyjna, nie cecha biologiczna gatunku.

**Nie rozszerzać automatycznie tej zgody** na parametry biologiczne, takie jak temperatura, pH, GH, KH, CO2, wysokość czy tempo wzrostu. Te pola należy weryfikować źródłowo; jeśli nie ma wiarygodnych danych, oznaczyć brak/niepewność zgodnie z uzgodnionym formatem. W obecnym rejestrze część tych parametrów została szerzej opisana jako „zalecenia własne” — tę klasyfikację trzeba skorygować podczas audytu, a nie uznawać jej bez sprawdzenia.

## 5. Źródła i ich właściwe role

### Główne źródła akwarystyczne

1. Flowgrow Aquatic Plant Database — profile roślin, wymagania akwariowe, wzrost, światło, temperatura, pH/KH, CO2, nawożenie i uwagi taksonomiczne.
2. Tropica Aquarium Plants — karty roślin/odmian, trudność, pozycja, pochodzenie, tempo, wysokość, światło, CO2, sadzenie i przycinanie.
3. Aqua-Fish.net Plant Database — profile gatunków, temperatura, pH, GH, rozmiar, światło, podłoże, rozmnażanie i pochodzenie.
4. Infolific Freshwater Aquarium Plant Database — używać pomocniczo. Sama strona informuje, że tabela jest kompilacją materiału Aquatic Plant Central, zatem Infolific nie jest niezależnym potwierdzeniem tego samego materiału.

### Dodatkowe źródła — celowe uzupełnienie

- **Plants of the World Online (POWO) / World Checklist of Vascular Plants (WCVP), Kew** — do nazw akceptowanych, synonimów i naturalnego rozmieszczenia roślin naczyniowych. Nie używać jako źródła parametrów uprawy akwariowej.
- **World Flora Online (WFO)** — przydatne do taksonomii i nazw szerszego zakresu roślin, w tym mszaków; również nie jest źródłem wymagań akwariowych.
- **IPNI** — pomocniczo do nomenklatury i publikacji nazw; samo potwierdzenie nazwy opublikowanej nie rozstrzyga, czy jest ona aktualnie akceptowana.
- **Aquasabi / materiały edukacyjne** — można wykorzystać do ogólnych zaleceń dotyczących nawożenia, CO2 i prowadzenia akwarium roślinnego, ale nie przypisywać tych ogólnych zaleceń jako wymagań konkretnego gatunku.
- Inne źródła akwarystyczne można dodawać selektywnie, jeśli wskazują konkretną kartę gatunku, autora lub metodę i aktualność danych. Źródła wtórne/agregatory oznaczać jako takie.

## 6. Proponowany sposób kontynuacji — bez powtarzania pracy

1. **Zamrozić punkt startowy.** Wznowienie rozpocząć od tych plików lub najnowszego commita GitHuba. Nie generować ponownie całej bazy od początku.
2. **Najpierw zrobić inwentaryzację 285 pozycji.** Zidentyfikować rekordy bez indywidualnego źródła, niejednoznaczne nazwy, synonimy i odmiany.
3. **Pracować partiami** (np. po 15–25 rekordów), aby każdy rekord można było rzeczywiście zweryfikować i udokumentować.
4. Dla każdej pozycji sprawdzić kolejno: tożsamość/nazwę taksonu; przydatność do akwarium; pochodzenie; wymagania i parametry; opis uprawy; polską nazwę, jeśli istnieje.
5. Każdy użyty URL wpisać do `rosliny_zrodla.csv`. Wskazać dokładnie, które kolumny potwierdza dane źródło. Nie oznaczać całego rekordu jako zweryfikowanego, jeśli karta potwierdza tylko kilka parametrów.
6. W rejestrze rozróżniać co najmniej: `potwierdzone w źródle`, `zalecenie własne`, `niepotwierdzone`, `rozbieżność źródeł`, `brak danych`.
7. W przypadku odmiany uprawnej wyraźnie zapisać, czy źródło dotyczy tej odmiany, czy tylko gatunku bazowego.
8. Po każdej partii wykonać kontrolę techniczną: 29 kolumn, stała kolejność nagłówków, separator `;`, UTF-8 BOM, kropki dziesiętne, brak nieescapowanych średników wewnątrz pól, brak duplikatów i zgodność LP.
9. Zachować kopię poprzedniej wersji i opis zmian (co, dla których LP, na podstawie jakich URL zmieniono).

## 7. Kontrola jakości importu Excel/VBA

- Główny plik pozostaje `rosliny.csv` — bez kolumn źródłowych.
- Rejestr pozostaje osobnym `rosliny_zrodla.csv`.
- Przy imporcie w polskim Excelu zalecany jest import przez **Dane → Z tekstu/CSV**, separator `;`, kodowanie UTF-8. Dla kolumn używanych wyłącznie do wyświetlania można wybrać format `Tekst`, aby Excel nie zamieniał wartości w daty ani nie zmieniał separatorów dziesiętnych.
- Nie zmieniać sposobu importu VBA bez potrzeby. Po zmianie CSV przeprowadzić test zaciągnięcia danych w istniejącym formularzu/projekcie.

## 8. Co użytkownik powinien przekazać przy wznowieniu

Najlepiej wkleić następującą instrukcję i załączyć oba aktualne pliki z GitHuba:

> Wznawiamy projekt polskiej bazy roślin akwariowych. Proszę kontynuować od aktualnych plików `rosliny.csv` i `rosliny_zrodla.csv` z repozytorium https://github.com/GrzegorzK61/encyklopedia-akwarystyczna oraz od dołączonej karty przekazania projektu. Nie zaczynaj od nowa i nie powtarzaj kontroli 27 rekordów wzorcowych, chyba że porównanie plików pokaże, że od tego czasu zostały zmienione. Zachowaj dokładnie 29 kolumn, separator średnik, UTF-8 BOM, kropkę dziesiętną i zgodność z importem VBA. Kontynuuj indywidualną weryfikację 248 roboczych rekordów, a także popraw wszystkie nieprawidłowe oznaczenia pochodzenia danych. Używaj Flowgrow, Tropica, Aqua-Fish i Infolific, pamiętając, że Infolific jest źródłem wtórnym względem Aquatic Plant Central. Dodatkowo używaj POWO/WCVP i WFO do weryfikacji taksonomii/rozmieszczenia, a nie wymagań hodowlanych. Każdą wartość źródłową dokumentuj URL-em i wskazaniem konkretnych kolumn. Zalecenia własne stosuj wyłącznie tam, gdzie to uzgodniono (zwłaszcza litraż, fotoperiod i podmiany) i oznaczaj je osobno. Pracuj partiami, zapisuj postęp i nie przedstawiaj niezweryfikowanych danych jako faktów.

Dołącz również: (a) aktualny `rosliny.csv`, (b) aktualny `rosliny_zrodla.csv`, (c) link do repozytorium i — najlepiej — numer commita, z którego pochodzą pliki.

## 9. Identyfikacja wersji plików z 30.11.2026

Poniższe sumy SHA-256 pozwalają rozpoznać dokładne kopie plików, jeśli nazwy zostaną później zmienione:

- `rosliny.csv` — `85538054e76ecb14b86993a23ad4478348b5f22f24603a6117dc1a7c21aaae88`
- `rosliny_zrodla.csv` — `9cc0fa7c24ba12f155dab7e28f5d7fa444fa1ebda0fbcabbda1955b0a2bf691f`
- eksport wzorcowy `rosliny(2).csv` — `65beec9f213f484c772ec44c97b7920be5770b8be5477e3f74645e8c484197f2`
- `rosliny.txt` — `f5e74fd33023c288cce788e14c5481d99c32a3024c7d58430460b8cf1a4d8ac4`

**Najważniejsze przypomnienie:** pracujemy na istniejącej bazie i weryfikujemy ją rekord po rekordzie. Nie należy ponownie generować 285 pozycji od zera ani utożsamiać „wypełnionej komórki” z informacją potwierdzoną źródłowo.
