# OfertaStack

A Node.js + TypeScript job scraper built with **Hexagonal Architecture** (Ports & Adapters) for scraping job offers in Colombia.

## Architecture

This project follows hexagonal architecture principles to keep the core domain completely agnostic of external systems:

```
src/
├── domain/              # Core domain layer (business logic)
│   ├── entities/        # Domain entities (JobOffer)
│   └── ports/           # Port interfaces (JobSourcePort)
├── application/         # Application layer (use cases)
│   └── use-cases/       # Use case implementations
├── infrastructure/      # Infrastructure layer (adapters)
│   ├── config/          # Configuration types
│   └── job-sources/     # Job source adapters
│       ├── computrabajo/
│       └── elempleo/
└── main.ts              # Application entry point
```

### Key Principles

- **Domain agnostic**: Core domain has no knowledge of job sources
- **Pluggable sources**: New job sources can be added by implementing `JobSourcePort`
- **Configuration-driven**: URLs and settings come from `config.json`, not hardcoded
- **Clean separation**: Each layer has clear responsibilities

## Features

- Scrapes job offers from multiple sources in parallel
- Deduplicates offers by URL
- Sorts results by publication date
- Configurable via JSON file
- Error handling per source (one failure doesn't break others)

## Initial Sources

- **Computrabajo Colombia**: JavaScript jobs in Antioquia
- **Elempleo**: General job listings

## Configuration

Edit `config.json` to customize job source URLs:

```json
{
  "jobSources": {
    "computrabajo": {
      "baseUrl": "https://co.computrabajo.com/trabajo-de-javascript-en-antioquia"
    },
    "elempleo": {
      "baseUrl": "https://www.elempleo.com/co/ofertas-empleo/"
    }
  }
}
```

The `baseUrl` should point to a results page (already filtered if desired). The scraper will extract job listings from that page.

## Installation

```bash
npm install
```

## Usage

```bash
# Build the project
npm run build

# Run the scraper
npm start

# Or do both
npm run dev
```

## Adding a New Job Source

1. Create a new adapter in `src/infrastructure/job-sources/[source-name]/`
2. Implement the `JobSourcePort` interface
3. Accept `JobSourceConfig` in constructor
4. Parse HTML with cheerio to extract job offers
5. Add configuration to `config.json`
6. Wire up the adapter in `src/main.ts`

Example:

```typescript
export class NewSourceAdapter implements JobSourcePort {
  constructor(private readonly config: JobSourceConfig) {}
  
  async fetchOffers(): Promise<JobOffer[]> {
    // Implementation
  }
}
```

## Tech Stack

- **TypeScript**: Type-safe development
- **axios**: HTTP client for fetching pages
- **cheerio**: HTML parsing (jQuery-like API)
- **Node.js**: Runtime environment

## Project Structure Details

### Domain Layer
- **JobOffer**: Entity representing a job offer
- **JobSourcePort**: Interface that all job sources must implement

### Application Layer
- **FetchJobOffersUseCase**: Orchestrates fetching from multiple sources, deduplication, and sorting

### Infrastructure Layer
- **ComputrabajoAdapter**: Scraper for Computrabajo Colombia
- **ElempleoAdapter**: Scraper for Elempleo
- **Config types**: TypeScript interfaces for configuration

## Future Enhancements

- Database persistence
- Scheduled scraping
- Advanced filtering/query parameters
- Pagination support
- Rate limiting
- Caching
- REST API or CLI improvements

## License

ISC
