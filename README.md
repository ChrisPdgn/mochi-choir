# Mochi Choir

A silly singing game for your phone. The choir asks for a note, you sing it.
Hit it and everyone melts. Miss it and everyone overreacts.

Plain HTML, CSS and JavaScript: no build step and no dependencies. Your
microphone is only used to measure pitch, on your own device. Nothing is
recorded or sent anywhere.

## Run it

```bash
npm start
```

Then open http://localhost:8137. Browsers only allow the microphone on
`localhost` or an `https` address.

- `/?fake` adds a pretend singer and a button for every reaction
- `/preview.html` shows all the drawings
- `npm test` checks the pitch detection and the game rules
- `js/settings.js` holds every number worth tuning

The lettering is [Fredoka](https://github.com/hafontia/Fredoka-One), under the
SIL Open Font License (see `fonts/OFL.txt`).
