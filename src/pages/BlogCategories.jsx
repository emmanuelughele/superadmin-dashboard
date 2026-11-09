
import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import api from "../services/api";

const COLORS = ["blue", "green", "gray", "purple", "amber"];

const emptyForm = {
  name: "",
  slug: "",
  colorTag: "blue",
  description: "",
  displayOrder: 0,
};

const BlogCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/blog/categories");
      const data = response.data?.data;

      if (!Array.isArray(data)) {
        throw new Error("Unexpected categories response from the server.");
      }

      setCategories(data);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.message ||
          "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
    setError("");
  };

  const openEditForm = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      slug: category.slug || "",
      colorTag: category.colorTag || "blue",
      description: category.description || "",
      displayOrder: category.displayOrder ?? 0,
    });
    setFormOpen(true);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: name === "displayOrder" ? value : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      colorTag: form.colorTag,
      description: form.description.trim(),
      displayOrder: Number(form.displayOrder),
    };

    try {
      if (editingId) {
        await api.patch(`/blog/categories/${editingId}`, payload);
      } else {
        await api.post("/blog/categories", payload);
      }

      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadCategories();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "Unable to save this category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Delete the category "${category.name}"?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/blog/categories/${category.id}`);
      await loadCategories();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "Unable to delete this category. It may still have blog posts."
      );
    }
  };

  return (
    <div className="w-full p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            Blog Categories
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Organize your blog posts into categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="flex items-center gap-2 rounded-full bg-primary px-6 py-2 text-white"
        >
          <Plus size={16} />
          Create Category
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-xl border bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              {editingId ? "Edit Category" : "Create Category"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="category-name" className="mb-2 block text-sm font-medium">
                Category Name *
              </label>
              <input
                id="category-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                maxLength={100}
                className="input w-full"
                placeholder="e.g. Visa Tips"
              />
            </div>

            <div>
              <label htmlFor="category-slug" className="mb-2 block text-sm font-medium">
                Slug (optional)
              </label>
              <input
                id="category-slug"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                className="input w-full"
                placeholder="e.g. visa-tips"
              />
            </div>

            <div>
              <label htmlFor="category-color" className="mb-2 block text-sm font-medium">
                Color Tag *
              </label>
              <select
                id="category-color"
                name="colorTag"
                value={form.colorTag}
                onChange={handleChange}
                className="input w-full"
                required
              >
                {COLORS.map((color) => (
                  <option key={color} value={color}>
                    {color.charAt(0).toUpperCase() + color.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="category-order" className="mb-2 block text-sm font-medium">
                Display Order
              </label>
              <input
                id="category-order"
                name="displayOrder"
                type="number"
                min="0"
                step="1"
                value={form.displayOrder}
                onChange={handleChange}
                className="input w-full"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="category-description" className="mb-2 block text-sm font-medium">
                Description *
              </label>
              <textarea
                id="category-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={3}
                className="input w-full resize-y"
                placeholder="Describe what this category covers."
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border px-5 py-2"
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-primary px-6 py-2 text-white disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Create Category"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="mt-10 text-center text-gray-500">
          Loading categories...
        </p>
      ) : categories.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center text-center">
          <img
            src="/empty-category.png"
            alt=""
            className="mb-6 w-[220px]"
          />
          <h3 className="text-lg font-semibold text-gray-800">
            No Blog Categories Yet
          </h3>
          <p className="mt-2 max-w-[360px] text-sm text-gray-500">
            Create your first category to organize your blog content.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="mt-5 rounded-full bg-primary px-5 py-2 text-white"
          >
            Create First Category
          </button>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-4">Category</th>
                <th className="p-4">Slug</th>
                <th className="p-4">Color</th>
                <th className="p-4">Display Order</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id} className="border-t">
                  <td className="p-4">
                    <p className="font-medium text-gray-900">
                      {category.name}
                    </p>
                    <p className="mt-1 max-w-sm text-xs text-gray-500">
                      {category.description}
                    </p>
                  </td>
                  <td className="p-4">{category.slug}</td>
                  <td className="p-4">
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs capitalize text-gray-700">
                      {category.colorTag}
                    </span>
                  </td>
                  <td className="p-4">{category.displayOrder}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openEditForm(category)}
                        className="text-primary"
                        aria-label={`Edit ${category.name}`}
                        title="Edit category"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(category)}
                        className="text-red-600"
                        aria-label={`Delete ${category.name}`}
                        title="Delete category"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BlogCategories;
