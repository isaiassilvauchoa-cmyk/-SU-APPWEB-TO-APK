import { pgTable, text, timestamp, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Define the 'users' table using Firebase Auth UID as the direct primary key.
export const users = pgTable('users', {
  uid: text('uid').primaryKey(), // Firebase Auth UID
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Define the 'apk_projects' table to persistently store user APK configurations.
export const apkProjects = pgTable('apk_projects', {
  code: text('code').primaryKey(), // PIN coupling code
  userId: text('user_id')
    .references(() => users.uid, { onDelete: 'cascade' })
    .notNull(),
  appName: text('app_name').notNull(),
  url: text('url').notNull(),
  packageName: text('package_name'),
  primaryColor: text('primary_color'),
  splashColor: text('splash_color'),
  pushProvider: text('push_provider'),
  oneSignalAppId: text('onesignal_app_id'),
  splashDelay: text('splash_delay'),
  enablePullToRefresh: boolean('enable_pull_to_refresh').default(true).notNull(),
  enableJSBridge: boolean('enable_js_bridge').default(true).notNull(),
  appIcon: text('app_icon'), // Stores Base64 icon URI
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Define relationships between users and apk_projects
export const usersRelations = relations(users, ({ many }) => ({
  apkProjects: many(apkProjects),
}));

export const apkProjectsRelations = relations(apkProjects, ({ one }) => ({
  user: one(users, {
    fields: [apkProjects.userId],
    references: [users.uid],
  }),
}));
