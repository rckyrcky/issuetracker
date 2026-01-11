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
  pgm.createTable("notifications", {
    id: "id",
    user_id: {
      type: "int",
      references: "users(id)",
      onDelete: "CASCADE",
    },
    actor_id: {
      type: "int",
      references: "users(id)",
      notNull: false,
      onDelete: "SET NULL",
    },
    type: {
      type: "varchar(50)",
      notNull: true,
    },
    entity_type: {
      type: "varchar(50)",
      notNull: true,
    },
    entity_id: {
      type: "int",
      notNull: true,
    },
    entity_name: {
      type: "varchar(100)",
      notNull: true,
    },
    message: {
      type: "text",
      notNull: true,
    },
    is_read: {
      type: "boolean",
      notNull: true,
      default: false,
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
  pgm.dropTable("notifications");
};
