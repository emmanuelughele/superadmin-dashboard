
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, Upload, X } from "lucide-react";
import api from "../services/api";

const initialForm = {
  title: "",
  excerpt: "",
  body: "",
  categoryId: "",
  coverImageUrl: "",
};

const CreatePost = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [isFeatured, setIsFeatured] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoadingCategories(true);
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
          "Unable to load blog categories."
      );
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSave = async (publish = false) => {
    setError("");
    setNotice("");

    if (
      !form.title.trim() ||
      !form.excerpt.trim() ||
      !form.body.trim() ||
      !form.categoryId
    ) {
      setError("Please complete the title, excerpt, description, and category.");
      return;
    }

    if (isFeatured && !publish) {
      setError("Publish the post before featuring it on the website.");
      return;
    }

    if (isFeatured && publish) {
      const featuredResponse = await api
        .get("/blog/featured")
        .catch(() => null);

      const featuredPosts = featuredResponse?.data?.data;

      if (Array.isArray(featuredPosts) && featuredPosts.length >= 3) {
        setError(
          "The website already has three featured posts. Unfeature another post before featuring this one."
        );
        return;
      }
    }

    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        body: form.body.trim(),
        categoryId: form.categoryId,
        ...(form.coverImageUrl.trim()
          ? { coverImageUrl: form.coverImageUrl.trim() }
          : {}),
      };

      // The backend creates every new post as a draft.
      const createResponse = await api.post("/blog/posts", payload);
      const post = createResponse.data?.data;

      if (!post?.id) {
        throw new Error("The post was created, but the server did not return its ID.");
      }

      // Publish only after draft creation succeeds.
      if (publish) {
        await api.patch(`/blog/posts/${post.id}`, {
          status: "published",
          ...(isFeatured ? { featured: true } : {}),
        });
      }

      setNotice(
        publish
          ? "Your post has been published successfully."
          : "Your draft has been saved successfully."
      );

      navigate("/dashboard/posts", {
        state: {
          notice: publish
            ? "Your post has been published successfully."
            : "Your draft has been saved successfully.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.message ||
          "Unable to save your post."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/dashboard/posts"
          className="flex items-center gap-2 text-sm text-gray-600"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setPreview((current) => !current)}
            className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm"
          >
            <Eye size={16} />
            {preview ? "Edit Post" : "Preview"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="rounded-full border px-4 py-2 text-sm disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Draft"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="rounded-full bg-primary px-5 py-2 text-sm text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Publish"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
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

      {notice && (
        <p className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {notice}
        </p>
      )}

      {preview ? (
        <article className="rounded-xl border bg-white p-8">
          <p className="mb-3 text-sm text-gray-500">
            {categories.find((item) => item.id === form.categoryId)?.name ||
              "No category selected"}
          </p>
          <h1 className="text-3xl font-bold">
            {form.title || "Your post title"}
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            {form.excerpt || "Your brief excerpt will appear here."}
          </p>

          {form.coverImageUrl && (
            <img
              src={form.coverImageUrl}
              alt=""
              className="mt-6 max-h-96 w-full rounded-lg object-cover"
            />
          )}

          <div className="mt-6 whitespace-pre-wrap leading-7 text-gray-800">
            {form.body || "Your post description will appear here."}
          </div>
        </article>
      ) : (
        <div className="rounded-xl border bg-white p-6">
          <div className="mb-5">
            <label
              htmlFor="post-title"
              className="mb-2 block text-sm text-gray-700"
            >
              Title *
            </label>
            <input
              id="post-title"
              name="title"
              type="text"
              required
              maxLength={200}
              value={form.title}
              onChange={handleChange}
              className="input w-full"
              placeholder="Enter your post title"
            />
          </div>

          <div className="mb-5">
            <label
              htmlFor="post-excerpt"
              className="mb-2 block text-sm text-gray-700"
            >
              Brief Excerpt *
            </label>
            <input
              id="post-excerpt"
              name="excerpt"
              type="text"
              required
              value={form.excerpt}
              onChange={handleChange}
              className="input w-full"
              placeholder="A short summary of your post"
            />
          </div>

          <div className="mb-5">
            <label
              htmlFor="post-body"
              className="mb-2 block text-sm text-gray-700"
            >
              Description *
            </label>
            <textarea
              id="post-body"
              name="body"
              rows={10}
              required
              value={form.body}
              onChange={handleChange}
              className="input w-full resize-y"
              placeholder="Write your blog post here..."
            />
            <p className="mt-1 text-xs text-gray-400">
              {form.body.length} characters
            </p>
          </div>

          <hr className="my-6" />

          <div className="mb-5">
            <label
              htmlFor="post-category"
              className="mb-2 block text-sm text-gray-700"
            >
              Category *
            </label>
            <select
              id="post-category"
              name="categoryId"
              required
              value={form.categoryId}
              onChange={handleChange}
              disabled={loadingCategories}
              className="input w-full"
            >
              <option value="">
                {loadingCategories
                  ? "Loading categories..."
                  : "Select category"}
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {!loadingCategories && categories.length === 0 && (
              <p className="mt-2 text-sm text-amber-700">
                Create a blog category before creating a post.
              </p>
            )}
          </div>

          <div className="mb-6">
            <label
              htmlFor="cover-image-url"
              className="mb-2 block text-sm text-gray-700"
            >
              Cover Image URL
            </label>
            <input
              id="cover-image-url"
              name="coverImageUrl"
              type="url"
              value={form.coverImageUrl}
              onChange={handleChange}
              className="input w-full"
              placeholder="https://example.com/image.jpg"
            />
            <div className="mt-3 rounded-xl border-2 border-dashed p-6 text-center">
              <Upload
                className="mx-auto mb-3 text-primary"
                size={28}
              />
              <p className="text-sm text-gray-600">
                Image file uploads will be enabled after storage is configured.
              </p>
              <p className="mt-1 text-xs text-gray-400">
                For now, provide a publicly accessible image URL above.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border px-4 py-3">
            <div>
              <p className="text-sm text-gray-700">
                Feature this post on the website
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Only published posts can be featured. A maximum of three
                featured posts is allowed.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isFeatured}
              onClick={() => setIsFeatured((current) => !current)}
              className={`flex h-6 w-12 items-center rounded-full p-1 transition ${
                isFeatured ? "bg-primary" : "bg-gray-300"
              }`}
            >
              <span
                className={`h-4 w-4 rounded-full bg-white shadow transition ${
                  isFeatured ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatePost;
