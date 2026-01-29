import { JobOffer } from '../entities/JobOffer';

/**
 * Port: JobSourcePort
 * 
 * Defines the contract that all job source adapters must implement.
 * This keeps the core domain agnostic of how job offers are fetched.
 */
export interface JobSourcePort {
  /**
   * Fetches job offers from a specific source
   * @returns Promise resolving to an array of JobOffer entities
   */
  fetchOffers(): Promise<JobOffer[]>;
}
