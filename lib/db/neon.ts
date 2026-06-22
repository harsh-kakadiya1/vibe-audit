import { neon } from '@neondatabase/serverless';

const databaseUrl = process.env.DATABASE_URL;

// Simple database client helper that connects to Neon
// If DATABASE_URL is missing, it logs a warning and uses a mock client to prevent crash in build/local dev
export const sql = databaseUrl
  ? neon(databaseUrl)
  : (() => {
      console.warn('DATABASE_URL is not set. Database queries will run against a mock database client.');
      
      const mockClient = async (queryStrings: TemplateStringsArray, ...values: any[]) => {
        const queryText = queryStrings.join('?');
        const normalized = queryText.toLowerCase().replace(/\s+/g, ' ').replace(/public\./g, '').trim();
        console.log(`[MOCK DB RUN NORMALIZED]: "${normalized}"`, values);
        
        // Return dummy mock records based on simple queries to let the app run locally without crashing
        if (normalized.includes('select * from profiles where id =') || normalized.includes('select * from profiles where id=')) {
          return [{
            id: values[0] || '00000000-0000-0000-0000-000000000000',
            email: 'developer@example.com',
            plan: 'free',
            scans_used_today: 0,
            scans_reset_at: new Date().toISOString(),
            credits: 0,
          }];
        }
        if (normalized.includes('select * from profiles where email =') || normalized.includes('select * from profiles where email=')) {
          return [{
            id: '00000000-0000-0000-0000-000000000000',
            email: values[0] || 'developer@example.com',
            plan: 'free',
            scans_used_today: 0,
            scans_reset_at: new Date().toISOString(),
            credits: 0,
          }];
        }
        if (normalized.includes('select id from sites') || normalized.includes('select * from sites')) {
          return [];
        }
        if (normalized.includes('insert into sites')) {
          return [{ id: 'mock-site-id' }];
        }
        if (normalized.includes('insert into scans')) {
          return [{ id: 'mock-scan-id' }];
        }
        if (normalized.includes('select status from scans') || normalized.includes('select pages_crawled from scans')) {
          return [{
            status: 'complete',
            pages_crawled: 5,
          }];
        }
        if (normalized.includes('select count(*)')) {
          return [{ count: 0 }];
        }
        if (normalized.includes('select scans.*') || normalized.includes('select * from scans where id =') || normalized.includes('select * from scans where id=')) {
          return [{
            id: values[0] || 'mock-scan-id',
            site_id: 'mock-site-id',
            user_id: '00000000-0000-0000-0000-000000000000',
            status: 'complete',
            security_score: 90,
            seo_score: 85,
            performance_score: 95,
            overall_score: 90,
            pages_crawled: 5,
            started_at: new Date(Date.now() - 30000).toISOString(),
            completed_at: new Date().toISOString(),
            created_at: new Date(Date.now() - 30000).toISOString(),
            url: 'https://example.com',
            label: 'example.com',
          }];
        }
        if (normalized.includes('select * from issues')) {
          return [];
        }
        return [];
      };

      return mockClient as any;
    })();
