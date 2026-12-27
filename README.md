# JKT Games — portal rodzinny / family game studio

Dwujęzyczna, responsywna witryna HTML/CSS/JS (bez budowania). Działa na komputerze, telefonie i tablecie. Katalog, filtry, wyszukiwanie, gracz HTML w izolowanej ramce, pobieranie APK/projektów, tryb prywatny i panel administratora. Startowa gra Neon Pulse to autorska **demonstracja**, nie gra rodziny. Możesz usunąć ją z katalogu w panelu administratora.

## 1. Szybki podgląd

Rozpakuj ZIP. Uruchom serwer z folderu `jktgames`:

```sh
python -m http.server 8000
```

Otwórz `http://localhost:8000`. Działa publiczny katalog i gra demo. Nie trzeba instalować bibliotek. Do odtwarzania gry wymagany jest serwer HTTP, a nie dwukrotne kliknięcie pliku HTML (przeglądarki ograniczają fetch z file://).

## 2. GitHub Pages (darmowy dla publicznego repozytorium)

1. Otwórz repozytorium https://github.com/tomaszchwalczuk-jkt/jktgames. Sprawdź, czy nie ma w nim prywatnych plików. Repozytorium musi być publiczne, aby korzystać z bezpłatnego GitHub Pages.
2. Wgraj **zawartość** folderu `jktgames` do katalogu głównego repozytorium (nie cały nadrzędny folder). Nie wgrywaj kluczy prywatnych ani prywatnych gier.
3. W repozytorium wybierz Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save. Jeśli repozytorium używa innej gałęzi, wybierz ją.
4. Zanim ustawisz domenę, zweryfikuj własność domeny w ustawieniach konta GitHub (instrukcja poniżej). W Settings → Pages wpisz custom domain `jktgames.pl` i zapisz. Plik CNAME w projekcie już zawiera tę domenę.
5. W OVHcloud, w strefie DNS jktgames.pl, dodaj rekordy A dla domeny głównej według aktualnej oficjalnej instrukcji GitHub oraz opcjonalny CNAME `www` do `tomaszchwalczuk-jkt.github.io.`. Nie usuwaj rekordów MX/TXT poczty. Usuń tylko konfliktujące rekordy A/AAAA/CNAME po sprawdzeniu ich roli. Po propagacji DNS w GitHub Pages włącz Enforce HTTPS.

Oficjalne instrukcje: https://docs.github.com/en/pages/getting-started-with-github-pages/quickstart oraz https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site i https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages.

Nie konfiguruj DNS przed gotowym repozytorium i weryfikacją domeny. Nie wprowadzano zmian w OVH ani GitHub w tej wersji.

## 3. Prawdziwa prywatna strefa + panel administratora (Supabase Free)

Bez osobnego backendu GitHub Pages jest publiczną witryną statyczną; ukrywanie HTML lub APK w folderze lub menu nie chroni zawartości. Dlatego panel wykorzystuje Supabase Auth + PostgreSQL RLS + prywatny magazyn. Wszystkie pliki ładowane z panelu znajdują się w prywatnym bucket, a polityka serwera sprawdza widoczność wpisu i rolę konta. Publiczny katalog może pobrać publiczne pliki. Prywatne dostępne są rodzinie. Dostęp do plików przez sam znany URL nie wystarcza do obejścia tej kontroli.

1. Utwórz nowy, osobny projekt Free w https://supabase.com. W SQL Editor uruchom raz kolejno `setup/supabase.sql`, `setup/admin-access.sql` i `setup/catalog-imports.sql`.
2. Authentication → Providers: włącz Google OAuth (lub GitHub); skonfiguruj OAuth zgodnie z instrukcją https://supabase.com/docs/guides/auth/social-sign-in/auth-google (opcjonalnie GitHub: https://supabase.com/docs/guides/auth/social-sign-in/auth-github). Dostawca logowania obsługuje hasła — portal ich nie przyjmuje. Możesz ograniczyć Google OAuth do rodzinnych kont testowych. Ustaw Site URL i Redirect URLs na `https://jktgames.pl/`, a do testowania dodaj dokładny URL localhost. W OAuth konfiguruj wskazane przez Supabase adresy callback.
3. Z ustawień projektu skopiuj Project URL i **publishable key** (lub legacy anon). Wpisz je do `config.js`. Nie używaj klucza `service_role`, `secret` ani sekretów OAuth w repozytorium. Ustaw `authProviders: ['google']` lub `['github']`, albo oba, jeśli skonfigurowane.
4. Pierwsze logowanie właściciela: kliknij Zaloguj, przejdź proces OAuth. Konto może powstać, ale zobaczy informację o braku zatwierdzenia. W Supabase → Authentication → Users skopiuj jego UUID. W SQL Editor wykonaj:

```sql
insert into public.jkt_members(user_id, role)
values ('TU-WSTAW-PRAWDZIWY-UUID-UZYTKOWNIKA', 'admin');
```

5. Odśwież portal. Powinien pokazać „Dodaj pozycję”. Dla zatwierdzonych kont rodzinnych po ich pierwszym logowaniu wykonaj identyczny INSERT z `role='member'` (tylko odczyt) lub `admin` (zarządzanie). Nie przyznawaj dostępu nieznanym UUID. Aby odebrać dostęp, usuń odpowiedni wiersz z `jkt_members`. Nie dodawaj danych dzieci do publicznego repo.
6. Przed wstawieniem prywatnej gry wykonaj test na koncie bez roli i w trybie incognito: widoczne mają być tylko pozycje publiczne. W testowym projekcie sprawdź, czy pobranie z Supabase Storage prywatnego obiektu bez odpowiedniego JWT zwraca błąd; sprawdź odczyt jako członek, zapis jako admin, odrzucenie zapisu członka i zmianę widoczności. Dopiero potem wgraj właściwe prywatne gry.

### Bezpieczna publikacja i limity

- Katalog statyczny w `catalog.js` zawiera wyłącznie publiczne pozycje startowe. Administrator może otworzyć ich edycję, zmienić metadane lub przesłać nowszy plik. Pierwszy zapis automatycznie kopiuje dotychczasowy plik (jeśli nie wybrano nowego) do Supabase Storage i zapisuje pozycję pod stałym UUID. Znacznik importu pozostaje także po usunięciu lub ukryciu, aby karta nie wracała z katalogu statycznego. Pierwotnie opublikowane pliki nadal są publiczne w historii GitHub. Przy późniejszej edycji nowy plik jest przesyłany pod unikalną ścieżką, po udanym zapisie katalogu stary plik jest usuwany. Bez wyboru pliku pozostaje aktualna wersja. Gry prywatne — wyłącznie przez aktywowany panel. Udostępnione wcześniej pliki mogą zostać skopiowane przez odbiorców; zmiana widoczności nie usuwa już pobranych kopii.
- Supabase Free ma obecnie limit 50 MB na plik i 1 GB magazynu; limit może się zmienić. Duże APK wymagają innego rozwiązania. Projekt Free może być uśpiony po okresie nieaktywności. Sprawdź https://supabase.com/pricing oraz https://supabase.com/docs/guides/storage/uploads/file-limits. Upload dużego pliku może się nie udać przy niestabilnym połączeniu.
- Pliki HTML muszą zawierać w środku JavaScript/CSS i zasoby (np. data URI). Osobne katalogi, serwer gry, gry wymagające połączenia z internetem, dostępu do localStorage lub otwierania innych okien nie są obsługiwane w izolowanym graczu. Izolacja chroni konto portalu przed skryptami gry; możliwa jest rozbudowa dla innych typów gier w przyszłości.
- APK jest pobierany, nie uruchamiany w przeglądarce. Android może wymagać zezwolenia na instalację spoza sklepu; stosuj wyłącznie własne, zaufane i podpisane pliki APK.
- Sesja logowania przechowywana jest przez oficjalny SDK Supabase w przeglądarce. Wyloguj się na współdzielonym urządzeniu. Nie publikuj w repozytorium żadnych sekretów.
- Supabase jest przygotowany, ale wymaga utworzenia i konfiguracji rzeczywistego projektu. Wersja demonstracyjna nie symuluje logowania i nie obiecuje ochrony bez konfiguracji.

## 4. Stalowa Twierdza: zapis i ranking

- W Supabase zastosuj dodatkową migrację `setup/stalowa-twierdza.sql` jednorazowo (w projekcie JKT Games jest już zastosowana).
- W panelu administratora wgraj dostarczony plik `Stalowa_Twierdza.html` jako grę HTML. Wybierz widoczność prywatną lub publiczną. Aktualizuj następne wersje przez **Edycja → Nowa wersja pliku**, aby zachować identyfikator pozycji i jej dane. Usunięcie pozycji usuwa jej zapisy i wyniki.
- Zalogowany gracz ma oddzielny zapis solo i kooperacji. Zapisy są prywatne dla konta; ranking jest dostępny tylko zalogowanym kontom mającym dostęp do pozycji. Ranking kooperacji należy do konta gospodarza. W rankingu jest imię i krótki identyfikator, nie adres e-mail. Postęp jest zapisywany co 20 sekund gry, przy pauzie i ręcznie; wyniki są aktualizowane przy zapisie i zakończeniu.
- Gra nadal działa w izolowanym graczu. Portal przekazuje jedynie dozwolone operacje na danych gry, a nie token sesji, klucze ani dostęp do internetu. Most jest aktywny wyłącznie dla dokładnych zatwierdzonych wersji pliku HTML (lista SHA-256 w `assets/app.js`). Przy nowej wersji gry z zapisem trzeba dodać dozwolony skrót pliku i wersję cache w `index.html`.
- Ranking opiera się na danych przesłanych przez grę HTML i nie stanowi mechanizmu anty-cheat.

- Zatwierdzono wersje Stalowej Twierdzy 1.2 i 2.0 (odświeżona grafika i osadzona muzyka MP3). Obie korzystają z tego samego formatu zapisów i rankingu przy zachowaniu identyfikatora pozycji.

## 5. Stalowa Twierdza 2.1: kooperacja online

- Jednorazowo zastosuj `setup/stalowa-twierdza-online.sql` po bazowej migracji zapisu (w projekcie JKT Games została zastosowana). Nie zmienia istniejących zapisów.
- Wgraj najnowszy plik HTML przez **Edycja → Nowa wersja pliku**. Zachowuje to identyfikator gry. Odśwież portal na obu urządzeniach i zaloguj się na dwa różne konta Google.
- W grze wybierz Kooperacja online: gospodarz tworzy prywatny pokój, przekazuje 12-znakowy kod, gość dołącza, a gospodarz rozpoczyna. Pokoje są przypisane do pozycji katalogu i wygasają po maksymalnie sześciu godzinach.
- Gospodarz symuluje grę; gość przesyła sterowanie przez Supabase Realtime. Obie strony używają WASD lub strzałek, spacji lub Enter i Q/E/R. Kanały prywatne mają kierunkową autoryzację, bez przekazywania tokenu sesji do iframe.
- Gospodarz zapisuje wspólny postęp w slocie kooperacji. Gość ma własny wynik na swoim koncie, bez nadpisywania prywatnego zapisu. Gospodarz może wznowić zapis online, tworząc nowy pokój. Po utracie połączenia gra automatycznie czeka na ponowne dołączenie tego samego uczestnika. Zamknięcie pokoju przez gospodarza wymaga ponownego utworzenia pokoju.
- Portal nadal zatwierdza stare wersje do zapisu/rankingu; wyłącznie zatwierdzona wersja 2.1 uzyskuje most kooperacji online.
- Realtime wykorzystuje WebSocket (WSS); połączenie internetowe i dostęp do usługi są wymagane. Obecny ranking jest kliencki i nie zapewnia ochrony turniejowej przed oszustwami.


## 6. Głębia Oceanu 2: zryw, zapis i ranking

- Migracja `setup/glebia-oceanu.sql` tworzy dedykowane tabele zapisów i wyników, z RLS. W projekcie JKT Games została zastosowana.
- W panelu administratora wybierz istniejącą kartę **Głębia Oceanu → Edycja → Nowa wersja pliku** i wgraj dostarczony `Glebia_Oceanu_2.html`. Nie usuwaj istniejącej pozycji, ponieważ identyfikator gry wiąże ją z zapisami.
- Spacja lub przycisk Zryw: prędkość ×1,8 przez 1,5 s, ponowna aktywacja po 3 s od rozpoczęcia. Na dotyku dostępny jest przycisk.
- Zalogowany gracz ma jeden prywatny zapis. Automatyczny checkpoint co 20 sekund gry, przy pauzie i ręcznie; wynik zapisywany także po zakończeniu. W menu jest Kontynuuj, a ranking pokazuje 50 najlepszych kont i 10 ostatnich rund zalogowanego gracza.
- Zapis i ranking działają przez dotychczasową izolowaną ramkę z nową, odrębną obsługą dla zatwierdzonego skrótu SHA-256 i identyfikatora istniejącej pozycji. Gra nie otrzymuje JWT ani klucza. Plik samodzielny obsługuje lokalny zapis, bez rankingu w chmurze. Ranking rodzinny jest kliencki i nie zapewnia zabezpieczeń anty-cheat.


## Eksport aktualnej wersji gry (administrator)

- Po zalogowaniu na konto administratora otwórz **Edytuj → Eksportuj aktualną wersję**. Przycisk nie jest dostępny na publicznej karcie ani podczas dodawania nowej pozycji.
- Gry w Supabase i wbudowane pliki eksportują aktualny plik (HTML/APK itp.). Dla zatwierdzonych wersji Stalowej Twierdzy i Imperium glutków eksport uwzględnia aktualny wariant używany przez portal, bez wstrzykiwania zapisów gracza.
- Bistro, GUM SPLAT! i Łowca Ciemności eksportują ZIP ze swoim katalogiem `games/...`, publiczną konfiguracją `config.js` i instrukcją uruchomienia. Ich aktualizacje wieloplikowe nadal odbywają się w repozytorium. Eksport nie zawiera kont, zapisów ani rankingu.
- Po dodaniu lub usunięciu pliku w katalogu jednej z gier wieloplikowych uruchom `node scripts/update-game-export-manifest.cjs` i zapisz zmieniony manifest razem z grą. Zmiany w zawartości istniejącego pliku są pobierane bezpośrednio ze strony. Przed publikacją: `node scripts/update-game-export-manifest.cjs --check` oraz `node tests/game-export.cjs`.
