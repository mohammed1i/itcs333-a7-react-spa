
import { useState, useEffect } from "react";

// Display items
function ItemList({ items, onSelect }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button onClick={() => onSelect(item)}>
            {item.name}
          </button>
        </li>
      ))}
    </ul>
  );
}

// Display item details
function ItemDetails({ item, onBack }) {
  return (
    <div>
      <h2>{item.name}</h2>
      <p>Price: ${item.price}</p>
      <button onClick={onBack}>Back</button>
    </div>
  );
}

// Add a new item
function AddForm({ onAdd }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (name.trim() === "") {
      setError("Name is required");
      return;
    }

    setError("");

    try {
      await onAdd(name.trim());
      setName("");
    } catch {
      setError("Error adding item");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Item</h2>

      <label htmlFor="name">Name</label>

      <input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <button type="submit">Add</button>

      {error && <p role="alert">{error}</p>}
    </form>
  );
}

// Main component
export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  async function loadItems() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/items");

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const data = await response.json();
      setItems(data);
    } catch {
      setError("Error loading items");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function addItem(name) {
    const response = await fetch("/api/items", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      throw new Error("Error adding item");
    }

    const newItem = await response.json();

    await loadItems();

    setItems((oldItems) => {
      if (oldItems.some((item) => item.id === newItem.id)) {
        return oldItems;
      }

      return [...oldItems, newItem];
    });
  }

  return (
    <div>
      <h1>Items</h1>

      {loading && <p>Loading...</p>}

      {error && <p role="alert">{error}</p>}

      {selected ? (
        <ItemDetails
          item={selected}
          onBack={() => setSelected(null)}
        />
      ) : (
        <ItemList
          items={items}
          onSelect={setSelected}
        />
      )}

      <AddForm onAdd={addItem} />
    </div>
  );
}
