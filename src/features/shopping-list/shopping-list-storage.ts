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

export async function setShoppingItemChecked(id: number, checked: boolean): Promise<ShoppingItem> {
  const database = await getDatabase();
  const item = await database.getFirstAsync<ShoppingItem>(
    `UPDATE shopping_items
     SET completion_position = CASE WHEN ? THEN COALESCE(
       completion_position,
       (SELECT COALESCE(MAX(completion_position), 0) + 1 FROM shopping_items)
     ) ELSE NULL END
     WHERE id = ?
     RETURNING id, name, completion_position AS completionPosition`,
    checked ? 1 : 0,
    id
  );
  if (!item) throw new Error('Shopping item not found.');
  return item;
}

export async function removeShoppingItem(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM shopping_items WHERE id = ?', id);
}
