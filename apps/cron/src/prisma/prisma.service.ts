import { createDatabase, type Database } from "@10x/database";
import { Injectable, type OnApplicationShutdown } from "@nestjs/common";

@Injectable()
export class PrismaService implements OnApplicationShutdown {
  readonly db: Database;

  constructor() {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error(
        "DATABASE_URL이 없습니다. .env.example을 참고해 .env에 추가하세요.",
      );
    }
    this.db = createDatabase(url);
  }

  async onApplicationShutdown() {
    await this.db.close();
  }
}
