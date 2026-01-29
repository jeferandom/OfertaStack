/**
 * Configuration types for job sources
 * 
 * These types define the structure of the configuration file.
 * They remain in the infrastructure layer to avoid leaking config concerns into domain/application.
 */

/**
 * Configuration for a single job source
 */
export interface JobSourceConfig {
  /**
   * Base URL for fetching job offers from this source
   * This can be a pre-filtered results page (e.g., specific location, keyword, etc.)
   */
  baseUrl: string;
}

/**
 * Application-wide configuration
 */
export interface AppConfig {
  /**
   * Configuration for each job source
   * Key: source name (e.g., "computrabajo", "elempleo")
   * Value: source-specific configuration
   */
  jobSources: Record<string, JobSourceConfig>;
}
