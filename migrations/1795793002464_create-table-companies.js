export const up = (pgm) => {
  pgm.createTable('companies', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    name: { type: 'VARCHAR(150)', notNull: true },
    location: { type: 'VARCHAR(150)', notNull: true },
    description: { type: 'TEXT' },
    owner: { type: 'VARCHAR(50)', references: 'users', onDelete: 'SET NULL' },
    created_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') },
  });
};

export const down = (pgm) => {
  pgm.dropTable('companies');
};
