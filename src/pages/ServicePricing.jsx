
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  RefreshCw,
  X,
  Pencil,
  ImagePlus,
  Trash2,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import api from "../services/api";

const COUNTRIES = [
  { value: "", label: "All countries" },
  { value: "NG", label: "Nigeria" },
  { value: "UK", label: "United Kingdom" },
  { value: "USA", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "AU", label: "Australia" },
];

const COUNTRY_PRICES = [
  { key: "NG", label: "Nigeria (NGN)" },
  { key: "GB", label: "United Kingdom (GBP)" },
  { key: "US", label: "United States (USD)" },
  { key: "CA", label: "Canada (CAD)" },
  { key: "AU", label: "Australia (AUD)" },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_GALLERY_IMAGES = 20;
const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

const emptyForm = {
  name: "",
  description: "",
  basePriceUsd: "",
  serviceCountryCode: "",
  status: "INACTIVE",
  isFeatured: false,
  countryPrices: { NG: "", GB: "", US: "", CA: "", AU: "" },
  media: [],
};

const normalizeMedia = (items = []) => {
  const cover = items.find((item) => item.role === "cover");

  const gallery = items
    .filter((item) => item.role === "gallery")
    .map((item, index) => ({
      ...item,
      order: index,
    }));

  return [
    ...(cover ? [{ ...cover, order: 0 }] : []),
    ...gallery,
  ];
};

const toDisplayAmount = (value) => {
  if (value === undefined || value === null || value === "") return "";
  return String(Number(value) / 100);
};

const toMinorUnits = (value) => {
  if (value === "" || value === undefined || value === null) {
    return undefined;
  }

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Prices must be greater than zero.");
  }

  const minorUnits = Math.round(amount * 100);

  if (!Number.isSafeInteger(minorUnits) || minorUnits <= 0) {
    throw new Error("Enter a valid price with at most two decimal places.");
  }

  if (Math.abs(amount * 100 - minorUnits) > 0.000001) {
    throw new Error("Prices can have at most two decimal places.");
  }

  return minorUnits;
};

const formatMoney = (minorUnits, currency) => {
  if (minorUnits === undefined || minorUnits === null) return "Ã¢â‚¬â€";

  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).format(Number(minorUnits) / 100);
};

const formatDate = (value) => {
  if (!value) return "Ã¢â‚¬â€";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Ã¢â‚¬â€"
    : date.toLocaleDateString();
};

const getErrorMessage = (err, fallback) =>
  err.response?.data?.error?.message ||
  err.response?.data?.message ||
  err.message ||
  fallback;

