
import { useCallback, useEffect, useState } from "react";
import api, {
  getAdminDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
  presignDestinationMedia,
  getAdminCountries,
  getCurrencies,
  createCountry,
  updateCountry,
  updateCountryStatus,
} from "../services/api";

const defaultBanner = {
  title: "Discover Your Next Adventure",
  description:
    "Transform your travel dreams into reality with our tailored journeys that showcase the best of every destination.",
  imageUrl: "/book-now.png",
  buttonText: "Book Consultation",
  buttonUrl: "/book-now",
  floatingCardTitle: "Know More",
  floatingCardHeading: "Awesome Places",
  floatingCardDescription: "Discover The World One Adventure At A Time",
  floatingCardVisible: true,
};

const emptyDestination = {
  countryCode: "",
  description: "",
  media: [],
  active: true,
  sortOrder: 0,
};

const emptyCountry = {
  code: "",
  name: "",
  role: "processing",
  currencyCode: "",
  active: true,
};

const getData = (response) =>
  response?.data?.data?.data ?? response?.data?.data ?? response?.data;

const extractPosts = (response) => {
  const result = getData(response);

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.data)) return result.data;

  return [];
};

const WebsiteSettings = () => {
  const [activeTab, setActiveTab] = useState("homepage");

  // Homepage and blogs
  const [posts, setPosts] = useState([]);
  const [banner, setBanner] = useState(defaultBanner);
  const [loading, setLoading] = useState(true);
  const [bannerLoading, setBannerLoading] = useState(true);
  const [savingBanner, setSavingBanner] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [notice, setNotice] = useState("");
  const [bannerNotice, setBannerNotice] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");

  // Destinations
  const [destinations, setDestinations] = useState([]);
  const [countries, setCountries] = useState([]);
  const [destinationLoading, setDestinationLoading] = useState(false);
  const [savingDestination, setSavingDestination] = useState(false);
  const [destinationError, setDestinationError] = useState("");
  const [destinationNotice, setDestinationNotice] = useState("");
  const [destinationForm, setDestinationForm] = useState(emptyDestination);
  const [editingDestination, setEditingDestination] = useState(null);
  const [destinationFiles, setDestinationFiles] = useState([]);
  const [destinationUploadProgress, setDestinationUploadProgress] =
    useState("");

  // Countries
  const [adminCountries, setAdminCountries] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [countryLoading, setCountryLoading] = useState(false);
  const [savingCountry, setSavingCountry] = useState(false);
  const [countryError, setCountryError] = useState("");
  const [countryNotice, setCountryNotice] = useState("");
  const [countryForm, setCountryForm] = useState(emptyCountry);
  const [editingCountry, setEditingCountry] = useState(null);
  const [savingCountryCode, setSavingCountryCode] = useState(null);

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-gray-700";

  const labelClass = "block text-sm font-medium text-gray-700";

  const tabs = [
    { id: "homepage", label: "Homepage" },
    { id: "destinations", label: "Destinations" },
    { id: "countries", label: "Countries" },
    { id: "blogs", label: "Featured Blogs" },
  ];

  // --------------------------------------------------
  // HOMEPAGE BANNER
  // --------------------------------------------------

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/blog/admin/posts", {
        params: { page: 1, limit: 100 },
      });

      setPosts(extractPosts(response));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load blog posts. Check your login and blog permissions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadBanner = useCallback(async () => {
    setBannerLoading(true);
    setBannerError("");

    try {
      const response = await api.get("/homepage-banner/admin");
      const saved = getData(response);

      if (saved) {
        setBanner({
          ...defaultBanner,
          ...saved,
          floatingCardVisible: saved.floatingCardVisible ?? true,
        });
      }
    } catch (err) {
      setBannerError(
        err.response?.data?.message ||
          "Could not load the homepage banner."
      );
    } finally {
      setBannerLoading(false);
    }
  }, []);

  const updateBannerField = (event) => {
    const { name, value, checked, type } = event.target;

    setBanner((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const uploadBannerImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
    const maxBytes = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setBannerError("Choose a PNG, JPEG, or WebP image.");
      return;
    }

    if (file.size > maxBytes) {
      setBannerError("The image must be 5 MB or smaller.");
      return;
    }

    setUploadingImage(true);
    setBannerError("");
    setBannerNotice("");
    setUploadProgress("Preparing image upload...");

    try {
      const response = await api.post("/public/uploads/presign", {
        purpose: "banner",
        contentType: file.type,
      });

      const upload = getData(response);

      if (!upload?.uploadUrl || !upload?.publicUrl || !upload?.key) {
        throw new Error("The server did not return a valid upload URL.");
      }

      if (upload.maxBytes && file.size > upload.maxBytes) {
        throw new Error("The image exceeds the upload size limit.");
      }

      setUploadProgress("Uploading image...");

      const uploadResponse = await fetch(upload.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Image upload failed (${uploadResponse.status}).`);
      }

      setUploadProgress("Confirming upload...");

      await api.post("/public/uploads/confirm", { key: upload.key });

      setBanner((current) => ({
        ...current,
        imageUrl: upload.publicUrl,
      }));

      setBannerNotice("Image uploaded. Click Save to publish the banner.");
      setUploadProgress("");
    } catch (err) {
      setBannerError(
        err.response?.data?.message ||
          err.message ||
          "Image upload failed. Please try again."
      );
      setUploadProgress("");
    } finally {
      setUploadingImage(false);
    }
  };

  const saveBanner = async (event) => {
    event.preventDefault();
    setSavingBanner(true);
    setBannerError("");
    setBannerNotice("");

    try {
      const payload = {
        title: banner.title.trim(),
        description: banner.description.trim(),
        imageUrl: banner.imageUrl.trim(),
        buttonText: banner.buttonText.trim(),
        buttonUrl: banner.buttonUrl.trim(),
        floatingCardTitle: banner.floatingCardTitle.trim(),
        floatingCardHeading: banner.floatingCardHeading.trim(),
        floatingCardDescription: banner.floatingCardDescription.trim(),
        floatingCardVisible: banner.floatingCardVisible,
      };

      const response = await api.put("/homepage-banner/admin", payload);
      const saved = getData(response);

      if (saved) {
        setBanner({ ...defaultBanner, ...saved });
      }

      setBannerNotice("Homepage banner saved successfully.");
    } catch (err) {
      setBannerError(
        err.response?.data?.message ||
          "Could not save the homepage banner."
      );
    } finally {
      setSavingBanner(false);
    }
  };

  // --------------------------------------------------
  // FEATURED BLOGS
  // --------------------------------------------------

  const toggleFeatured = async (post) => {
    if (!post.featured && posts.filter((item) => item.featured).length >= 3) {
      setError("You can feature a maximum of 3 blog posts.");
      return;
    }

    setSavingId(post.id);
    setError("");
    setNotice("");

    try {
      await api.patch(`/blog/posts/${post.id}`, {
        featured: !post.featured,
      });

      setNotice(
        post.featured
          ? "Post removed from featured content."
          : "Post added to featured content."
      );

      await loadPosts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update featured content."
      );
    } finally {
      setSavingId(null);
    }
  };

  const featuredPosts = posts.filter((post) => post.featured);

  // --------------------------------------------------
  // COUNTRIES AND DESTINATIONS
  // --------------------------------------------------

  const loadCountries = useCallback(async () => {
    const response = await getAdminCountries();
    const result = getData(response);
    setAdminCountries(Array.isArray(result) ? result : []);
  }, []);

  const loadDestinations = useCallback(async () => {
    setDestinationLoading(true);
    setDestinationError("");

    try {
      const [destinationResponse, countryResponse] = await Promise.all([
        getAdminDestinations(),
        getAdminCountries(),
      ]);

      const destinationData = getData(destinationResponse);
      const countryData = getData(countryResponse);

      setDestinations(
        Array.isArray(destinationData) ? destinationData : []
      );

      const countryList = Array.isArray(countryData) ? countryData : [];

      setCountries(countryList.filter((country) => country.active));
      setAdminCountries(countryList);
    } catch (err) {
      setDestinationError(
        err.response?.data?.message ||
          "Could not load destinations and countries."
      );
    } finally {
      setDestinationLoading(false);
    }
  }, []);

  const loadCountrySettings = useCallback(async () => {
    setCountryLoading(true);
    setCountryError("");

    try {
      const [countryResponse, currencyResponse] = await Promise.all([
        getAdminCountries(),
        getCurrencies(),
      ]);

      const countryData = getData(countryResponse);
      const currencyData = getData(currencyResponse);

      setAdminCountries(Array.isArray(countryData) ? countryData : []);
      setCurrencies(Array.isArray(currencyData) ? currencyData : []);
    } catch (err) {
      setCountryError(
        err.response?.data?.message ||
          "Could not load country settings."
      );
    } finally {
      setCountryLoading(false);
    }
  }, []);

  // --------------------------------------------------
  // DESTINATION MANAGEMENT
  // --------------------------------------------------

  const updateDestinationField = (event) => {
    const { name, value, checked, type } = event.target;

    setDestinationForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const editDestination = (destination) => {
    setEditingDestination(destination.id);

    setDestinationForm({
      countryCode: destination.countryCode,
      description: destination.description || "",
      media: Array.isArray(destination.media) ? destination.media : [],
      active: destination.active,
      sortOrder: destination.sortOrder ?? 0,
    });

    setDestinationFiles([]);
    setDestinationError("");
    setDestinationNotice("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetDestinationForm = () => {
    setEditingDestination(null);
    setDestinationForm(emptyDestination);
    setDestinationFiles([]);
    setDestinationUploadProgress("");
  };

  const removeDestinationImage = (index) => {
    setDestinationForm((current) => ({
      ...current,
      media: current.media.filter((_, i) => i !== index),
    }));
  };

  const uploadDestinationImages = async () => {
    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
    const uploadedUrls = [];
    const uploadedKeys = [];

    for (let i = 0; i < destinationFiles.length; i++) {
      const file = destinationFiles[i];

      if (!allowedTypes.includes(file.type)) {
        throw new Error(`${file.name}: Choose PNG, JPEG, or WebP.`);
      }

      const response = await presignDestinationMedia(file.type);
      const upload = getData(response);

      if (!upload?.uploadUrl || !upload?.publicUrl || !upload?.key) {
        throw new Error("The server did not return a valid image upload URL.");
      }

      if (upload.maxBytes && file.size > upload.maxBytes) {
        throw new Error(`${file.name} exceeds the upload size limit.`);
      }

      setDestinationUploadProgress(
        `Uploading image ${i + 1} of ${destinationFiles.length}...`
      );

      const uploadResponse = await fetch(upload.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Could not upload ${file.name}.`);
      }

      uploadedUrls.push(upload.publicUrl);
      uploadedKeys.push(upload.key);
    }

    return { uploadedUrls, uploadedKeys };
  };

  const saveDestination = async (event) => {
    event.preventDefault();

    if (!destinationForm.countryCode) {
      setDestinationError("Select a country for this destination.");
      return;
    }

    setSavingDestination(true);
    setDestinationError("");
    setDestinationNotice("");

    try {
      const { uploadedUrls, uploadedKeys } =
        await uploadDestinationImages();

      setDestinationUploadProgress("Saving destination...");

      const payload = {
        ...destinationForm,
        sortOrder: Number(destinationForm.sortOrder),
        media: [...destinationForm.media, ...uploadedUrls],
        mediaKeys: uploadedKeys,
      };

      if (editingDestination) {
        await updateDestination({
          id: editingDestination,
          ...payload,
        });

        setDestinationNotice("Destination updated successfully.");
      } else {
        await createDestination(payload);
        setDestinationNotice("Destination created successfully.");
      }

      resetDestinationForm();
      await loadDestinations();
    } catch (err) {
      setDestinationError(
        err.response?.data?.message ||
          err.message ||
          "Could not save destination."
      );
    } finally {
      setSavingDestination(false);
      setDestinationUploadProgress("");
    }
  };

  const removeDestination = async (destination) => {
    const confirmed = window.confirm(
      `Delete the destination for ${destination.country?.name || destination.countryCode}?`
    );

    if (!confirmed) return;

    setDestinationError("");
    setDestinationNotice("");

    try {
      await deleteDestination(destination.id);
      setDestinationNotice("Destination deleted successfully.");
      await loadDestinations();
    } catch (err) {
      setDestinationError(
        err.response?.data?.message ||
          "Could not delete destination."
      );
    }
  };

  // --------------------------------------------------
  // COUNTRY MANAGEMENT
  // --------------------------------------------------

  const updateCountryField = (event) => {
    const { name, value } = event.target;

    setCountryForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const editCountry = (country) => {
    setEditingCountry(country.code);

    setCountryForm({
      code: country.code,
      name: country.name,
      role: country.role,
      currencyCode: country.currencyCode,
      active: country.active,
    });

    setCountryError("");
    setCountryNotice("");
  };

  const resetCountryForm = () => {
    setEditingCountry(null);
    setCountryForm(emptyCountry);
  };

  const saveCountry = async (event) => {
    event.preventDefault();

    setSavingCountry(true);
    setCountryError("");
    setCountryNotice("");

    try {
      if (editingCountry) {
        await updateCountry({
          code: editingCountry,
          name: countryForm.name.trim(),
          role: countryForm.role,
          currencyCode: countryForm.currencyCode,
        });

        setCountryNotice("Country updated successfully.");
      } else {
        await createCountry({
          ...countryForm,
          code: countryForm.code.trim().toUpperCase(),
          name: countryForm.name.trim(),
        });

        setCountryNotice("Country added successfully.");
      }

      resetCountryForm();
      await loadCountrySettings();
      await loadDestinations();
    } catch (err) {
      setCountryError(
        err.response?.data?.message ||
          "Could not save country. Check the country code and currency."
      );
    } finally {
      setSavingCountry(false);
    }
  };

  const toggleCountryStatus = async (country) => {
    setSavingCountryCode(country.code);
    setCountryError("");
    setCountryNotice("");

    try {
      await updateCountryStatus(country.code, !country.active);

      setCountryNotice(
        `${country.name} ${country.active ? "deactivated" : "activated"} successfully.`
      );

      await loadCountrySettings();
      await loadDestinations();
    } catch (err) {
      setCountryError(
        err.response?.data?.message ||
          "Could not update country status."
      );
    } finally {
      setSavingCountryCode(null);
    }
  };

  // --------------------------------------------------
  // INITIAL LOAD AND TAB REFRESH
  // --------------------------------------------------

  useEffect(() => {
    loadPosts();
    loadBanner();
    loadDestinations();
    loadCountrySettings();
  }, [loadPosts, loadBanner, loadDestinations, loadCountrySettings]);

  const refreshCurrentTab = () => {
    if (activeTab === "homepage") loadBanner();
    if (activeTab === "blogs") loadPosts();
    if (activeTab === "destinations") loadDestinations();
    if (activeTab === "countries") loadCountrySettings();
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="w-full p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Website Settings</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your homepage, destinations, countries and featured blogs.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshCurrentTab}
          className="rounded-full border px-5 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      <div className="mt-8 flex flex-wrap gap-2 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`border-b-2 px-5 py-3 text-sm font-medium transition ${
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* HOMEPAGE TAB */}
      {activeTab === "homepage" && (
        <div className="mt-8">
          {bannerError && (
            <div role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {bannerError}
            </div>
          )}

          {bannerNotice && (
            <div role="status" className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
              {bannerNotice}
            </div>
          )}

          {bannerLoading ? (
            <p className="py-10 text-sm text-gray-500">
              Loading homepage banner settings...
            </p>
          ) : (
            <section className="rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold">Homepage Banner</h3>
              <p className="mt-1 text-sm text-gray-500">
                Edit the hero content shown on your website homepage.
              </p>

              <form onSubmit={saveBanner} className="mt-6 space-y-6">
                <div>
                  <label className={labelClass} htmlFor="banner-title">
                    Hero heading
                  </label>
                  <input
                    id="banner-title"
                    name="title"
                    value={banner.title}
                    onChange={updateBannerField}
                    className={inputClass}
                    maxLength={160}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="banner-description">
                    Hero description
                  </label>
                  <textarea
                    id="banner-description"
                    name="description"
                    value={banner.description}
                    onChange={updateBannerField}
                    className={inputClass}
                    rows={3}
                    maxLength={1000}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="banner-image-file">
                    Homepage banner image
                  </label>
                  <input
                    id="banner-image-file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={uploadBannerImage}
                    disabled={uploadingImage || savingBanner}
                    className={inputClass}
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    PNG, JPEG or WebP, maximum 5 MB.
                  </p>

                  {uploadProgress && (
                    <p className="mt-2 text-sm text-blue-700" role="status">
                      {uploadProgress}
                    </p>
                  )}

                  <label className={`${labelClass} mt-4`} htmlFor="banner-image-url">
                    Image URL
                  </label>
                  <input
                    id="banner-image-url"
                    name="imageUrl"
                    type="url"
                    value={banner.imageUrl}
                    onChange={updateBannerField}
                    className={inputClass}
                    required
                  />

                  {banner.imageUrl && (
                    <img
                      src={banner.imageUrl}
                      alt="Homepage banner preview"
                      className="mt-4 max-h-64 w-full rounded-lg object-cover"
                    />
                  )}
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="banner-button-text">
                      Button text
                    </label>
                    <input
                      id="banner-button-text"
                      name="buttonText"
                      value={banner.buttonText}
                      onChange={updateBannerField}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="banner-button-url">
                      Button destination
                    </label>
                    <input
                      id="banner-button-url"
                      name="buttonUrl"
                      value={banner.buttonUrl}
                      onChange={updateBannerField}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="font-semibold">Floating card</h4>

                  <label className="mt-5 flex items-center gap-3 text-sm font-medium">
                    <input
                      type="checkbox"
                      name="floatingCardVisible"
                      checked={banner.floatingCardVisible}
                      onChange={updateBannerField}
                      className="h-4 w-4 rounded"
                    />
                    Show floating card
                  </label>

                  <div className="mt-5 grid gap-6 md:grid-cols-2">
                    <div>
                      <label className={labelClass}>Small card label</label>
                      <input
                        name="floatingCardTitle"
                        value={banner.floatingCardTitle}
                        onChange={updateBannerField}
                        className={inputClass}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Card heading</label>
                      <input
                        name="floatingCardHeading"
                        value={banner.floatingCardHeading}
                        onChange={updateBannerField}
                        className={inputClass}
                        required
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className={labelClass}>Card description</label>
                    <textarea
                      name="floatingCardDescription"
                      value={banner.floatingCardDescription}
                      onChange={updateBannerField}
                      className={inputClass}
                      rows={2}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingBanner || uploadingImage}
                  className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {savingBanner ? "Saving..." : "Save Homepage Banner"}
                </button>
              </form>
            </section>
          )}
        </div>
      )}

      {/* DESTINATIONS TAB */}
      {activeTab === "destinations" && (
        <div className="mt-8 space-y-8">
          {destinationError && (
            <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {destinationError}
            </div>
          )}

          {destinationNotice && (
            <div role="status" className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
              {destinationNotice}
            </div>
          )}

          <section className="rounded-xl border border-gray-200 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">
                  {editingDestination ? "Edit Destination" : "Add Destination"}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Manage the countries and images displayed on your website.
                </p>
              </div>

              {editingDestination && (
                <button
                  type="button"
                  onClick={resetDestinationForm}
                  className="rounded-full border px-4 py-2 text-sm"
                >
                  Cancel editing
                </button>
              )}
            </div>

            <form onSubmit={saveDestination} className="mt-6 space-y-5">
              <div>
                <label className={labelClass} htmlFor="destination-country">
                  Country
                </label>
                <select
                  id="destination-country"
                  name="countryCode"
                  value={destinationForm.countryCode}
                  onChange={updateDestinationField}
                  className={inputClass}
                  required
                  disabled={Boolean(editingDestination)}
                >
                  <option value="">Select a country</option>
                  {countries.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name} ({country.code})
                    </option>
                  ))}
                </select>
                {editingDestination && (
                  <p className="mt-1 text-xs text-gray-500">
                    The country assigned to an existing destination cannot be changed here.
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass} htmlFor="destination-description">
                  Description
                </label>
                <textarea
                  id="destination-description"
                  name="description"
                  value={destinationForm.description}
                  onChange={updateDestinationField}
                  className={inputClass}
                  rows={4}
                  maxLength={1000}
                  placeholder="Describe this destination..."
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="destination-images">
                  Destination images
                </label>
                <input
                  id="destination-images"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={(event) =>
                    setDestinationFiles(Array.from(event.target.files || []))
                  }
                  className={inputClass}
                  disabled={savingDestination}
                />
                <p className="mt-2 text-xs text-gray-500">
                  Select multiple PNG, JPEG or WebP images. Images are uploaded when you save.
                </p>

                {destinationFiles.length > 0 && (
                  <p className="mt-2 text-sm text-blue-700">
                    {destinationFiles.length} new image(s) selected.
                  </p>
                )}
              </div>

              {destinationForm.media.length > 0 && (
                <div>
                  <p className={labelClass}>Current images</p>
                  <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {destinationForm.media.map((url, index) => (
                      <div key={`${url}-${index}`} className="relative">
                        <img
                          src={url}
                          alt={`Destination ${index + 1}`}
                          className="h-32 w-full rounded-lg object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeDestinationImage(index)}
                          className="absolute right-2 top-2 rounded-full bg-red-600 px-3 py-1 text-xs text-white"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="destination-sort">
                    Display order
                  </label>
                  <input
                    id="destination-sort"
                    name="sortOrder"
                    type="number"
                    value={destinationForm.sortOrder}
                    onChange={updateDestinationField}
                    className={inputClass}
                  />
                </div>

                <label className="flex items-center gap-3 self-end pb-3 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    name="active"
                    checked={destinationForm.active}
                    onChange={updateDestinationField}
                    className="h-4 w-4 rounded"
                  />
                  Show destination on website
                </label>
              </div>

              {destinationUploadProgress && (
                <p role="status" className="text-sm text-blue-700">
                  {destinationUploadProgress}
                </p>
              )}

              <button
                type="submit"
                disabled={savingDestination || destinationLoading}
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {savingDestination
                  ? "Saving destination..."
                  : editingDestination
                    ? "Update Destination"
                    : "Create Destination"}
              </button>
            </form>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">Existing Destinations</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {destinations.length} destination(s) in your database.
                </p>
              </div>
              <button
                type="button"
                onClick={loadDestinations}
                className="rounded-full border px-4 py-2 text-sm"
              >
                Refresh destinations
              </button>
            </div>

            {destinationLoading ? (
              <p className="py-10 text-sm text-gray-500">
                Loading destinations...
              </p>
            ) : destinations.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed p-10 text-center">
                <p className="font-medium">No destinations yet</p>
                <p className="mt-2 text-sm text-gray-500">
                  Add your first destination using the form above.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {destinations.map((destination) => (
                  <article
                    key={destination.id}
                    className="overflow-hidden rounded-xl border border-gray-200"
                  >
                    {destination.media?.[0] ? (
                      <img
                        src={destination.media[0]}
                        alt={destination.country?.name || "Destination"}
                        className="h-44 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-44 items-center justify-center bg-gray-100 text-sm text-gray-400">
                        No destination image
                      </div>
                    )}

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-3">
                        <h4 className="font-semibold">
                          {destination.country?.name || destination.countryCode}
                        </h4>
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            destination.active
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {destination.active ? "Active" : "Hidden"}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-gray-500">
                        {destination.description || "No description added."}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        {destination.media?.length || 0} image(s) · Order {destination.sortOrder}
                      </p>

                      <div className="mt-5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => editDestination(destination)}
                          className="flex-1 rounded-full border px-4 py-2 text-sm hover:bg-gray-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDestination(destination)}
                          className="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* COUNTRIES TAB */}
      {activeTab === "countries" && (
        <div className="mt-8 space-y-8">
          {countryError && (
            <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {countryError}
            </div>
          )}

          {countryNotice && (
            <div role="status" className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
              {countryNotice}
            </div>
          )}

          <section className="rounded-xl border border-gray-200 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">
                  {editingCountry ? "Edit Country" : "Add Country"}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Manage the countries available to your website.
                </p>
              </div>

              {editingCountry && (
                <button
                  type="button"
                  onClick={resetCountryForm}
                  className="rounded-full border px-4 py-2 text-sm"
                >
                  Cancel editing
                </button>
              )}
            </div>

            <form onSubmit={saveCountry} className="mt-6 space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="country-code">
                    Country code
                  </label>
                  <input
                    id="country-code"
                    name="code"
                    value={countryForm.code}
                    onChange={updateCountryField}
                    className={inputClass}
                    placeholder="e.g. NG, UK, USA"
                    minLength={2}
                    maxLength={10}
                    required
                    disabled={Boolean(editingCountry)}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Codes cannot be changed after creation.
                  </p>
                </div>

                <div>
                  <label className={labelClass} htmlFor="country-name">
                    Country name
                  </label>
                  <input
                    id="country-name"
                    name="name"
                    value={countryForm.name}
                    onChange={updateCountryField}
                    className={inputClass}
                    placeholder="e.g. Nigeria"
                    required
                    maxLength={100}
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="country-role">
                    Country role
                  </label>
                  <select
                    id="country-role"
                    name="role"
                    value={countryForm.role}
                    onChange={updateCountryField}
                    className={inputClass}
                    required
                  >
                    <option value="payer">Payer</option>
                    <option value="processing">Processing</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass} htmlFor="country-currency">
                    Currency
                  </label>
                  <select
                    id="country-currency"
                    name="currencyCode"
                    value={countryForm.currencyCode}
                    onChange={updateCountryField}
                    className={inputClass}
                    required
                  >
                    <option value="">Select currency</option>
                    {currencies.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} ({currency.symbol})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {!editingCountry && (
                <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={countryForm.active}
                    onChange={(event) =>
                      setCountryForm((current) => ({
                        ...current,
                        active: event.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded"
                  />
                  Activate country immediately
                </label>
              )}

              <button
                type="submit"
                disabled={savingCountry}
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {savingCountry
                  ? "Saving..."
                  : editingCountry
                    ? "Update Country"
                    : "Add Country"}
              </button>
            </form>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">Country Management</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {adminCountries.length} country record(s).
                </p>
              </div>
              <button
                type="button"
                onClick={loadCountrySettings}
                className="rounded-full border px-4 py-2 text-sm"
              >
                Refresh countries
              </button>
            </div>

            {countryLoading ? (
              <p className="py-10 text-sm text-gray-500">
                Loading countries...
              </p>
            ) : adminCountries.length === 0 ? (
              <p className="mt-5 rounded-xl border border-dashed p-10 text-center text-sm text-gray-500">
                No countries found.
              </p>
            ) : (
              <div className="mt-5 overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-5 py-4 font-medium">Country</th>
                      <th className="px-5 py-4 font-medium">Code</th>
                      <th className="px-5 py-4 font-medium">Role</th>
                      <th className="px-5 py-4 font-medium">Currency</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {adminCountries.map((country) => (
                      <tr key={country.code}>
                        <td className="px-5 py-4 font-medium">
                          {country.name}
                        </td>
                        <td className="px-5 py-4">{country.code}</td>
                        <td className="px-5 py-4 capitalize">
                          {country.role}
                        </td>
                        <td className="px-5 py-4">
                          {country.currencyCode}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              country.active
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {country.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => editCountry(country)}
                              className="rounded-full border px-3 py-2 text-xs hover:bg-gray-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={savingCountryCode === country.code}
                              onClick={() => toggleCountryStatus(country)}
                              className="rounded-full border px-3 py-2 text-xs disabled:opacity-50"
                            >
                              {savingCountryCode === country.code
                                ? "Saving..."
                                : country.active
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* FEATURED BLOGS TAB */}
      {activeTab === "blogs" && (
        <section className="mt-8">
          {error && (
            <div role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {notice && (
            <div role="status" className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
              {notice}
            </div>
          )}

          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Blog Featured Content</h3>
              <p className="mt-1 text-sm text-gray-500">
                Select published posts to feature on your homepage.
              </p>
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">
              {featuredPosts.length}/3 featured
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              Loading blog posts...
            </div>
          ) : posts.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed p-10 text-center">
              <h4 className="font-semibold">No blog posts found</h4>
              <p className="mt-2 text-sm text-gray-500">
                Create a post in your blog management section first.
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-4 font-medium">Blog post</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Featured</th>
                    <th className="px-5 py-4 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {posts.map((post) => {
                    const published = post.status === "published";

                    return (
                      <tr key={post.id}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {post.coverImageUrl ? (
                              <img
                                src={post.coverImageUrl}
                                alt=""
                                className="h-12 w-16 rounded-md object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-16 items-center justify-center rounded-md bg-gray-100 text-xs text-gray-400">
                                No image
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-gray-900">
                                {post.title}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {post.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              published
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {post.status || "Unknown"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          {post.featured ? "Yes" : "No"}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            disabled={
                              savingId === post.id ||
                              (!post.featured &&
                                (!published || featuredPosts.length >= 3))
                            }
                            onClick={() => toggleFeatured(post)}
                            className={`rounded-full px-4 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40 ${
                              post.featured
                                ? "border border-gray-300 hover:bg-gray-50"
                                : "bg-primary text-white"
                            }`}
                            title={
                              !published
                                ? "Only published posts can be featured"
                                : ""
                            }
                          >
                            {savingId === post.id
                              ? "Saving..."
                              : post.featured
                                ? "Remove featured"
                                : "Feature post"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default WebsiteSettings;
