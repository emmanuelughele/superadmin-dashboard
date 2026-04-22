const WebsiteSettings = () => {
  return (
    <div className="p-8 w-full">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">
          Homepage Banner & Blog Featured Content
        </h2>

        <button className="bg-primary text-white px-6 py-2 rounded-full">
          Add Content
        </button>
      </div>

      {/* ===== HOMEPAGE BANNER ===== */}
      <div className="mt-10">

        <h3 className="font-semibold text-lg">Homepage Banner</h3>
        <p className="text-sm text-gray-500">
          Manage the banner displayed on the website homepage
        </p>

        {/* Empty State */}
        <div className="flex flex-col items-center justify-center mt-10 text-center">

          <img
            src="/empty-banner.png"
            alt="empty banner"
            className="w-32 mb-4 opacity-80"
          />

          <h4 className="font-semibold">
            No Homepage Banner Content Yet
          </h4>

          <p className="text-gray-500 text-sm max-w-sm">
            No homepage banner content found. Start by adding one
          </p>

        </div>
      </div>

      {/* ===== BLOG FEATURED ===== */}
      <div className="mt-16">

        <h3 className="font-semibold text-lg">
          Blog Featured content
        </h3>

        <p className="text-sm text-gray-500">
          Select blog posts to feature on the homepage
        </p>

        {/* Empty State */}
        <div className="flex flex-col items-center justify-center mt-10 text-center">

          <img
            src="/empty-blog.png"
            alt="empty blog"
            className="w-32 mb-4 opacity-80"
          />

          <h4 className="font-semibold">
            No Blog Post Yet
          </h4>

          <p className="text-gray-500 text-sm max-w-sm">
            No blog content found. Start by adding a new post
          </p>

        </div>
      </div>

    </div>
  );
};

export default WebsiteSettings;