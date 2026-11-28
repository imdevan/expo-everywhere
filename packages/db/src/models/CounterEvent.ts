import { Model, type Relation } from '@nozbe/watermelondb';
import { date, field, readonly, relation } from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';

import { Columns, Tables } from '../schema';
import type { Counter } from './Counter';

const c = Columns.counterEvents;

export type CounterDelta = 1 | -1;

export class CounterEvent extends Model {
  static override table = Tables.counterEvents;

  static override associations: Associations = {
    [Tables.counters]: { type: 'belongs_to', key: c.counterId },
  };

  @field(c.counterId) counterId!: string;
  @field(c.delta) delta!: CounterDelta;
  @readonly @date(c.createdAt) createdAt!: Date;

  @relation(Tables.counters, c.counterId) counter!: Relation<Counter>;
}
