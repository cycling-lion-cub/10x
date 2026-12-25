#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/77bac9e303914da6a245f83e90ba5cc5636f96599808ad6de3db6c4090bff8cc/contract';
import startContract from '../../snapshots/77bac9e303914da6a245f83e90ba5cc5636f96599808ad6de3db6c4090bff8cc/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/aadf02fd8ee3d37f6321af55c161ce7927e2405f9c55fb4a85f94afa4a34af4a/contract';
import endContract from '../../snapshots/aadf02fd8ee3d37f6321af55c161ce7927e2405f9c55fb4a85f94afa4a34af4a/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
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
        table: 'Event',
        columns: [
          col('address', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('addressDetail', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('category1', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('category2', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('category3', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('districtCode', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('endDate', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('imageLicense', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('imageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('isPublic', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('latitude', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('longitude', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('overview', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('regionCode', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('startDate', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('thumbnailUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tourApiId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tourApiModifiedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('zipcode', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Event_imageLicense_check_70dec5e0',
            sql`"imageLicense" IN ('Type1', 'Type3')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'EventTranslation',
        columns: [
          col('address', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('eventId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('language', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('overview', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sourceModifiedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['eventId', 'language']),
          checkExpression('EventTranslation_language_check_1221e4c5', sql`"language" IN ('en')`),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Event',
        constraint: 'Event_tourApiId_key',
        columns: ['tourApiId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'EventTranslation',
        index: 'EventTranslation_eventId_idx_6a266d47',
        columns: ['eventId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EventTranslation',
        foreignKey: {
          name: 'EventTranslation_eventId_fkey',
          columns: ['eventId'],
          references: { schema: 'public', table: 'Event', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
