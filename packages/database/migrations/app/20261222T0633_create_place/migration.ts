#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/c389dcaacf4af9832adcb7fe36f187c4618444c46fafd52a5a5f81e366d2b375/contract';
import endContract from '../../snapshots/c389dcaacf4af9832adcb7fe36f187c4618444c46fafd52a5a5f81e366d2b375/contract.json' with { type: 'json' };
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

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Place',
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
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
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
          col('thumbnailUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tourApiId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tourApiModifiedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('zipcode', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Place_imageLicense_check_70dec5e0',
            sql`"imageLicense" IN ('Type1', 'Type3')`,
          ),
          checkExpression('Place_type_check_af6e131e', sql`"type" IN ('attraction', 'culture')`),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Place',
        constraint: 'Place_tourApiId_key',
        columns: ['tourApiId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
