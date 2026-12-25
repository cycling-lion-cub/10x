#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/57324e4f385c14a9d33cd6d308dcb9b35a95276e1cf468f5c0a067a53fe8ac47/contract';
import endContract from '../../snapshots/57324e4f385c14a9d33cd6d308dcb9b35a95276e1cf468f5c0a067a53fe8ac47/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/861c2fafb999825263649dd10b7616351f68276ee31e2fb0445e8b4ea4c5ed44/contract';
import startContract from '../../snapshots/861c2fafb999825263649dd10b7616351f68276ee31e2fb0445e8b4ea4c5ed44/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'EventDetailStatus',
        constraint: 'EventDetailStatus_type_check_f0f37af6',
      }),
      this.createTable({
        schema: 'public',
        table: 'EventImage',
        columns: [
          col('eventId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('license', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('thumbnailUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('url', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['eventId', 'position']),
          checkExpression(
            'EventImage_license_check_e6169813',
            sql`"license" IN ('Type1', 'Type3')`,
          ),
        ],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'EventDetailStatus',
        constraint: 'EventDetailStatus_type_check_cfeaba91',
        expression: sql`"type" IN ('overview', 'guide', 'images')`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'EventImage',
        index: 'EventImage_eventId_idx_6a266d47',
        columns: ['eventId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EventImage',
        foreignKey: {
          name: 'EventImage_eventId_fkey',
          columns: ['eventId'],
          references: { schema: 'public', table: 'Event', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
