# Anime Clicker · Yuna

Polska gra na Androida o lisiej strażniczce księżycowej świątyni. Dotykaj świetlistej kuli, zbieraj energię i rekrutuj drużynę dziewięciu duchów. Gra działa offline, bez konta, reklam i mikropłatności.

[**Pobierz APK 1.0.0 na Androida**](https://github.com/K-Kabak/anime-clicker/releases/download/v1.0.0/Anime-Clicker-1.0.0.apk) · [Wydanie i suma kontrolna](https://github.com/K-Kabak/anime-clicker/releases/tag/v1.0.0) · [Testy i kompilacje](https://github.com/K-Kabak/anime-clicker/actions/workflows/android.yml)

<img src="docs/yuna.jpg" width="300" alt="Ekran gry na Androidzie 15 z Yuną i sklepem drużyny" />

## Instalacja

Wymagany jest Android 8.0 lub nowszy z aktualnym Android System WebView. Otwórz pobrany plik APK na telefonie. Jeżeli system wyświetli pytanie o instalowanie z tego źródła, zezwól tylko aplikacji, z której otwierasz plik. Po instalacji możesz cofnąć zgodę.

To wydanie testowe podpisane kluczem debug z GitHub Actions. Kolejny build może mieć inny podpis i wymagać odinstalowania poprzedniej wersji. **Odinstalowanie gry lub wyczyszczenie jej danych usuwa lokalny postęp.**

## Pierwsze minuty

1. Dotknij kuli 15 razy. W zakładce **Drużyna** naciśnij cenę przy Kiko. Od tej chwili zyskujesz energię co sekundę.
2. Odbierz nagrodę w **Misjach**. Czerwona kropka oznacza, że czeka kolejna nagroda.
3. Po 40 dotknięciach **Rozbłysk** potroi produkcję i moc dotyku na 10 sekund. W zakładce **Talenty** możesz wydłużyć premię lub zwiększyć zarobki.
4. Dotknij imienia towarzysza, aby sprawdzić jego wkład. Wiersz sklepu pokazuje przyrost produkcji po zakupie. Na poziomach 10, 25, 50, 100 i 200 produkcja tej postaci podwaja się.
5. Po zebraniu 250 000 energii w jednym życiu możesz wybrać **Odrodzenie**. Wydana energia też się liczy. Każda zdobyta gwiazda dodaje na stałe 25% do produkcji i bazowej mocy dotyku.

Dotknij portretu Yuny, aby sprawdzić statystyki. Przycisk głośnika wycisza dźwięk. W ustawieniach można wyłączyć animacje. Gra zapisuje postęp co 3 sekundy, po zakupach i przy przejściu w tło. Limit zarobków offline wynosi od 8 do 24 godzin.

## Uruchamianie projektu

Do kompilacji użyj JDK 17, Gradle 8.11.1 i Android SDK Platform 35. Ustaw zmienną ANDROID_HOME lub wpisz ścieżkę SDK w lokalnym pliku local.properties. Testy logiki działają w Node.js 22 bez instalowania pakietów.

```sh
node --test
gradle :app:assembleDebug :app:lintDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Na podłączonym emulatorze z czystym stanem gry możesz też uruchomić `gradle :app:connectedDebugAndroidTest`. Skrypt `tests/emulator.sh` jest przeznaczony tylko dla tymczasowego emulatora CI. Zmienia rozdzielczość i czyści dane gry przed każdym scenariuszem.

Samą warstwę gry można przetestować w przeglądarce przez `python3 -m http.server 8080 --directory app/src/main/assets` pod adresem [localhost](http://localhost:8080). Przeglądarka korzysta z osobnego zapisu.

## Struktura

| Plik | Rola |
| --- | --- |
| [MainActivity.java](app/src/main/java/pl/kabak/animeclicker/MainActivity.java) | Android WebView, ładowanie zasobów z APK i obsługa cyklu życia |
| [engine.js](app/src/main/assets/engine.js) | Ekonomia, talenty, misje, odrodzenia i czas offline |
| [save.js](app/src/main/assets/save.js) | Walidacja i kopia poprzedniego zapisu |
| [ui.js](app/src/main/assets/ui.js) | Sterowanie, sklep, dźwięki i komunikaty |
| [Grafiki i style](app/src/main/assets/) | Oryginalne ilustracje anime wygenerowane na potrzeby gry, ikony SVG i układ ekranu |
