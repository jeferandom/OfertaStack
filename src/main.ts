import * as fs from 'fs';
import * as path from 'path';
import { FetchJobOffersUseCase } from './application/use-cases/FetchJobOffersUseCase';
import { ComputrabajoAdapter } from './infrastructure/job-sources/computrabajo/ComputrabajoAdapter';
import { ElempleoAdapter } from './infrastructure/job-sources/elempleo/ElempleoAdapter';
import { AppConfig } from './infrastructure/config/types';
import { JobSourcePort } from './domain/ports/JobSourcePort';

/**
 * Main entry point for the job scraper application
 * 
 * Responsibilities:
 * 1. Load configuration from config.json
 * 2. Instantiate job source adapters with their respective configs
 * 3. Wire up the use case with the adapters
 * 4. Execute and display results
 */
async function main() {
  try {
    console.log('=== OfertaStack Job Scraper ===\n');

    // Load configuration
    const configPath = path.join(__dirname, '../config.json');
    const configData = fs.readFileSync(configPath, 'utf-8');
    const config: AppConfig = JSON.parse(configData);

    // Validate configuration
    if (!config.jobSources || Object.keys(config.jobSources).length === 0) {
      throw new Error('No job sources configured in config.json');
    }

    // Instantiate adapters with their configurations
    const adapters: JobSourcePort[] = [];

    if (config.jobSources.computrabajo) {
      adapters.push(new ComputrabajoAdapter(config.jobSources.computrabajo));
    }

    if (config.jobSources.elempleo) {
      adapters.push(new ElempleoAdapter(config.jobSources.elempleo));
    }

    if (adapters.length === 0) {
      throw new Error('No valid adapters could be instantiated');
    }

    console.log(`Configured ${adapters.length} job source(s)\n`);

    // Create and execute use case
    const useCase = new FetchJobOffersUseCase(adapters);
    const offers = await useCase.execute();

    // Display results
    console.log('\n=== Results ===');
    console.log(`Total job offers found: ${offers.length}\n`);

    if (offers.length > 0) {
      offers.forEach((offer, index) => {
        console.log(`${index + 1}. [${offer.source}] ${offer.title}`);
        if (offer.company) console.log(`   Company: ${offer.company}`);
        if (offer.location) console.log(`   Location: ${offer.location}`);
        if (offer.publishedAt) {
          console.log(`   Published: ${offer.publishedAt.toLocaleDateString()}`);
        }
        console.log(`   URL: ${offer.url}`);
        console.log('');
      });
    } else {
      console.log('No job offers found. This could be due to:');
      console.log('1. Network issues');
      console.log('2. Website structure changes (selectors need updating)');
      console.log('3. Invalid URLs in config.json');
    }

    console.log('=== Done ===');
  } catch (error) {
    console.error('\n*** ERROR ***');
    if (error instanceof Error) {
      console.error(error.message);
      if (error.stack) {
        console.error('\nStack trace:');
        console.error(error.stack);
      }
    } else {
      console.error('An unknown error occurred:', error);
    }
    process.exit(1);
  }
}

// Run the application
main();
