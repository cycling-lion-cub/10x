#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/858fb1f18bbfa9edc962b025b7c9009eb25d08d196d42403b2967567f1f5086f/contract';
import startContract from '../../snapshots/858fb1f18bbfa9edc962b025b7c9009eb25d08d196d42403b2967567f1f5086f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/861c2fafb999825263649dd10b7616351f68276ee31e2fb0445e8b4ea4c5ed44/contract';
import endContract from '../../snapshots/861c2fafb999825263649dd10b7616351f68276ee31e2fb0445e8b4ea4c5ed44/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'EventDetailStatus',
        constraint: 'EventDetailStatus_type_check_579c43f2',
      }),
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('ageLimit', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('duration', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('fee', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('hours', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('program', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('venue', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'EventDetailStatus',
        constraint: 'EventDetailStatus_type_check_f0f37af6',
        expression: sql`"type" IN ('overview', 'guide')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
