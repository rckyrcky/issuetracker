import { Pool } from "pg";
import bcrypt from "bcrypt";

const password = await bcrypt.hash("halo12345", 12);
const users = [
  { name: "John", email: "john@example.com", password },
  { name: "Alice", email: "alice@example.com", password },
  { name: "Bob", email: "bob@example.com", password },
  { name: "Charlie", email: "charlie@example.com", password },
];
const usersValues = users
  .map((u) => `('${u.name}', '${u.email}', '${u.password}')`)
  .join(", ");

// const ca = Buffer.from(process.env.PGCERTIFICATE!, "base64").toString();

const pool = new Pool({
  // ssl: {
  //   rejectUnauthorized: true,
  //   ca: ca,
  // },
});

const client = await pool.connect();

try {
  await client.query("BEGIN");

  console.log("Resetting table first...");

  await client.query(`
    TRUNCATE users, projects, issues, comments, collaborations, issue_histories, notifications
    RESTART IDENTITY CASCADE
    `);

  console.log("Table has been reset!");

  console.log("Seeding started...");

  // users
  await client.query(`
    insert into users(name, email, password)
    values ${usersValues}`);

  console.log("Users seeded!");

  // projects john
  await client.query(`
    insert into projects(name, user_id, created_at)
    select
        'Projects John #' || i,
        1,
        now() + (i * interval '1 minute')
    from generate_series(1,100) as s(i)
    `);

  console.log("John's projects seeded!");

  // soft deleted projects john
  await client.query(`
    insert into projects(name, user_id, created_at, deleted_at)
    select
        'Projects John #' || i,
        1,
        now() + (i * interval '1 minute'),
        now() + (i * interval '10 minute')
    from generate_series(101,200) as s(i)
    `);

  console.log("John's soft deleted projects seeded!");

  // projects
  await client.query(`
    with generated as (
      select
        '#' || i as name,
        case
          when random() > 0.5 then 2
          else 3
        end as user_id,
        now() + (i * interval '1 minute') as created_at
      from generate_series(201,400) as s(i)
    )
    insert into projects(name, user_id, created_at)
    select
        case
          when g.user_id = 2 then 'Projects Alice ' || g.name
          else 'Projects Bob ' || g.name
        end,
        g.user_id,
        g.created_at
    from generated g
    `);

  console.log("Someone's projects seeded!");

  // issues
  await client.query(`
    insert into issues(title, description, status, priority, project_id, user_id, created_at)
    select
        'Issues by John #' || i,
        'Description for issues #' || i,
        case
            when random() > 0.7 then 'open'
            when random() > 0.2 then 'in progress'
            else 'closed'
        end,
        case
            when random() > 0.7 then 'low'
            when random() > 0.2 then 'medium'
            else 'high'
        end,
        1,
        1,
        now() + (i * interval '1 minute')
    from generate_series(1,200) as s(i)
    `);

  console.log("Issues seeded!");

  // comments
  await client.query(`
    insert into comments(content, issue_id, user_id, created_at)
    select
        '#' || i || ' This is user comment and is very detailed, informative, and constructive so that the issue will be solved quickly',
        1,
        case
            when random() > 0.7 then 2
            else 3
        end,
        now() + (i * interval '1 minute')
    from generate_series(1,200) as s(i)
        `);

  console.log("Comments seeded!");

  // collaborations
  await client.query(`
    insert into collaborations(project_id, user_id)
    values ('1', '2'), ('1', '3')
    `);

  await client.query(`
    insert into collaborations(project_id, user_id)
    select
      i,
      1
    from generate_series(201,400) as s(i)
    `);

  console.log("Collaborations seeded!");

  // issue histories
  await client.query(`
  with generated as (
    select
      1 as issue_id,
      case
        when random() > 0.5 then 1
        when random() > 0.25 then 2
        else 3
      end as user_id,
      case
        when random() > 0.8 then 'add_comment'
        when random() > 0.5 then 'edit_title'
        when random() > 0.4 then 'edit_description'
        when random() > 0.3 then 'edit_status'
        else 'edit_priority'
      end as type,
      now() + (i * interval '2 minutes') as created_at
    from generate_series(1, 100) as s(i)
  )
  insert into issue_histories (issue_id, user_id, type, old_value, new_value, created_at)
  select
    issue_id,
    user_id,
    type,
    case
      when type = 'edit_title' then 'old title'
      when type = 'edit_description' then 'old desc'
      when type = 'edit_status' then 'open'
      when type = 'edit_priority' then 'low'
      else null
    end,
    case
      when type = 'edit_title' then 'new title'
      when type = 'edit_description' then 'new description'
      when type = 'edit_status' then 'closed'
      when type = 'edit_priority' then 'high'
      else null
    end,
    created_at
  from generated;
`);

  console.log("Issue histories seeded!");

  // notifications from alice and bob
  await client.query(`
  with generated as (
    select
      1 as user_id,
      case
        when random() > 0.5 then 2
        else 3
      end as actor_id,
      case
        when random() > 0.5 then 'new_comment'
        else 'add_collaboration'
      end as type,
      case
        when random() > 0.5 then 'issue'
        else 'project'
      end as entity_type,
      case
        when random() > 0.5 then false
        else true
      end as is_read,
      now() + (i * interval '2 minutes') as created_at
    from generate_series(1, 100) as s(i)
  )
  insert into notifications (user_id, actor_id, type, entity_type, entity_id, entity_name, message, is_read, created_at)
  select
    user_id,
    actor_id,
    type,
    entity_type,
    case
      when entity_type = 'issue' then floor(1 + random() * 200)::int 
      else floor(201 + random() * 100)::int
    end as entity_id,
    case
      when entity_type = 'issue' then 'buggy issue' 
      else 'brilliant project'
    end as entity_name,
    case
      when entity_type = 'issue' then 'left a comment on your issue' 
      else 'added you as a collaborator on'
    end as message,
    is_read,
    created_at
  from generated;
`);

  // notifications from john
  await client.query(`
  with generated as (
    select
      case
        when random() > 0.5 then 2
        else 3
      end as user_id,
      1 as actor_id,
      case
        when random() > 0.5 then 'new_comment'
        else 'add_collaboration'
      end as type,
      case
        when random() > 0.5 then 'issue'
        else 'project'
      end as entity_type,
      case
        when random() > 0.5 then false
        else true
      end as is_read,
      now() + (i * interval '2 minutes') as created_at
    from generate_series(1, 100) as s(i)
  )
  insert into notifications (user_id, actor_id, type, entity_type, entity_id, entity_name, message, is_read, created_at)
  select
    user_id,
    actor_id,
    type,
    entity_type,
    case
      when entity_type = 'issue' then floor(1 + random() * 200)::int 
      else floor(201 + random() * 100)::int
    end as entity_id,
    case
      when entity_type = 'issue' then 'buggy issue' 
      else 'brilliant project'
    end as entity_name,
    case
      when entity_type = 'issue' then 'left a comment on your issue' 
      else 'added you as a collaborator on'
    end as message,
    is_read,
    created_at
  from generated;
`);

  console.log("Notifications seeded!");

  await client.query("COMMIT");

  console.log("Seeding complete!");
} catch (error) {
  await client.query("ROLLBACK");
  console.error("Seeding failed: ", error);
  console.log("Don't worry, all seeding has been cancelled!");
} finally {
  client.release();
  await pool.end();
  console.log("Database connection has been released!");
}
