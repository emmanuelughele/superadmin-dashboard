import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, Upload } from "lucide-react";

const CreatePost = () => {
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);

  return (
    <div className="p-8 w-full">

      {/* Top Bar */}
      <div className="flex items-center justify-between mb-6">

        {/* Back */}
        <Link
          to="/dashboard/posts"
          className="flex items-center gap-2 text-gray-600 text-sm"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 border rounded-full text-sm flex items-center gap-2">
            <Eye size={16} />
            Preview
          </button>

          <button className="px-4 py-2 border rounded-full text-sm">
            Save draft
          </button>

          <button className="px-5 py-2 rounded-full bg-primary text-white text-sm">
            Publish
          </button>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white border rounded-xl p-6">

        {/* Title */}
        <div className="mb-5">
          <label className="block text-sm text-gray-700 mb-2">Title</label>
          <input
            type="text"
            className="input"
          />
        </div>

        {/* Brief Excerpt */}
        <div className="mb-5">
          <label className="block text-sm text-gray-700 mb-2">
            Brief Excerpt
          </label>
          <input type="text" className="input" />
        </div>

        {/* Description */}
        <div className="mb-5">
          <label className="block text-sm text-gray-700 mb-2">
            Description
          </label>

          <textarea
            rows="6"
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input resize-none"
          />

          <p className="text-xs text-gray-400 mt-1">
            {description.length}/2000
          </p>
        </div>

        <hr className="my-6" />

        {/* Category */}
        <div className="mb-5">
          <label className="block text-sm text-gray-700 mb-2">
            Category
          </label>

          <select className="input">
            <option>Select category</option>
          </select>
        </div>

        {/* Country Tag */}
        <div className="mb-5">
          <label className="block text-sm text-gray-700 mb-2">
            Country Tag
          </label>

          <select className="input">
            <option>Select country</option>
          </select>
        </div>

        {/* Image Upload */}
        <div className="mb-6">
          <label className="block text-sm text-gray-700 mb-2">
            Image
          </label>

          <div className="border-2 border-dashed rounded-xl p-10 text-center">

            <Upload className="mx-auto text-primary mb-3" size={28} />

            <p className="text-sm text-gray-600">
              <span className="text-primary font-medium">
                Upload a file
              </span>{" "}
              or drag and drop
            </p>

            <p className="text-xs text-gray-400 mt-1">
              PNG, JPG, up to 5MB
            </p>

          </div>
        </div>

        {/* Toggle */}
        <div className="flex items-center justify-between border rounded-xl px-4 py-3">

          <span className="text-sm text-gray-700">
            Add Blog Post to Main Website
          </span>

          <button
            onClick={() => setIsFeatured(!isFeatured)}
            className={`w-12 h-6 flex items-center rounded-full p-1 transition ${
              isFeatured ? "bg-primary" : "bg-gray-300"
            }`}
          >
            <div
              className={`w-5 h-5 bg-white rounded-full shadow transform transition ${
                isFeatured ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>

        </div>

      </div>
    </div>
  );
};

export default CreatePost;