const ServicePricing = () => {
  const [services, setServices] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
  });

  const [countryFilter, setCountryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page, limit: 20 };

      if (countryFilter) params.serviceCountryCode = countryFilter;
      if (statusFilter) params.status = statusFilter;

      const response = await api.get("/admin/services", { params });
      const result = response.data?.data;

      setServices(Array.isArray(result?.items) ? result.items : []);

      setPagination(
        result?.pagination || { page, limit: 20, total: 0 }
      );
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load services."));
    } finally {
      setLoading(false);
    }
  }, [page, countryFilter, statusFilter]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);
  const toggleServiceStatus = async (service) => {
    const nextStatus =
      service.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const action = nextStatus === "INACTIVE" ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} "${service.name}"?`)) {
      return;
    }

    try {
      setUpdatingId(service.id);
      setError("");
      setNotice("");

      await api.patch(`/admin/services/${service.id}`, {
        status: nextStatus,
      });

      await fetchServices();

      setNotice(`${service.name} has been ${action}d successfully.`);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update service status."));
    } finally {
      setUpdatingId(null);
    }
  };

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const updatePrice = (country, value) => {
    setForm((current) => ({
      ...current,
      countryPrices: {
        ...current.countryPrices,
        [country]: value,
      },
    }));
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm, countryPrices: { ...emptyForm.countryPrices }, media: [] });
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const openEditForm = (service) => {
    setEditingId(service.id);

    setForm({
      name: service.name || "",
      description: service.description || "",
      basePriceUsd: toDisplayAmount(service.basePriceUsd),
      serviceCountryCode: service.serviceCountryCode || "",
      status: service.status || "INACTIVE",
      isFeatured: service.isFeatured ?? false,
      countryPrices: {
        NG: toDisplayAmount(service.countryPrices?.NG),
        GB: toDisplayAmount(service.countryPrices?.GB),
        US: toDisplayAmount(service.countryPrices?.US),
        CA: toDisplayAmount(service.countryPrices?.CA),
        AU: toDisplayAmount(service.countryPrices?.AU),
      },
      media: normalizeMedia(
        Array.isArray(service.media) ? service.media : []
      ),
    });

    setError("");
    setNotice("");
    setShowForm(true);
  };

  const uploadServiceMedia = async (file, role) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(
        `${file.name}: Only PNG, JPEG and WebP images are supported.`
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`${file.name}: Image must not exceed 5MB.`);
    }

    const presignResponse = await api.post(
      "/admin/service-media/presign",
      {
        contentType: file.type,
      }
    );

    const upload = presignResponse?.data?.data;

    if (!upload?.uploadUrl || !upload?.publicUrl || !upload?.key) {
      throw new Error("The upload service returned an invalid response.");
    }

    if (file.size > upload.maxBytes) {
      throw new Error(`${file.name}: Image exceeds the allowed upload size.`);
    }

    const s3Response = await fetch(upload.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    if (!s3Response.ok) {
      throw new Error(`Unable to upload ${file.name} to storage.`);
    }

    await api.post("/admin/service-media/confirm", {
      key: upload.key,
    });

    return {
      key: upload.key,
      url: upload.publicUrl,
      role,
      order: 0,
    };
  };

  const handleMediaUpload = async (event, role) => {
    const selectedFiles = Array.from(event.target.files || []);

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!selectedFiles.length) return;

    setError("");
    setNotice("");

    if (role === "cover" && selectedFiles.length > 1) {
      setError("Please select only one cover image.");
      return;
    }

    const currentGalleryCount = form.media.filter(
      (item) => item.role === "gallery"
    ).length;

    if (
      role === "gallery" &&
      currentGalleryCount + selectedFiles.length > MAX_GALLERY_IMAGES
    ) {
      setError(
        `You can add a maximum of ${MAX_GALLERY_IMAGES} gallery images.`
      );
      return;
    }

    setUploadingMedia(true);

    let uploadedCount = 0;

    try {
      const uploadedItems = [];

      for (const file of selectedFiles) {
        setUploadProgress(
          `Uploading ${uploadedCount + 1} of ${selectedFiles.length}: ${file.name}`
        );

        const uploadedItem = await uploadServiceMedia(file, role);

        uploadedItems.push(uploadedItem);
        uploadedCount += 1;
      }

      setForm((current) => {
        let nextMedia = [...current.media, ...uploadedItems];

        if (role === "cover") {
          nextMedia = [
            ...current.media.filter((item) => item.role !== "cover"),
            ...uploadedItems,
          ];
        }

        return {
          ...current,
          media: normalizeMedia(nextMedia),
        };
      });

      setNotice(
        role === "cover"
          ? "Cover image uploaded successfully."
          : `${uploadedCount} gallery image(s) uploaded successfully.`
      );
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to upload service image.")
      );

      if (uploadedCount > 0) {
        setNotice(
          `${uploadedCount} image(s) uploaded. Save the service to keep them.`
        );
      }
    } finally {
      setUploadingMedia(false);
      setUploadProgress("");
    }
  };

  const removeMedia = (key) => {
    setForm((current) => ({
      ...current,
      media: normalizeMedia(
        current.media.filter((item) => item.key !== key)
      ),
    }));
  };

  const moveGalleryImage = (index, direction) => {
    setForm((current) => {
      const cover = current.media.find((item) => item.role === "cover");

      const gallery = current.media.filter(
        (item) => item.role === "gallery"
      );

      const targetIndex = index + direction;

      if (targetIndex < 0 || targetIndex >= gallery.length) {
        return current;
      }

      const reordered = [...gallery];

      [reordered[index], reordered[targetIndex]] = [
        reordered[targetIndex],
        reordered[index],
      ];

      return {
        ...current,
        media: normalizeMedia([
          ...(cover ? [cover] : []),
          ...reordered,
        ]),
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");

    if (uploadingMedia) {
      setError("Please wait for image uploads to finish.");
      return;
    }

    try {
      setSaving(true);

      const countryPrices = {};

      for (const country of COUNTRY_PRICES) {
        const value = toMinorUnits(form.countryPrices[country.key]);

        if (value !== undefined) {
          countryPrices[country.key] = value;
        }
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        basePriceUsd: toMinorUnits(form.basePriceUsd),
        countryPrices,
        serviceCountryCode: form.serviceCountryCode || null,
        status: form.status,
        isFeatured: form.isFeatured,
        media: normalizeMedia(form.media),
      };

      if (!payload.name || !payload.description) {
        throw new Error("Name and description are required.");
      }

      if (!payload.basePriceUsd) {
        throw new Error("Enter a valid base price in USD.");
      }

      if (editingId) {
        await api.patch(`/admin/services/${editingId}`, payload);
        setNotice("Service updated successfully.");
      } else {
        await api.post("/admin/services", payload);
        setNotice("Service created successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm({
        ...emptyForm,
        countryPrices: { ...emptyForm.countryPrices },
        media: [],
      });

      await fetchServices();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save service."));
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.max(
    1,
    Math.ceil(pagination.total / (pagination.limit || 20))
  );

  const coverImage = form.media.find(
    (item) => item.role === "cover"
  );

  const galleryImages = form.media.filter(
    (item) => item.role === "gallery"
  );

  return (
    <div className="w-full p-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold">
            Pricing Settings - Service Pricing
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage service prices, availability and country settings.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-white"
        >
          <Plus size={18} />
          Add Service
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {notice}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-xl border border-gray-200 bg-white p-6"
        >
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">
                {editingId ? "Edit Service" : "Create Service"}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Prices are entered in major currency units. USD is the
                base price; other currencies are optional overrides.
              </p>
            </div>

            <button
              type="button"
              aria-label="Close form"
              onClick={() => setShowForm(false)}
              disabled={saving || uploadingMedia}
              className="rounded-full p-2 hover:bg-gray-100 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="service-name"
                className="text-sm text-gray-600"
              >
                Service Name *
              </label>

              <input
                id="service-name"
                name="name"
                value={form.name}
                onChange={updateField}
                className="input mt-1 w-full"
                required
              />
            </div>

            <div>
              <label
                htmlFor="service-country"
                className="text-sm text-gray-600"
              >
                Country
              </label>

              <select
                id="service-country"
                name="serviceCountryCode"
                value={form.serviceCountryCode}
                onChange={updateField}
                className="input mt-1 w-full"
              >
                {COUNTRIES.map((country) => (
                  <option key={country.value} value={country.value}>
                    {country.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="service-price"
                className="text-sm text-gray-600"
              >
                Base Price (USD) *
              </label>

              <input
                id="service-price"
                name="basePriceUsd"
                type="number"
                min="0.01"
                step="0.01"
                value={form.basePriceUsd}
                onChange={updateField}
                className="input mt-1 w-full"
                required
              />
            </div>

            <div>
              <label
                htmlFor="service-status"
                className="text-sm text-gray-600"
              >
                Status
              </label>

              <select
                id="service-status"
                name="status"
                value={form.status}
                onChange={updateField}
                className="input mt-1 w-full"
              >
                <option value="INACTIVE">Inactive</option>
                <option value="ACTIVE">Active</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="service-featured"
                className="text-sm text-gray-600"
              >
                Featured on Homepage
              </label>

              <select
                id="service-featured"
                value={form.isFeatured ? "true" : "false"}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    isFeatured: event.target.value === "true",
                  }))
                }
                className="input mt-1 w-full"
              >
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="service-description"
                className="text-sm text-gray-600"
              >
                Description *
              </label>

              <textarea
                id="service-description"
                name="description"
                value={form.description}
                onChange={updateField}
                className="input mt-1 min-h-24 w-full"
                required
              />
            </div>
          </div>

          {/* Service media management */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <div>
              <h4 className="font-semibold">Service Images</h4>

              <p className="mt-1 text-sm text-gray-500">
                Add a cover image and gallery images for this service.
                Supported formats: PNG, JPEG and WebP. Maximum size: 5MB per image.
              </p>
            </div>

            {/* Cover image */}
            <div className="mt-5">
              <h5 className="mb-3 text-sm font-medium text-gray-700">
                Cover Image
              </h5>

              {coverImage ? (
                <div className="relative max-w-md overflow-hidden rounded-xl border border-gray-200">
                  <img
                    src={coverImage.url}
                    alt="Service cover"
                    className="h-56 w-full object-cover"
                  />

                  <div className="flex items-center justify-between gap-3 p-3">
                    <span className="text-xs text-gray-500">
                      Current cover image
                    </span>

                    <button
                      type="button"
                      onClick={() => removeMedia(coverImage.key)}
                      disabled={uploadingMedia || saving}
                      className="inline-flex items-center gap-2 rounded-full border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex h-44 max-w-md flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400">
                  <ImagePlus size={30} />
                  <p className="mt-2 text-sm">No cover image selected</p>
                </div>
              )}

              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <ImagePlus size={16} />
                {coverImage ? "Replace Cover Image" : "Upload Cover Image"}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  disabled={uploadingMedia || saving}
                  onChange={(event) =>
                    handleMediaUpload(event, "cover")
                  }
                />
              </label>
            </div>

            {/* Gallery images */}
            <div className="mt-8">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h5 className="text-sm font-medium text-gray-700">
                    Gallery Images
                  </h5>

                  <p className="mt-1 text-xs text-gray-500">
                    {galleryImages.length} of {MAX_GALLERY_IMAGES} images
                  </p>
                </div>

                <label
                  className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 ${
                    uploadingMedia ||
                    saving ||
                    galleryImages.length >= MAX_GALLERY_IMAGES
                      ? "cursor-not-allowed opacity-50"
                      : ""
                  }`}
                >
                  <Plus size={16} />
                  Add Gallery Images

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    className="hidden"
                    disabled={
                      uploadingMedia ||
                      saving ||
                      galleryImages.length >= MAX_GALLERY_IMAGES
                    }
                    onChange={(event) =>
                      handleMediaUpload(event, "gallery")
                    }
                  />
                </label>
              </div>

              {galleryImages.length === 0 ? (
                <div className="mt-4 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center text-sm text-gray-400">
                  No gallery images added yet.
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {galleryImages.map((item, index) => (
                    <div
                      key={item.key}
                      className="overflow-hidden rounded-xl border border-gray-200 bg-white"
                    >
                      <img
                        src={item.url}
                        alt={`Service gallery ${index + 1}`}
                        className="h-36 w-full object-cover"
                      />

                      <div className="flex items-center justify-between gap-2 p-2">
                        <span className="text-xs text-gray-500">
                          Image {index + 1}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Move image up"
                            title="Move up"
                            disabled={
                              index === 0 ||
                              uploadingMedia ||
                              saving
                            }
                            onClick={() =>
                              moveGalleryImage(index, -1)
                            }
                            className="rounded p-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                          >
                            <ChevronUp size={16} />
                          </button>

                          <button
                            type="button"
                            aria-label="Move image down"
                            title="Move down"
                            disabled={
                              index === galleryImages.length - 1 ||
                              uploadingMedia ||
                              saving
                            }
                            onClick={() =>
                              moveGalleryImage(index, 1)
                            }
                            className="rounded p-1 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                          >
                            <ChevronDown size={16} />
                          </button>

                          <button
                            type="button"
                            aria-label="Remove image"
                            title="Remove image"
                            disabled={uploadingMedia || saving}
                            onClick={() => removeMedia(item.key)}
                            className="rounded p-1 text-red-600 hover:bg-red-50 disabled:opacity-30"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {uploadingMedia && (
              <div
                role="status"
                className="mt-5 rounded-lg bg-blue-50 p-3 text-sm text-blue-700"
              >
                <div className="flex items-center gap-2">
                  <RefreshCw size={15} className="animate-spin" />
                  {uploadProgress || "Uploading image..."}
                </div>
              </div>
            )}
          </div>

          {/* Price overrides */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <h4 className="font-semibold">Optional Country Price Overrides</h4>

            <p className="mt-1 text-sm text-gray-500">
              Set a custom local price for a country. Leave it empty to use
              the automatically converted USD base price. International
              Stripe payments still use the USD base price.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {COUNTRY_PRICES.map((country) => (
                <div key={country.key}>
                  <label
                    htmlFor={`price-${country.key}`}
                    className="text-sm text-gray-600"
                  >
                    {country.label}
                  </label>

                  <input
                    id={`price-${country.key}`}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.countryPrices[country.key]}
                    onChange={(event) =>
                      updatePrice(country.key, event.target.value)
                    }
                    className="input mt-1 w-full"
                    placeholder="Automatic conversion"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              disabled={saving || uploadingMedia}
              className="rounded-full border border-gray-300 px-6 py-3 text-gray-700 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || uploadingMedia}
              className="rounded-full bg-primary px-6 py-3 text-white disabled:opacity-60"
            >
              {uploadingMedia
                ? "Uploading Images..."
                : saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Service"}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <select
          aria-label="Filter by country"
          value={countryFilter}
          onChange={(event) => {
            setCountryFilter(event.target.value);
            setPage(1);
          }}
          className="input sm:max-w-xs"
        >
          {COUNTRIES.map((country) => (
            <option key={country.value} value={country.value}>
              {country.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          className="input sm:max-w-xs"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        <button
          type="button"
          onClick={fetchServices}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 px-5 py-2 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Services table */}
      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="px-5 py-4 font-medium">Service</th>
              <th className="px-5 py-4 font-medium">Country</th>
              <th className="px-5 py-4 font-medium">Base Price</th>
              <th className="px-5 py-4 font-medium">Overrides</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Homepage</th>
              <th className="px-5 py-4 font-medium">Created</th>
              <th className="px-5 py-4 font-medium">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td
                  colSpan={8}
                  className="p-10 text-center text-gray-500"
                >
                  Loading services...
                </td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="p-10 text-center text-gray-500"
                >
                  No services found for these filters.
                </td>
              </tr>
            ) : (
              services.map((service) => (
                <tr key={service.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-800">
                      {service.name}
                    </p>

                    <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                      {service.description}
                    </p>

                    {Array.isArray(service.media) &&
                      service.media.length > 0 && (
                        <p className="mt-1 text-xs text-gray-400">
                          {service.media.length} image(s)
                        </p>
                      )}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {COUNTRIES.find(
                      (country) =>
                        country.value === service.serviceCountryCode
                    )?.label || "All countries"}
                  </td>

                  <td className="px-5 py-4">
                    {formatMoney(service.basePriceUsd, "USD")}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {COUNTRY_PRICES.filter(
                      (country) => service.countryPrices?.[country.key] != null
                    )
                      .map(
                        (country) =>
                          `${country.key} ${formatMoney(
                            service.countryPrices[country.key],
                            ({ NG: "NGN", GB: "GBP", US: "USD", CA: "CAD", AU: "AUD" })[country.key]
                          )}`
                      )
                      .join(", ") || "None"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        service.status === "ACTIVE"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {service.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                      service.isFeatured
                        ? "bg-purple-50 text-purple-700"
                        : "bg-gray-100 text-gray-600"
                    }`}>
                      {service.isFeatured ? "FEATURED" : "NOT FEATURED"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {formatDate(service.createdAt)}
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => openEditForm(service)}
                      className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-3 py-2 text-gray-700 hover:bg-gray-50"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleServiceStatus(service)}
                      disabled={updatingId === service.id}
                      className={`ml-2 inline-flex items-center gap-2 rounded-full border px-3 py-2 disabled:opacity-50 ${
                        service.status === "ACTIVE"
                          ? "border-red-200 text-red-600 hover:bg-red-50"
                          : "border-green-200 text-green-700 hover:bg-green-50"
                      }`}
                    >
                      {updatingId === service.id
                        ? "Updating..."
                        : service.status === "ACTIVE"
                          ? "Deactivate"
                          : "Activate"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex flex-col justify-between gap-3 text-sm text-gray-500 sm:flex-row sm:items-center">
        <p>
          Showing {services.length} of {pagination.total} services
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-full border border-gray-300 px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-full border border-gray-300 px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServicePricing;
