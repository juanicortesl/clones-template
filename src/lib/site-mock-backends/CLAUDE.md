# Site Mock Backend Requirements

## Data Schema

- ALWAYS use Zod for any type that is directly seeded from datasets and/or `initial-data/` files.

---

## Zustand Requirements

### Selectors

When using Zustand selectors, select each individual value with a separate use\*Store call. Selector hooks must follow usual hook rules; they must be called at the top-level of components. Selectors cannot return newly created objects; that causes Zustand to get into a re-rendering loop. Selectors must be simple; if you need to compute a complex value, use a selector hook and compute the value in the hook.

Wrong way to use Zustand selectors:

```typescript

// In selectors.ts - WRONG
export const useUserInfo = () => useAmazonStore(state => ({
  // Wrong: Returns a newly created object
  name: state.user.name,
  email: state.user.email
}));

export const useCartInfo = () => useAmazonStore(state => {
  // Wrong: Complex computation in selector that creates a new object
  return {
    itemCount: state.cart.items.length,
    totalPrice: state.cart.items.reduce((sum, item) => sum + item.price, 0)
  };
});

// In a component - WRONG
function UserProfile() {
  // Wrong: Using a selector that returns a new object
  const userInfo = useUserInfo();
  const cartInfo = useCartInfo();

  // Wrong: Using selector inside render function or event handler
  const handleClick = () => {
    const userName = useAmazonStore(state => state.user.name);
    console.log(userName);
  };

  return (
    <div>
      <h1>Welcome, {userInfo.name}</h1>
      <p>Email: {userInfo.email}</p>
      <p>Items in cart: {cartInfo.itemCount}</p>
      <button onClick={handleClick}>Log Name</button>
    </div>
  );
}

```

Right way to use Zustand selectors:

```typescript
// In selectors.ts
export const useUserName = () => useAmazonStore(state => state.user.name);
export const useUserEmail = () => useAmazonStore(state => state.user.email);
export const useCartItemCount = () => {
  const cartItems = useAmazonStore(state => state.cart.items);
  // Compute derived value in the hook, not in the selector
  return cartItems.length;
};

// In a component
function UserProfile() {
  // Correct: Each value selected with a separate call
  const userName = useUserName();
  const userEmail = useUserEmail();
  const cartItemCount = useCartItemCount();

  return (
    <div>
      <h1>Welcome, {userName}</h1>
      <p>Email: {userEmail}</p>
      <p>Items in cart: {cartItemCount}</p>
    </div>
  );
}
```
