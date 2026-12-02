import { Button, Checkbox, Host, List, ListItem, TextInput, type TextInputRef } from '@expo/ui';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ShoppingListLayout } from './shopping-list-layout';
import { addShoppingItem, loadShoppingItems, type ShoppingItem } from './shopping-list-storage';

type ListState = { status: 'loading' | 'error' } | { status: 'ready'; items: ShoppingItem[] };

const itemKey = (item: ShoppingItem) => String(item.id);
const ignoreCheckboxChange = () => {};

function renderShoppingItem({ item }: { item: ShoppingItem }) {
  return (
    <ListItem>
      <Checkbox
        label={item.name}
        value={item.completionPosition !== null}
        disabled
        onValueChange={ignoreCheckboxChange}
      />
    </ListItem>
  );
}

export default function ShoppingListScreen() {
  const theme = useTheme();
  const [list, setList] = useState<ListState>({ status: 'loading' });
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const input = useRef<TextInputRef>(null);
  const draft = useRef('');
  const saving = useRef(false);

  useEffect(() => {
    let active = true;
    loadShoppingItems().then(
      (items) => {
        if (active) setList({ status: 'ready', items });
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
    if (!name || list.status !== 'ready' || saving.current) return;

    saving.current = true;
    setIsSaving(true);
    setSaveFailed(false);
    try {
      const item = await addShoppingItem(name);
      setList((current) =>
        current.status === 'ready' ? { status: 'ready', items: [item, ...current.items] } : current
      );
      draft.current = '';
      input.current?.clear();
    } catch {
      setSaveFailed(true);
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }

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
              <Button label="Add" disabled={isSaving} onPress={() => void saveItem(draft.current)} />
            </Host>
          </View>
          {saveFailed && (
            <ThemedText accessibilityRole="alert">Couldn’t add the item. Try again.</ThemedText>
          )}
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
