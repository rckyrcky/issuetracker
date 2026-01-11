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
  pgm.createTable("issues", {
    id: "id",
    title: {
      type: "varchar(100)",
      notNull: true,
    },
    description: {
      type: "text",
      notNull: true,
    },
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "open",
      check: "status IN ('open', 'in progress', 'closed')",
    },
    priority: {
      type: "varchar(20)",
      notNull: true,
      default: "medium",
      check: "priority IN ('low', 'medium', 'high')",
    },
    project_id: {
      type: "int",
      references: "projects(id)",
      onDelete: "CASCADE",
      notNull: true,
    },
    user_id: {
      type: "int",
      references: "users(id)",
      onDelete: "CASCADE",
      notNull: true,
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
  pgm.dropTable("issues");
};
