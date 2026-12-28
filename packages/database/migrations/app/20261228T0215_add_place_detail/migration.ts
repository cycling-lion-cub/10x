#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/57324e4f385c14a9d33cd6d308dcb9b35a95276e1cf468f5c0a067a53fe8ac47/contract';
import startContract from '../../snapshots/57324e4f385c14a9d33cd6d308dcb9b35a95276e1cf468f5c0a067a53fe8ac47/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/922d04b38e5feb1d38271434e33f09fc8a58d1271089c4e673a0ac0045aa1857/contract';
import endContract from '../../snapshots/922d04b38e5feb1d38271434e33f09fc8a58d1271089c4e673a0ac0045aa1857/contract.json' with { type: 'json' };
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
        table: 'PlaceDetailStatus',
        columns: [
          col('collectedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('failureCount', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('lastError', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('placeId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('rawItems', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('sourceModifiedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['placeId', 'type']),
          checkExpression(
            'PlaceDetailStatus_type_check_1220d990',
            sql`"type" IN ('overview', 'guide', 'fee', 'images')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'PlaceImage',
        columns: [
          col('license', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('placeId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('position', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('thumbnailUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('url', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['placeId', 'position']),
          checkExpression(
            'PlaceImage_license_check_e6169813',
            sql`"license" IN ('Type1', 'Type3')`,
          ),
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'Place',
        column: col('closedDays', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Place',
        column: col('fee', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Place',
        column: col('homepage', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Place',
        column: col('hours', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Place',
        column: col('parking', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Place',
        column: col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'PlaceDetailStatus',
        index: 'PlaceDetailStatus_placeId_idx_918e92e1',
        columns: ['placeId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'PlaceImage',
        index: 'PlaceImage_placeId_idx_918e92e1',
        columns: ['placeId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'PlaceDetailStatus',
        foreignKey: {
          name: 'PlaceDetailStatus_placeId_fkey',
          columns: ['placeId'],
          references: { schema: 'public', table: 'Place', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'PlaceImage',
        foreignKey: {
          name: 'PlaceImage_placeId_fkey',
          columns: ['placeId'],
          references: { schema: 'public', table: 'Place', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
