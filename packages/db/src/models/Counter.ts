import { Model, type Query } from '@nozbe/watermelondb';
import { children, date, field, readonly, text } from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';

import { Columns, Tables } from '../schema';
import type { CounterEvent } from './CounterEvent';

const c = Columns.counters;

export class Counter extends Model {
  static override table = Tables.counters;

  static override associations: Associations = {
    [Tables.counterEvents]: { type: 'has_many', foreignKey: Columns.counterEvents.counterId },
  };

  @text(c.name) name!: string;
  @field(c.value) value!: number;
  @readonly @date(c.createdAt) createdAt!: Date;
  @date(c.updatedAt) updatedAt!: Date;

  @children(Tables.counterEvents) events!: Query<CounterEvent>;
}
