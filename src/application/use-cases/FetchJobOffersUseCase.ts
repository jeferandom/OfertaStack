import { JobOffer } from '../../domain/entities/JobOffer';
import { JobSourcePort } from '../../domain/ports/JobSourcePort';

/**
 * Use Case: Fetch Job Offers
 * 
 * Orchestrates fetching job offers from multiple sources.
 * This layer remains agnostic of specific job sources - it only depends on the port interface.
 */
export class FetchJobOffersUseCase {
  constructor(private readonly jobSources: JobSourcePort[]) {}

  /**
   * Executes the use case: fetch offers from all sources, deduplicate, and sort
   * @returns Promise resolving to array of unique job offers sorted by publication date
   */
  async execute(): Promise<JobOffer[]> {
    try {
      // Fetch offers from all sources in parallel
      const allOffersPromises = this.jobSources.map((source) =>
        source.fetchOffers().catch((error) => {
          console.error(`Error fetching from source:`, error.message);
          return [] as JobOffer[];
        })
      );

      const allOffersArrays = await Promise.all(allOffersPromises);
      const allOffers = allOffersArrays.flat();

      // Deduplicate by URL
      const uniqueOffers = this.deduplicateByUrl(allOffers);

      // Sort by publication date (most recent first), then by title
      return this.sortOffers(uniqueOffers);
    } catch (error) {
      console.error('Error in FetchJobOffersUseCase:', error);
      throw error;
    }
  }

  /**
   * Removes duplicate job offers based on URL
   */
  private deduplicateByUrl(offers: JobOffer[]): JobOffer[] {
    const seen = new Set<string>();
    const unique: JobOffer[] = [];

    for (const offer of offers) {
      if (!seen.has(offer.url)) {
        seen.add(offer.url);
        unique.push(offer);
      }
    }

    return unique;
  }

  /**
   * Sorts offers by publication date (most recent first), then by title
   */
  private sortOffers(offers: JobOffer[]): JobOffer[] {
    return offers.sort((a, b) => {
      // Sort by publishedAt if both have dates
      if (a.publishedAt && b.publishedAt) {
        return b.publishedAt.getTime() - a.publishedAt.getTime();
      }
      // Offers with dates come before those without
      if (a.publishedAt && !b.publishedAt) return -1;
      if (!a.publishedAt && b.publishedAt) return 1;
      // If neither has a date, sort alphabetically by title
      return a.title.localeCompare(b.title);
    });
  }
}
