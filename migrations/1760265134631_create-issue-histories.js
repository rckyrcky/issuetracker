/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  pgm.createTable("issue_histories", {
    id: "id",
    issue_id: {
      type: "int",
      references: "issues(id)",
      onDelete: "CASCADE",
      notNull: true,
    },
    user_id: {
      type: "int",
      references: "users(id)",
      onDelete: "CASCADE",
      notNull: true,
    },
    type: {
      type: "varchar(50)",
      notNull: true,
    },
    old_value: {
      type: "text",
      notNull: false,
    },
    new_value: {
      type: "text",
      notNull: false,
    },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("now()"),
    },
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropTable("issue_histories");
};
