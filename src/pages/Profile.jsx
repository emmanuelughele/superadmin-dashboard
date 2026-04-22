import { useState } from "react";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("account");

  return (
    <div className="p-8 w-full">

      {/* HEADER */}
      <h2 className="text-2xl font-semibold">Profile</h2>
      <p className="text-gray-500 text-sm mt-1 mb-6">
        This page allows you to customize and manage various aspects of your account and preferences.
      </p>

      {/* TABS */}
      <div className="flex gap-8 border-b mb-6 text-sm">

        <button
          onClick={() => setActiveTab("account")}
          className={`pb-2 ${
            activeTab === "account"
              ? "border-b-2 border-primary text-primary font-medium"
              : "text-gray-500"
          }`}
        >
          Account Details
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`pb-2 ${
            activeTab === "security"
              ? "border-b-2 border-primary text-primary font-medium"
              : "text-gray-500"
          }`}
        >
          Security
        </button>

        <button
          onClick={() => setActiveTab("notification")}
          className={`pb-2 ${
            activeTab === "notification"
              ? "border-b-2 border-primary text-primary font-medium"
              : "text-gray-500"
          }`}
        >
          Notification
        </button>

      </div>

      {/* ================= ACCOUNT DETAILS ================= */}
      {activeTab === "account" && (
        <div>

          <div className="grid grid-cols-2 gap-6">

            <div>
              <label className="text-sm text-gray-500">Account Name</label>
              <input
                className="input mt-1"
                defaultValue="Ehi Ughele"
              />
            </div>

            <div>
              <label className="text-sm text-gray-500">Email Address</label>
              <input
                className="input mt-1"
                defaultValue="ehi.ughele@bullsquad.com"
              />
            </div>

            <div>
              <label className="text-sm text-gray-500">Phone Number</label>
              <input
                className="input mt-1"
                defaultValue="+1 226-932-0690"
              />
            </div>

            <div>
              <label className="text-sm text-gray-500">Role</label>
              <input
                className="input mt-1 bg-gray-100"
                defaultValue="Super Admin"
                disabled
              />
            </div>

          </div>

          {/* Upload */}
          <div className="mt-10">
            <h3 className="font-semibold mb-3">Change Profile Picture</h3>

            <div className="border-2 border-dashed rounded-xl p-10 text-center">

              <div className="w-10 h-10 mx-auto mb-3 bg-primary/10 flex items-center justify-center rounded-full">
                📄
              </div>

              <p className="text-sm">
                <span className="text-primary font-medium cursor-pointer">
                  Click here
                </span>{" "}
                to upload your file or drag.
              </p>

              <p className="text-xs text-gray-500 mt-1">
                Supported Format: SVG, JPG, PNG (10mb each)
              </p>

            </div>
          </div>

          <div className="flex justify-end mt-8">
            <button className="bg-primary text-white px-6 py-2 rounded-full">
              Save Changes
            </button>
          </div>

        </div>
      )}

      {/* ================= SECURITY ================= */}
      {activeTab === "security" && (
        <div className="max-w-xl">

          <div className="space-y-5">

            <div>
              <label className="text-sm text-gray-500">Current Password</label>
              <input type="password" className="input mt-1 border-primary" />
            </div>

            <div>
              <label className="text-sm text-gray-500">New Password</label>
              <input type="password" className="input mt-1 border-primary" />
            </div>

            <div>
              <label className="text-sm text-gray-500">Confirm Password</label>
              <input type="password" className="input mt-1 border-primary" />
            </div>

          </div>

          <button className="bg-primary text-white px-6 py-2 rounded-full mt-8">
            Update Password
          </button>

        </div>
      )}

      {/* ================= NOTIFICATION ================= */}
      {activeTab === "notification" && (
        <div className="bg-white rounded-xl p-6 border max-w-2xl">

          <div className="space-y-6">

            <ToggleItem
              title="Push notification"
              desc="This will be sent to your phone when you're online or offline"
            />

            <ToggleItem
              title="Email Notification"
              desc="This will be sent to mic******@gmail.com when you're online or offline"
            />

            <ToggleItem
              title="2-step Verification"
              desc="Make your account extra secure by setting 2 factor authentication"
            />

          </div>

        </div>
      )}

    </div>
  );
};

export default Profile;



/* ================= TOGGLE COMPONENT ================= */

const ToggleItem = ({ title, desc }) => {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="flex justify-between items-center">

      <div>
        <h4 className="font-medium">{title}</h4>
        <p className="text-sm text-gray-500">{desc}</p>
      </div>

      <div
        onClick={() => setEnabled(!enabled)}
        className={`w-10 h-5 flex items-center rounded-full cursor-pointer ${
          enabled ? "bg-primary" : "bg-gray-300"
        }`}
      >
        <div
          className={`w-4 h-4 bg-white rounded-full shadow transform transition ${
            enabled ? "translate-x-5" : "translate-x-1"
          }`}
        />
      </div>

    </div>
  );
};