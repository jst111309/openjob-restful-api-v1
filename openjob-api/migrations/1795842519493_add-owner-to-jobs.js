export const up = (pgm) => {
  pgm.addColumn('jobs', {
    owner: { type: 'VARCHAR(50)', references: 'users', onDelete: 'SET NULL' },
  });
};

export const down = (pgm) => {
  pgm.dropColumn('jobs', 'owner');
};
