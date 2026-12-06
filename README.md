# Retro-afspiller

Et Home Assistant-kort til Music Assistant, lavet til en 7" touchskærm (800×480) på Retroanlægget. Bruges sammen med [Flightwall](https://github.com/outlooknerd/flightwall), men virker også alene.

Funktioner: Spiller nu med farver fra coveret, Spotify-bibliotek og søgning med skærmtastatur, playlister og albums med valg af startsang, kunstnervisning, radio via TuneIn og kø.

## Krav

- Music Assistant (integrationen i HA)
- [mass_queue](https://github.com/droans/mass_queue) for kø, playlister og albums
- Valgfrit: en favorit-knap fra Music Assistant (`button.<spiller>_favorit`)

## Installation via HACS

1. HACS → menuen (⋮) → **Brugerdefinerede repositories**.
2. Repository: `https://github.com/outlooknerd/retro-afspiller`, type **Dashboard**.
3. Find **Retro-afspiller** og installér. HACS tilføjer selv ressourcen.
4. Genindlæs browseren.

## Kortet

```yaml
type: custom:retro-afspiller
entity: media_player.retroanlaeg
config_entry_id: <Music Assistant config entry>
queue_entry_id: <mass_queue config entry>
favorite_entity: button.retroanlaeg_favorit
start_url: https://flightwall.example/start?kiosk=1   # valgfri START-knap
idle_minutes: 5                                       # retur til start_url, når der ikke spilles
volume_step: 5
stations:          # Mine stationer (standard)
  - name: DR P1
    uri: tunein--xxxx://radio/s24860
stations_dk: []    # DK-fanen
stations_local: [] # Lokal-fanen
```

Mine stationer, som du tilføjer på skærmen, gemmes i browseren på den enhed, du tilføjer dem fra.

## Udgivelser

Hæv `VERSION` øverst i `retro-afspiller.js` og skriv i `CHANGELOG.md`. Når ændringen flettes ind i `main`, laver en GitHub Action udgivelsen, og HACS tilbyder opdateringen.
