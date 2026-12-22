#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/374faf13ce29a3aea5f433f12821e5a7b8268b6a722b5ec9b1c710b1d0c566f2/contract';
import startContract from '../../snapshots/374faf13ce29a3aea5f433f12821e5a7b8268b6a722b5ec9b1c710b1d0c566f2/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/77bac9e303914da6a245f83e90ba5cc5636f96599808ad6de3db6c4090bff8cc/contract';
import endContract from '../../snapshots/77bac9e303914da6a245f83e90ba5cc5636f96599808ad6de3db6c4090bff8cc/contract.json' with { type: 'json' };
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
      this.createTable({
        schema: 'public',
        table: 'PlaceTranslation',
        columns: [
          col('address', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('language', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('overview', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('placeId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('sourceModifiedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['placeId', 'language']),
          checkExpression('PlaceTranslation_language_check_1221e4c5', sql`"language" IN ('en')`),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'PlaceTranslation',
        index: 'PlaceTranslation_placeId_idx_918e92e1',
        columns: ['placeId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'PlaceTranslation',
        foreignKey: {
          name: 'PlaceTranslation_placeId_fkey',
          columns: ['placeId'],
          references: { schema: 'public', table: 'Place', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
