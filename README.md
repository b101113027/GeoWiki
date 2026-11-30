# GeoWiki

Explore the World, One Fact at a Time.

GeoWiki is an interactive geography encyclopedia for articles, maps, and quizzes.

## Main features

- Shared page layout, responsive navigation, and footer
- Structured homepage navigation:
  - **World Geography Exploration**: Explore countries (Taiwan, United States with 50 states)
  - **Interactive Quizzes**: Taiwan Counties & Cities challenge (22 divisions) and US 50 States challenge
  - **Featured Encyclopedia Articles**: Earth continents, oceans, and key geographical concepts
- Geography encyclopedia with searchable topic articles
- United States state list and shared state article template
- Interactive Quiz system: point and click challenge on unlabeled maps with accuracy scoring and real-time feedback

## Quizzes

- **Taiwan Counties Challenge** (`/quiz/taiwan/`): Explore and identify all 22 administrative divisions of Taiwan (6 special municipalities, 3 cities, 13 counties including Penghu, Kinmen, and Matsu).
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
