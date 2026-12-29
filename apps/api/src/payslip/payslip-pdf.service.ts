import { existsSync } from 'node:fs';
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import type { Browser } from 'puppeteer-core';
import { AppLoggerService } from '../common/logging/app-logger.service.js';

// Preserve native ESM dynamic import() even under CJS runtime / Jest transpilation.
const loadPuppeteer = new Function(
  'return import("puppeteer-core")',
) as () => Promise<typeof import('puppeteer-core')>;

const CANDIDATE_EXECUTABLES = [
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
];

/**
 * Hardened server-side HTML-to-PDF renderer using puppeteer-core + system Chromium (ADR-0007).
 * - Blocks all external network requests (only data: and about:blank permitted).
 * - Disables JavaScript execution inside rendered HTML pages.
 * - Renders directly to Buffer (zero temporary files written to disk).
 * - Serialises rendering with concurrency 1 to bound memory usage.
 */
@Injectable()
export class PayslipPdfService implements OnModuleDestroy {
  private readonly logger = new AppLoggerService();
  private browser: Browser | null = null;
  private lockChain: Promise<unknown> = Promise.resolve();

  private resolveExecutablePath(): string {
    const envPath = process.env.PUPPETEER_EXECUTABLE_PATH?.trim();
    if (envPath && existsSync(envPath)) {
      return envPath;
    }
    for (const candidate of CANDIDATE_EXECUTABLES) {
      if (existsSync(candidate)) {
        return candidate;
      }
    }
    throw new Error(
      'Chromium executable not found. Set PUPPETEER_EXECUTABLE_PATH or run inside the Docker API image.',
    );
  }

  private async ensureBrowser(): Promise<Browser> {
    if (this.browser && this.browser.connected) {
      return this.browser;
    }
    const executablePath = this.resolveExecutablePath();
    const puppeteerMod = await loadPuppeteer();
    const launcher = puppeteerMod.default ?? puppeteerMod;
    this.browser = await launcher.launch({
      executablePath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--no-zygote',
        '--disable-background-networking',
        '--disable-default-apps',
        '--disable-extensions',
        '--disable-sync',
      ],
    });
    return this.browser;
  }

  async renderHtmlToPdfBuffer(html: string): Promise<Buffer> {
    const run = async (): Promise<Buffer> => {
      const browser = await this.ensureBrowser();
      const page = await browser.newPage();
      try {
        await page.setJavaScriptEnabled(false);
        await page.setRequestInterception(true);
        page.on('request', (req) => {
          const url = req.url();
          if (url === 'about:blank' || url.startsWith('data:')) {
            void req.continue();
          } else {
            void req.abort('blockedbyclient');
          }
        });

        await page.setContent(html, { waitUntil: 'load', timeout: 15_000 });
        const pdfUint8 = await page.pdf({
          format: 'A4',
          printBackground: true,
          margin: { top: '12mm', right: '12mm', bottom: '12mm', left: '12mm' },
        });
        return Buffer.from(pdfUint8);
      } finally {
        await page.close().catch(() => undefined);
      }
    };

    const next = this.lockChain.then(run, run);
    this.lockChain = next.catch(() => undefined);
    return next;
  }

  async closeBrowser(): Promise<void> {
    if (this.browser) {
      const b = this.browser;
      this.browser = null;
      await b.close().catch(() => undefined);
      this.logger.log({ event: 'PAYSLIP_CHROMIUM_CLOSED' }, 'PayslipPdfService');
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.closeBrowser();
  }
}
