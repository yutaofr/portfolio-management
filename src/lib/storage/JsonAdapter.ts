import fs from 'fs/promises';
import path from 'path';
import logger from '../logger';

const DATA_DIR = process.env.DATA_DIR || './data';

export class JsonAdapter<T> {
  private filePath: string;
  private defaultValue: T;

  constructor(filename: string, defaultValue: T) {
    this.filePath = path.join(DATA_DIR, filename);
    this.defaultValue = defaultValue;
  }

  async read(): Promise<T> {
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(data) as T;
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        logger.info(`File ${this.filePath} not found, creating with default value.`);
        await this.write(this.defaultValue);
        return this.defaultValue;
      }
      logger.error(`Error reading ${this.filePath}`, error);
      throw error;
    }
  }

  async write(data: T): Promise<void> {
    const tempPath = `${this.filePath}.tmp`;
    try {
      await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
      await fs.rename(tempPath, this.filePath);
    } catch (error) {
      logger.error(`Error writing ${this.filePath}`, error);
      throw error;
    }
  }

  async update(updater: (current: T) => T): Promise<void> {
    // Simple lock mechanism could be added here if high concurrency is expected
    // For single-user local app, read-modify-write is acceptable 99% of the time
    const current = await this.read();
    const newData = updater(current);
    await this.write(newData);
  }
}
