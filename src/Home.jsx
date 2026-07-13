import { useEffect, useRef, useState } from "react";
import { fetchProducts, fetchCategories } from "./api.js";
import ProductCard from "./ProductCard.jsx";

const PAGE_SIZE = 12;

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [queryText, setQueryText] = useState("");
  const [search, setSearch] = useState("");
  const [skip, setSkip] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError("");
    fetchProducts({ limit: PAGE_SIZE, skip, search, category: activeCategory })
      .then((data) => {
        if (currentRequest !== requestId.current) return;
        setProducts(data.products);
        setTotal(data.total);
      })
      .catch(() => {
        if (currentRequest !== requestId.current) return;
        setError("Something went wrong while loading products.");
      })
      .finally(() => {
        if (currentRequest === requestId.current) setLoading(false);
      });
  }, [skip, search, activeCategory]);

  function handleSearch(e) {
    e.preventDefault();
    const value = queryText.trim();
    setSkip(0);
    setSearch(value);
    setActiveCategory("");
  }

  function handleQueryChange(e) {
    const value = e.target.value;
    setQueryText(value);
    if (value.trim() === "" && search !== "") {
      setSkip(0);
      setSearch("");
    }
  }

  function selectCategory(cat) {
    setActiveCategory(cat === activeCategory ? "" : cat);
    setSearch("");
    setQueryText("");
    setSkip(0);
  }

  function formatCategoryLabel(value) {
    return value
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <span className="hero-eyebrow">Est. for people who notice good things</span>
          <h1 className="hero-title">Goods worth keeping.</h1>
          <p className="hero-sub">
            A curated shelf of electronics, home, and everyday essentials — picked for
            craft, not just category.
          </p>
          <form className="hero-search" onSubmit={handleSearch}>
            <input
              name="q"
              type="text"
              value={queryText}
              onChange={handleQueryChange}
              placeholder="Search the shelf — try 'watch' or 'perfume'"
            />
            <button className="btn btn-brass" type="submit">
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="container">
        <div className="category-row">
          {categories.slice(0, 14).map((cat) => {
            const value = typeof cat === "string" ? cat : cat.slug;
            const label = typeof cat === "string" ? formatCategoryLabel(cat) : cat.name;
            return (
              <button
                key={value}
                className={`category-tag ${activeCategory === value ? "active" : ""}`}
                onClick={() => selectCategory(value)}
              >
                {label}
              </button>
            );
          })}
        </div>

        {error && <p className="state-message error">{error}</p>}
        {loading && <p className="state-message">Loading the shelf…</p>}

        {!loading && !error && products.length === 0 && (
          <p className="state-message">
            {search ? `No products matched "${search}".` : "No products found in this category."}
          </p>
        )}

        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        {!loading && total > PAGE_SIZE && (
          <div className="pagination">
            <button
              className="btn btn-outline"
              disabled={skip === 0}
              onClick={() => setSkip(Math.max(0, skip - PAGE_SIZE))}
            >
              Previous
            </button>
            <span>
              {skip + 1}–{Math.min(skip + PAGE_SIZE, total)} of {total}
            </span>
            <button
              className="btn btn-outline"
              disabled={skip + PAGE_SIZE >= total}
              onClick={() => setSkip(skip + PAGE_SIZE)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}