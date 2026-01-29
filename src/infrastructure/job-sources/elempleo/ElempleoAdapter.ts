import axios from 'axios';
import * as cheerio from 'cheerio';
import { JobOffer } from '../../../domain/entities/JobOffer';
import { JobSourcePort } from '../../../domain/ports/JobSourcePort';
import { JobSourceConfig } from '../../config/types';

/**
 * Adapter: Elempleo Colombia
 * 
 * Implements the JobSourcePort for scraping job offers from Elempleo.
 * URL is injected via configuration, keeping the adapter flexible.
 */
export class ElempleoAdapter implements JobSourcePort {
  private readonly baseUrl: string;
  private readonly sourceName = 'elempleo';

  constructor(config: JobSourceConfig) {
    this.baseUrl = config.baseUrl;
  }

  async fetchOffers(): Promise<JobOffer[]> {
    try {
      console.log(`[${this.sourceName}] Fetching offers from: ${this.baseUrl}`);
      
      const response = await axios.get(this.baseUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: 10000,
      });

      const $ = cheerio.load(response.data);
      const offers: JobOffer[] = [];

      // Elempleo uses div.result-item or similar classes for job listings
      // This selector may need adjustment based on actual site structure
      $('article, .job-item, .result-item, div[class*="offer"], div[class*="job"]').each((_, element) => {
        try {
          const offer = this.parseJobElement($, element);
          if (offer) {
            offers.push(offer);
          }
        } catch (error) {
          console.error(`[${this.sourceName}] Error parsing job element:`, error);
        }
      });

      console.log(`[${this.sourceName}] Found ${offers.length} offers`);
      return offers;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`[${this.sourceName}] Failed to fetch offers: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Parses a single job listing element into a JobOffer
   */
  private parseJobElement($: cheerio.Root, element: cheerio.Element): JobOffer | null {
    const $el = $(element);

    // Try to find title link - common patterns
    const titleLink = $el.find('a[href*="oferta"], a.job-title, h2 a, h3 a').first();
    if (!titleLink.length) {
      return null;
    }

    const title = titleLink.attr('title')?.trim() || titleLink.text().trim();
    const relativeUrl = titleLink.attr('href');
    
    if (!title || !relativeUrl) {
      return null;
    }

    const url = this.buildAbsoluteUrl(relativeUrl);

    // Extract company - common patterns
    const company = $el.find('.company, .company-name, [class*="company"]')
      .first()
      .text()
      .trim() || undefined;

    // Extract location - common patterns
    const location = $el.find('.location, .job-location, [class*="location"]')
      .first()
      .text()
      .trim() || undefined;

    // Extract publication date - common patterns
    const dateText = $el.find('.date, .publication-date, time, [class*="date"]')
      .first()
      .text()
      .trim();
    const publishedAt = this.parseDate(dateText);

    // Extract description/raw text
    const description = $el.find('.description, .job-description, p')
      .first()
      .text()
      .trim() || title;
    const rawText = $el.text().replace(/\s+/g, ' ').trim();

    return {
      source: this.sourceName,
      title,
      description,
      company,
      location,
      publishedAt,
      url,
      rawText,
    };
  }

  /**
   * Builds absolute URL from relative path
   */
  private buildAbsoluteUrl(relativeUrl: string): string {
    if (relativeUrl.startsWith('http')) {
      return relativeUrl;
    }
    const baseUrlObj = new URL(this.baseUrl);
    return `${baseUrlObj.protocol}//${baseUrlObj.host}${relativeUrl}`;
  }

  /**
   * Parses date text into Date object
   * Handles Spanish date formats
   */
  private parseDate(dateText: string): Date | undefined {
    if (!dateText) return undefined;

    const now = new Date();
    const lowerText = dateText.toLowerCase();

    if (lowerText.includes('hoy')) {
      return now;
    }

    if (lowerText.includes('ayer')) {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      return yesterday;
    }

    // Match "Hace X días/horas"
    const daysMatch = lowerText.match(/hace\s+(\d+)\s+d[ií]as?/);
    if (daysMatch) {
      const days = parseInt(daysMatch[1], 10);
      const date = new Date(now);
      date.setDate(date.getDate() - days);
      return date;
    }

    const hoursMatch = lowerText.match(/hace\s+(\d+)\s+horas?/);
    if (hoursMatch) {
      const hours = parseInt(hoursMatch[1], 10);
      const date = new Date(now);
      date.setHours(date.getHours() - hours);
      return date;
    }

    // Try to parse standard date formats
    const parsedDate = new Date(dateText);
    if (!isNaN(parsedDate.getTime())) {
      return parsedDate;
    }

    return undefined;
  }
}
