#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/858fb1f18bbfa9edc962b025b7c9009eb25d08d196d42403b2967567f1f5086f/contract';
import endContract from '../../snapshots/858fb1f18bbfa9edc962b025b7c9009eb25d08d196d42403b2967567f1f5086f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/aadf02fd8ee3d37f6321af55c161ce7927e2405f9c55fb4a85f94afa4a34af4a/contract';
import startContract from '../../snapshots/aadf02fd8ee3d37f6321af55c161ce7927e2405f9c55fb4a85f94afa4a34af4a/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'EventDetailStatus',
        columns: [
          col('collectedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('eventId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('failureCount', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('lastError', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sourceModifiedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['eventId', 'type']),
          checkExpression('EventDetailStatus_type_check_579c43f2', sql`"type" IN ('overview')`),
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('homepage', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Event',
        column: col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'EventDetailStatus',
        index: 'EventDetailStatus_eventId_idx_6a266d47',
        columns: ['eventId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EventDetailStatus',
        foreignKey: {
          name: 'EventDetailStatus_eventId_fkey',
          columns: ['eventId'],
          references: { schema: 'public', table: 'Event', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
