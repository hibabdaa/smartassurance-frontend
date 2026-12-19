## Structure (OBLIGATOIRE)
- src/pages/ : composants de route (PascalCase.jsx)
- src/components/ : UI réutilisable
- Tests co-localisés : Xxx.test.jsx à côté de Xxx.jsx

## Invariants durs
- TOUS les appels API via Axios (jamais fetch)
- Routes protégées via ProtectedRoute
- Notifications via Toast (jamais alert())
- Chaque nouvelle page DOIT avoir son *.test.jsx

## Vérification avant commit
- npm test — TOUS les tests doivent passer
- npm run lint — zéro erreur oxlint