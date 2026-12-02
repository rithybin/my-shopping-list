import { Button, Checkbox, Host, List, ListItem, TextInput, type TextInputRef } from '@expo/ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ShoppingListLayout } from './shopping-list-layout';
import { ShoppingListProgressSphere } from './shopping-list-progress-sphere';
import {
  addShoppingItem,
  loadShoppingItems,
  removeShoppingItem,
  setShoppingItemChecked,
  type ShoppingItem,
} from './shopping-list-storage';

type ListState =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; items: ShoppingItem[]; completionEvents: number };
type ItemAction = 'check' | 'uncheck' | 'remove';

const itemKey = (item: ShoppingItem) => String(item.id);

function compareShoppingItems(left: ShoppingItem, right: ShoppingItem) {
  const completionOrder = (left.completionPosition ?? 0) - (right.completionPosition ?? 0);
  return completionOrder || right.id - left.id;
}

export default function ShoppingListScreen() {
  const theme = useTheme();
  const [list, setList] = useState<ListState>({ status: 'loading' });
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [writeError, setWriteError] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(() => new Set());
  const input = useRef<TextInputRef>(null);
  const draft = useRef('');
  const saving = useRef(false);
  const pendingWrites = useRef(new Set<number>());

  useEffect(() => {
    let active = true;
    loadShoppingItems().then(
      (items) => {
        if (active) setList({ status: 'ready', items, completionEvents: 0 });
      },
      () => {
        if (active) setList({ status: 'error' });
      }
    );
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  async function saveItem(text: string) {
    const name = text.trim();
    // A concurrent insert could reuse the ID of a row we are still removing from state.
    if (!name || list.status !== 'ready' || saving.current || pendingWrites.current.size > 0) return;

    saving.current = true;
    setIsSaving(true);
    setWriteError(null);
    try {
      const item = await addShoppingItem(name);
      setList((current) =>
        current.status === 'ready' ? { ...current, items: [item, ...current.items] } : current
      );
      draft.current = '';
      input.current?.clear();
    } catch {
      setWriteError('Couldn’t add the item. Try again.');
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }

  const changeItem = useCallback(async (id: number, action: ItemAction) => {
    if (saving.current || pendingWrites.current.has(id)) return;

    pendingWrites.current.add(id);
    setPendingIds(new Set(pendingWrites.current));
    setWriteError(null);
    try {
      let updated: ShoppingItem | null = null;
      if (action === 'remove') {
        await removeShoppingItem(id);
      } else {
        updated = await setShoppingItemChecked(id, action === 'check');
      }
      setList((current) => {
        if (current.status !== 'ready') return current;
        const items = updated
          ? current.items.map((item) => (item.id === id ? updated : item)).sort(compareShoppingItems)
          : current.items.filter((item) => item.id !== id);
        const finished =
          action === 'check' &&
          items.every((item) => item.completionPosition !== null) &&
          current.items.some((item) => item.id === id && item.completionPosition === null);
        return { ...current, items, completionEvents: current.completionEvents + Number(finished) };
      });
    } catch {
      setWriteError(
        action === 'remove' ? 'Couldn’t remove the item. Try again.' : 'Couldn’t update the item. Try again.'
      );
    } finally {
      pendingWrites.current.delete(id);
      setPendingIds(new Set(pendingWrites.current));
    }
  }, []);

  const renderShoppingItem = useCallback(
    ({ item }: { item: ShoppingItem }) => {
      const disabled = isSaving || pendingIds.has(item.id);
      return (
        <ListItem
          trailing={
            <Button
              label="Remove"
              variant="text"
              disabled={disabled}
              onPress={() => void changeItem(item.id, 'remove')}
            />
          }>
          <Checkbox
            label={item.name}
            value={item.completionPosition !== null}
            disabled={disabled}
            onValueChange={(checked) => void changeItem(item.id, checked ? 'check' : 'uncheck')}
          />
        </ListItem>
      );
    },
    [changeItem, isSaving, pendingIds]
  );

  return (
    <ShoppingListLayout>
      {list.status === 'loading' && <ThemedText>Loading your list…</ThemedText>}
      {list.status === 'error' && (
        <>
          <ThemedText accessibilityRole="alert">Couldn’t load your list.</ThemedText>
          <Host matchContents>
            <Button
              label="Try again"
              onPress={() => {
                setList({ status: 'loading' });
                setLoadAttempt((attempt) => attempt + 1);
              }}
            />
          </Host>
        </>
      )}
      {list.status === 'ready' && (
        <>
          <ShoppingListProgressSphere
            checked={list.items.filter((item) => item.completionPosition !== null).length}
            total={list.items.length}
            completionEvents={list.completionEvents}
          />
          <View style={styles.form}>
            <Host matchContents={{ vertical: true }} style={styles.grow}>
              <TextInput
                ref={input}
                accessibilityLabel="Item name"
                placeholder="Item name"
                placeholderTextColor={theme.textSecondary}
                textStyle={{ color: theme.text, fontSize: 16 }}
                style={{ ...fieldStyle, backgroundColor: theme.backgroundElement }}
                editable={!isSaving}
                returnKeyType="done"
                onChangeText={(text) => {
                  draft.current = text;
                }}
                onSubmitEditing={(text) => void saveItem(text)}
              />
            </Host>
            <Host matchContents>
              <Button
                label="Add"
                disabled={isSaving || pendingIds.size > 0}
                onPress={() => void saveItem(draft.current)}
              />
            </Host>
          </View>
          {writeError && <ThemedText accessibilityRole="alert">{writeError}</ThemedText>}
          {list.items.length === 0 ? (
            <ThemedView type="backgroundElement" style={styles.emptyState}>
              <ThemedText themeColor="textSecondary">Your list is empty.</ThemedText>
            </ThemedView>
          ) : (
            <Host style={styles.grow}>
              <List>
                <List.ForEach data={list.items} keyExtractor={itemKey}>
                  {renderShoppingItem}
                </List.ForEach>
              </List>
            </Host>
          )}
        </>
      )}
    </ShoppingListLayout>
  );
}

const fieldStyle = {
  padding: Spacing.two + Spacing.one,
  borderRadius: Spacing.two,
};

const styles = StyleSheet.create({
  form: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  grow: { flex: 1 },
  emptyState: {
    padding: Spacing.four,
    borderRadius: Spacing.three,
  },
});
