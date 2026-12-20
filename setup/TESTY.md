# Testy po podłączeniu Supabase

| Rola | Publiczna pozycja | Prywatna pozycja | Upload / edycja / usuwanie |
|---|---|---|---|
| Gość / brak sesji | Tak | Nie | Nie |
| Zalogowany bez zatwierdzenia | Tak | Nie | Nie |
| Członek rodziny | Tak | Tak | Nie |
| Administrator | Tak | Tak | Tak |

Sprawdź każdą rolę zarówno w UI, jak i bezpośrednio w API Storage (odczyt prywatnego pliku i próba zapisu). Sprawdź przejście private → public → private i weryfikuj dostęp bez sesji po każdej zmianie. Sprawdź usunięcie pliku i okładki. Testuj z przykładowymi danymi, nie z poufnymi treściami. Nie publikuj klucza service_role.
