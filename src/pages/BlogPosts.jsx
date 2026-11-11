
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const BlogPosts = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [postsResponse, categoriesResponse] = await Promise.all([
        api.get("/blog/admin/posts", {
          params: {
            page: pagination.page,
            limit: pagination.limit,
            ...(statusFilter !== "all" && { status: statusFilter }),
          },
        }),
        api.get("/blog/categories"),
      ]);

      const postData = postsResponse.data?.data;
      const categoryData = categoriesResponse.data?.data;

      if (!Array.isArray(postData?.items)) {
        throw new Error("The server returned an unexpected posts response.");
      }

      setPosts(postData.items);
      setPagination((current) => ({
        ...current,
        ...(postData.pagination || {}),
      }));
      setCategories(Array.isArray(categoryData) ? categoryData : []);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          err.message ||
          "Unable to load blog posts."
      );
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (post) => {
    const nextStatus =
      post.status === "published" ? "draft" : "published";

    const confirmed = window.confirm(
      nextStatus === "published"
        ? `Publish "${post.title}"?`
        : `Move "${post.title}" back to drafts?`
    );

    if (!confirmed) return;

    setUpdatingId(post.id);
    setError("");

    try {
      await api.patch(`/blog/posts/${post.id}`, {
        status: nextStatus,
      });

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "Unable to update this post."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (post) => {
  const confirmed = window.confirm(
    `Are you sure you want to permanently delete "${post.title}"? This action cannot be undone.`
  );

  if (!confirmed) return;

  setUpdatingId(post.id);
  setError("");

  try {
    await api.delete(`/blog/posts/${post.id}`);
    await loadData();
  } catch (err) {
    setError(
      err.response?.data?.error?.message ||
        "Unable to delete this post."
    );
  } finally {
    setUpdatingId(null);
  }
};

  const filteredPosts = posts.filter((post) => {
    if (
      categoryFilter !== "all" &&
      post.categoryId !== categoryFilter
    ) {
      return false;
    }

    return true;
  });

  const totalPosts = pagination.total;
  const publishedPosts = posts.filter(
    (post) => post.status === "published"
  ).length;
  const draftPosts = posts.filter(
    (post) => post.status === "draft"
  ).length;

  return (
    <div className="w-full p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Blog Posts</h2>
          <p className="mt-1 text-sm text-gray-500">
            Create new content or manage your existing posts.
          </p>
        </div>

        <Link
          to="/dashboard/create-post"
          className="rounded-full bg-primary px-6 py-2 text-white"
        >
          Create New Post
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
          <button
            type="button"
            onClick={loadData}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="card">
          <p>Total Posts</p>
          <b className="text-2xl">{totalPosts}</b>
        </div>
        <div className="card">
          <p>Published on this page</p>
          <b className="text-2xl">{publishedPosts}</b>
        </div>
        <div className="card">
          <p>Drafts on this page</p>
          <b className="text-2xl">{draftPosts}</b>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-4">
        <select
          aria-label="Filter by status"
          className="filter-btn"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPagination((current) => ({ ...current, page: 1 }));
          }}
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>

        <select
          aria-label="Filter by category"
          className="filter-btn"
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-4">Post Title</th>
              <th className="p-4">Category</th>
              <th className="p-4">Created Date</th>
              <th className="p-4">Last Updated</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  Loading blog posts...
                </td>
              </tr>
            ) : filteredPosts.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  No blog posts found.
                </td>
              </tr>
            ) : (
              filteredPosts.map((post) => {
                const category = categories.find(
                  (item) => item.id === post.categoryId
                );

                return (
                  <tr key={post.id} className="border-t">
                    <td className="p-4 font-medium">{post.title}</td>
                    <td className="p-4">
                      {category?.name || "Uncategorized"}
                    </td>
                    <td className="p-4">{formatDate(post.createdAt)}</td>
                    <td className="p-4">{formatDate(post.updatedAt)}</td>
                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          post.status === "published"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {post.status}
                      </span>
                    </td>
                   <td className="p-4">
  <div className="flex flex-wrap items-center gap-3">
    <Link
      to={`/dashboard/create-post?edit=${post.id}`}
      className="font-medium text-blue-600 hover:underline"
    >
      Edit
    </Link>

    <button
      type="button"
      disabled={updatingId === post.id}
      onClick={() => handleStatusChange(post)}
      className="font-medium text-primary disabled:opacity-50"
    >
      {updatingId === post.id
        ? "Updating..."
        : post.status === "published"
          ? "Unpublish"
          : "Publish"}
    </button>

    <button
      type="button"
      disabled={updatingId === post.id}
      onClick={() => handleDelete(post)}
      className="font-medium text-red-600 hover:underline disabled:opacity-50"
    >
      {updatingId === post.id ? "Deleting..." : "Delete"}
    </button>
  </div>
</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <p className="text-gray-500">
          {totalPosts} total post(s)
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={loading || pagination.page <= 1}
            onClick={() =>
              setPagination((current) => ({
                ...current,
                page: current.page - 1,
              }))
            }
            className="rounded border px-3 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <span>Page {pagination.page}</span>

          <button
            type="button"
            disabled={
              loading ||
              pagination.page * pagination.limit >= pagination.total
            }
            onClick={() =>
              setPagination((current) => ({
                ...current,
                page: current.page + 1,
              }))
            }
            className="rounded border px-3 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlogPosts;
