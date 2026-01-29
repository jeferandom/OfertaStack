/**
 * Domain Entity: JobOffer
 * 
 * Represents a job offer scraped from any source.
 * The domain layer is completely agnostic of the source implementation.
 */
export interface JobOffer {
  /**
   * The name of the source where this offer was found (e.g., "computrabajo", "elempleo")
   */
  source: string;

  /**
   * Job title
   */
  title: string;

  /**
   * Job description (HTML or plain text)
   */
  description: string;

  /**
   * Company name (optional)
   */
  company?: string;

  /**
   * Job location (optional)
   */
  location?: string;

  /**
   * Publication date (optional)
   */
  publishedAt?: Date;

  /**
   * URL to the job offer detail page
   */
  url: string;

  /**
   * Raw text content from the job offer
   */
  rawText: string;
}
