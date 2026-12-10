# GeoWiki

Explore the World, One Fact at a Time.

GeoWiki is an interactive geography encyclopedia for articles, maps, and quizzes.

## Main features

- Shared page layout, responsive navigation, and footer
- Structured homepage navigation:
  - **World Geography Exploration**: Explore countries (Taiwan, Japan, United Kingdom, United States with 50 states)
  - **Interactive Quizzes**: Taiwan Counties & Cities challenge (22 divisions), Japan Prefectures challenge (47 prefectures), United Kingdom Nations & Counties challenge (40 areas), and US 50 States challenge
  - **Featured Encyclopedia Articles**: Earth continents, oceans, and key geographical concepts
- Geography encyclopedia with searchable topic articles
- United States state list and shared state article template
- Interactive Quiz system: point and click challenge on unlabeled maps with accuracy scoring and real-time feedback

## Quizzes

- **Taiwan Counties Challenge** (`/quiz/taiwan/`): Explore and identify all 22 administrative divisions of Taiwan (6 special municipalities, 3 cities, 13 counties including Penghu, Kinmen, and Matsu).
- **Japan Prefectures Challenge** (`/quiz/japan/`): Explore and identify all 47 prefectures of Japan (1 To, 1 Do, 2 Fu, 43 Ken including Hokkaido and Okinawa inset).
- **United Kingdom Nations & Counties Challenge** (`/quiz/uk/`): Explore and identify 40 areas of the UK (Scotland, Wales, Northern Ireland, Greater London, and 36 traditional English counties).
- **50 States Challenge** (`/quiz/us/` or `/quiz/`): Find all 50 US states on an unlabeled SVG map. Click the state requested; each miss lowers accuracy. Correct areas remain marked until Restart.

## Technology stack

- Astro
- TypeScript
- HTML and CSS

## Installation

```bash
npm install
```

## Development commands

```bash
npm run dev
npm run build
npm run preview
```

## Deployment

The site is deployed to GitHub Pages at https://b101113027.github.io/GeoWiki/. Pushing to `main` runs `.github/workflows/deploy.yml`. In the repository settings, set Pages source to GitHub Actions.
