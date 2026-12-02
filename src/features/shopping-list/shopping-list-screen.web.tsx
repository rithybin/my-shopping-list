import { ThemedText } from '@/components/themed-text';

import { ShoppingListLayout } from './shopping-list-layout';

export default function ShoppingListScreen() {
  return (
    <ShoppingListLayout>
      <ThemedText>The shopping list is available on iOS and Android.</ThemedText>
    </ShoppingListLayout>
  );
}
