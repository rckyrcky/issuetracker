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
  pgm.createTable(
    "collaborations",
    {
      id: "id",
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
      status: {
        type: "varchar(20)",
        notNull: true,
        default: "member",
      },
      created_at: {
        type: "timestamp",
        notNull: true,
        default: pgm.func("now()"),
      },
    },
    { constraints: { unique: ["project_id", "user_id"] } }
  );
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropTable("collaborations");
};
