import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

export type ShoppingItem = {
  id: number;
  name: string;
  completionPosition: number | null;
};

let databasePromise: Promise<SQLiteDatabase> | undefined;

async function openShoppingDatabase() {
  const database = await openDatabaseAsync('shopping-list.db');
  try {
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS shopping_items (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        completion_position INTEGER
      );
    `);
    return database;
  } catch (error) {
    await database.closeAsync().catch(() => undefined);
    throw error;
  }
}

function getDatabase() {
  databasePromise ??= openShoppingDatabase().catch((error: unknown) => {
    databasePromise = undefined;
    throw error;
  });
  return databasePromise;
}

export async function loadShoppingItems() {
  const database = await getDatabase();
  return database.getAllAsync<ShoppingItem>(`
    SELECT id, name, completion_position AS completionPosition
    FROM shopping_items
    ORDER BY completion_position IS NOT NULL, completion_position, id DESC
  `);
}

export async function addShoppingItem(name: string): Promise<ShoppingItem> {
  const database = await getDatabase();
  const result = await database.runAsync('INSERT INTO shopping_items (name) VALUES (?)', name);
  return { id: result.lastInsertRowId, name, completionPosition: null };
}
