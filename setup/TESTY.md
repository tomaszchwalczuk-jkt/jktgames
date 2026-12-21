# Testy po podłączeniu Supabase

| Rola | Publiczna pozycja | Prywatna pozycja | Upload / edycja / usuwanie |
|---|---|---|---|
| Gość / brak sesji | Tak | Nie | Nie |
| Zalogowany bez zatwierdzenia | Tak | Nie | Nie |
| Członek rodziny | Tak | Tak | Nie |
| Administrator | Tak | Tak | Tak |

Sprawdź każdą rolę zarówno w UI, jak i bezpośrednio w API Storage (odczyt prywatnego pliku i próba zapisu). Sprawdź przejście private → public → private i weryfikuj dostęp bez sesji po każdej zmianie. Sprawdź usunięcie pliku i okładki. Testuj z przykładowymi danymi, nie z poufnymi treściami. Nie publikuj klucza service_role.

## Edycja i aktualizacja wersji

- Zaloguj się jako administrator: wszystkie cztery karty mają przycisk Edytuj; konto bez uprawnień nie ma przycisków.
- Otwórz grę wbudowaną, zapisz bez wyboru pliku; powinna zachować tytuł, okładkę i datę, pojawić się tylko raz, uruchamiać się z magazynu i mieć znacznik importu.
- Podmień HTML lub APK w istniejącej pozycji, sprawdź zachowanie identyfikatora, metadanych i okładki; sprawdź, że uruchamia się nowa wersja.
- Zasymuluj błąd przesłania i błąd zapisu; poprzednia wersja musi pozostać dostępna.
- Zmień widoczność przeniesionej pozycji i usuń ją; statyczna karta nie może powrócić. Pierwotny publiczny plik w GitHub pozostaje publiczny.
