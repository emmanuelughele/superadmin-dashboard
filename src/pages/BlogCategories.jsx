import { Plus } from "lucide-react";

const BlogCategories = () => {
  return (
    <div className="p-8 w-full">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            Blog Categories
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Create new blog category.
          </p>
        </div>

        <button className="flex items-center gap-2 bg-primary text-white px-6 py-2 rounded-full">
          <Plus size={16} />
          Create Category
        </button>
      </div>

      {/* Empty State */}
      <div className="flex flex-col items-center justify-center mt-20 text-center">

        {/* Image */}
        <img
          src="/empty-category.png" // 👈 put your image in public folder
          alt="No category"
          className="w-[220px] mb-6"
        />

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-800">
          No Blog Category Yet
        </h3>

        {/* Description */}
        <p className="text-gray-500 text-sm mt-2 max-w-[360px]">
          There are no categories yet. Please add a blog category to organize your content.
        </p>

      </div>

    </div>
  );
};

export default BlogCategories;