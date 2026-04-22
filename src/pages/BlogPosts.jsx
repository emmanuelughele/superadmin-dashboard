import { Link } from "react-router-dom"; // ✅ THIS WAS MISSING

const posts = Array(6).fill({
  title: "New Post-Graduation Work Permit Rules for 2026",
  category: "VISA tips",
  author: "Pelumni Adeoye",
  date: "March 5, 2026",
  image: "/canada.png",
});

const BlogPosts = () => {
  return (
    <div className="p-8 w-full">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Blog Posts</h2>
          <p className="text-gray-500 text-sm">
            Create new content or refine your existing drafts.
          </p>
        </div>

        <Link
          to="/dashboard/create-post"
          className="bg-primary text-white px-6 py-2 rounded-full"
        >
          Create New Post
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6 mt-6">
        <div className="card">Total Posts<br /><b>30</b></div>
        <div className="card">Published<br /><b>28</b></div>
        <div className="card">Drafts<br /><b>2</b></div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mt-6">
        <button className="filter-btn">Sort by date</button>
        <button className="filter-btn">Select date range</button>
        <button className="filter-btn">Select category</button>
      </div>

      {/* Table */}
      <div className="mt-6 bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-500">
            <tr>
              <th className="p-4 text-left">Post Title</th>
              <th>Category</th>
              <th>Author</th>
              <th>Created Date</th>
              <th>Last Updated</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {posts.map((post, i) => (
              <tr key={i} className="border-t">
                <td className="p-4 flex items-center gap-3">
                  <img
                    src={post.image}
                    alt="post"
                    className="h-10 w-14 rounded object-cover"
                  />
                  {post.title}
                </td>
                <td>{post.category}</td>
                <td>{post.author}</td>
                <td>{post.date}</td>
                <td>{post.date}</td>
                <td>
                  <div
                    className={`w-10 h-5 rounded-full ${
                      i % 2 === 0 ? "bg-primary" : "bg-gray-300"
                    } relative`}
                  >
                    <div
                      className={`h-4 w-4 bg-white rounded-full absolute top-0.5 transition ${
                        i % 2 === 0 ? "right-1" : "left-1"
                      }`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default BlogPosts;