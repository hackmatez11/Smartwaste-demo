import { useEffect, useState } from "react";
import { Edit, Trash2, Plus } from "lucide-react";
import Workerform from "./workerform";

const DisplayAllWorkers = () => {
  const url = import.meta.env.VITE_API_URL;
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);

  // Fetch worker data from the backend API
  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    try {
      const response = await fetch(`${url}worker`);
      if (!response.ok) {
        throw new Error("Failed to fetch worker data");
      }
      const data = await response.json();

      // Sort the data by department, shift, and gender
      const sortedData = data.sort((a, b) => {
        if (a.department !== b.department) {
          return a.department.localeCompare(b.department);
        }
        if (a.shift !== b.shift) {
          return a.shift.localeCompare(b.shift);
        }
        return a.gender.localeCompare(b.gender);
      });

      setWorkers(sortedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit action
  const handleEdit = (workerId) => {
    const worker = workers.find((w) => w._id === workerId);
    setSelectedWorker(worker);
    setIsEditModalOpen(true);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `${url}worker/${selectedWorker._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            firstName: selectedWorker.firstName,
            lastName: selectedWorker.lastName,
            email: selectedWorker.email,
            phone: selectedWorker.phone,
            age: selectedWorker.age,
            gender: selectedWorker.gender,
            department: selectedWorker.department,
            shift: selectedWorker.shift,
            location: selectedWorker.location,
            available: selectedWorker.available,
            emergencyResponder: selectedWorker.emergencyResponder,
            startDate: selectedWorker.startDate,
            additionalDetails: selectedWorker.additionalDetails,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update worker data");
      }

      // Refresh the worker data
      await fetchWorkers();
      setIsEditModalOpen(false); // Close the modal
    } catch (err) {
      setError(err.message);
    }
  };

  // Handle remove action
  const handleRemove = async (workerId) => {
    try {
      const response = await fetch(`${url}worker/${workerId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete worker");
      }

      // Display success alert
      alert("Worker deleted successfully!");

      // Refresh the worker data
      await fetchWorkers();
    } catch (err) {
      // Display error alert
      alert(`Error: ${err.message}`);
    }
  };

  if (loading) {
    return <div className="text-white">Loading...</div>;
  }

  if (error) {
    return (
      <div className="bg-gray-900 rounded-lg p-6 border border-red-500/50">
        <p className="text-center text-red-400 text-lg">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 mx-auto block bg-purple-700 hover:bg-purple-600 text-white py-2 px-4 rounded-md transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-lg p-4 md:p-6 border border-red-500/50">
      <div className="flex justify-between items-center mb-4 md:mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-white">All Workers</h1>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Add Worker
        </button>
      </div>

      {/* Desktop Table View - Hidden on mobile/tablet */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-800">
              <th className="p-3 border border-gray-700 text-white">Name</th>
              <th className="p-3 border border-gray-700 text-white">Phone</th>
              <th className="p-3 border border-gray-700 text-white">Department</th>
              <th className="p-3 border border-gray-700 text-white">Location</th>
              <th className="p-3 border border-gray-700 text-white">Shift</th>
              <th className="p-3 border border-gray-700 text-white">Emergency Responder</th>
              <th className="p-3 border border-gray-700 text-white">Available</th>
              <th className="p-3 border border-gray-700 text-white">Edit</th>
              <th className="p-3 border border-gray-700 text-white">Remove</th>
            </tr>
          </thead>
          <tbody>
            {workers.map((worker) => (
              <tr key={worker._id} className="bg-gray-700 hover:bg-gray-600">
                <td className="p-3 border border-gray-600 text-white">{worker.firstName} {worker.lastName}</td>
                <td className="p-3 border border-gray-600 text-white">{worker.phone}</td>
                <td className="p-3 border border-gray-600 text-white">{worker.department}</td>
                <td className="p-3 border border-gray-600 text-white">{worker.location || "Not specified"}</td>
                <td className="p-3 border border-gray-600 text-white">{worker.shift}</td>
                <td className="p-3 border border-gray-600 text-white">
                  {worker.emergencyResponder ? "Yes" : "No"}
                </td>
                <td className="p-3 border border-gray-600 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${worker.available
                    ? "bg-green-900 text-green-300"
                    : "bg-red-900 text-red-300"
                    }`}>
                    {worker.available ? "Available" : "Unavailable"}
                  </span>
                </td>
                <td className="p-3 border border-gray-600 text-center">
                  <button
                    onClick={() => handleEdit(worker._id)}
                    className="text-teal-400 hover:text-teal-300 cursor-pointer"
                  >
                    <Edit size={18} />
                  </button>
                </td>
                <td className="p-3 border border-gray-600 text-center">
                  <button
                    onClick={() => handleRemove(worker._id)}
                    className="text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile/Tablet Card View - Hidden on desktop */}
      <div className="lg:hidden space-y-4">
        {workers.map((worker) => (
          <div key={worker._id} className="bg-gray-800 rounded-lg p-4 border border-gray-700 shadow-lg">
            {/* Header with name and actions */}
            <div className="flex justify-between items-start mb-3 pb-3 border-b border-gray-700">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {worker.firstName} {worker.lastName}
                </h3>
                <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-semibold ${worker.available
                  ? "bg-green-900 text-green-300"
                  : "bg-red-900 text-red-300"
                  }`}>
                  {worker.available ? "Available" : "Unavailable"}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(worker._id)}
                  className="p-2 bg-teal-900/50 text-teal-400 hover:bg-teal-900 rounded-md transition-colors"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleRemove(worker._id)}
                  className="p-2 bg-red-900/50 text-red-400 hover:bg-red-900 rounded-md transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            {/* Worker Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-400 text-xs">Phone</p>
                <p className="text-white">{worker.phone}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">Department</p>
                <p className="text-white capitalize">{worker.department}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">Location</p>
                <p className="text-white">{worker.location || "Not specified"}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">Shift</p>
                <p className="text-white capitalize">{worker.shift}</p>
              </div>
              <div className="col-span-2">
                <p className="text-gray-400 text-xs">Emergency Responder</p>
                <p className="text-white">{worker.emergencyResponder ? "Yes" : "No"}</p>
              </div>
            </div>
          </div>
        ))}
      </div>


      {/* Edit Modal */}
      {isEditModalOpen && selectedWorker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 text-white text-center">Edit Worker</h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                {/* Personal Info */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300">First Name *</label>
                    <input
                      type="text"
                      value={selectedWorker.firstName}
                      onChange={(e) => setSelectedWorker({ ...selectedWorker, firstName: e.target.value })}
                      required
                      className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300">Last Name</label>
                    <input
                      type="text"
                      value={selectedWorker.lastName || ""}
                      onChange={(e) => setSelectedWorker({ ...selectedWorker, lastName: e.target.value })}
                      className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300">Email *</label>
                  <input
                    type="email"
                    value={selectedWorker.email}
                    onChange={(e) => setSelectedWorker({ ...selectedWorker, email: e.target.value })}
                    required
                    className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300">Phone *</label>
                  <input
                    type="tel"
                    value={selectedWorker.phone}
                    onChange={(e) => setSelectedWorker({ ...selectedWorker, phone: e.target.value })}
                    required
                    className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-300">Age *</label>
                    <input
                      type="number"
                      value={selectedWorker.age}
                      onChange={(e) => setSelectedWorker({ ...selectedWorker, age: e.target.value })}
                      required
                      className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300">Gender *</label>
                    <select
                      value={selectedWorker.gender}
                      onChange={(e) => setSelectedWorker({ ...selectedWorker, gender: e.target.value })}
                      required
                      className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300">Department *</label>
                  <select
                    value={selectedWorker.department}
                    onChange={(e) => setSelectedWorker({ ...selectedWorker, department: e.target.value })}
                    required
                    className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">Select Department</option>
                    <option value="cleaning">Cleaning</option>
                    <option value="spill">Spill</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300">Shift *</label>
                  <select
                    value={selectedWorker.shift}
                    onChange={(e) => setSelectedWorker({ ...selectedWorker, shift: e.target.value })}
                    required
                    className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">Select Shift</option>
                    <option value="morning">Morning</option>
                    <option value="evening">Evening</option>
                    <option value="night">Night</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300">Location *</label>
                  <input
                    type="text"
                    value={selectedWorker.location || ""}
                    onChange={(e) => setSelectedWorker({ ...selectedWorker, location: e.target.value })}
                    placeholder="Enter location"
                    required
                    className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300">Start Date</label>
                  <input
                    type="date"
                    value={selectedWorker.startDate ? selectedWorker.startDate.split("T")[0] : ""}
                    onChange={(e) => setSelectedWorker({ ...selectedWorker, startDate: e.target.value })}
                    className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300">Additional Details</label>
                  <textarea
                    value={selectedWorker.additionalDetails || ""}
                    onChange={(e) => setSelectedWorker({ ...selectedWorker, additionalDetails: e.target.value })}
                    rows={3}
                    placeholder="Any additional details..."
                    className="w-full bg-gray-700 text-white rounded-md p-2 mt-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Emergency Responder</label>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedWorker({ ...selectedWorker, emergencyResponder: !selectedWorker.emergencyResponder })
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                      selectedWorker.emergencyResponder ? "bg-teal-600" : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        selectedWorker.emergencyResponder ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                  <span className={`ml-3 text-sm font-medium ${selectedWorker.emergencyResponder ? "text-teal-400" : "text-gray-400"}`}>
                    {selectedWorker.emergencyResponder ? "Yes" : "No"}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Availability</label>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedWorker({ ...selectedWorker, available: !selectedWorker.available })
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${
                      selectedWorker.available ? "bg-green-600" : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        selectedWorker.available ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                  <span className={`ml-3 text-sm font-medium ${selectedWorker.available ? "text-green-400" : "text-red-400"}`}>
                    {selectedWorker.available ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="bg-gray-600 hover:bg-gray-500 text-white py-2 px-4 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-purple-700 hover:bg-purple-600 text-white py-2 px-4 rounded-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Add Worker Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="relative w-full max-w-4xl max-h-[95vh] overflow-y-auto rounded-lg shadow-2xl">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 z-10 bg-gray-700 hover:bg-gray-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold"
              aria-label="Close"
            >
              ×
            </button>
            <Workerform onSuccess={() => { setIsAddModalOpen(false); fetchWorkers(); }} />
          </div>
        </div>
      )}
    </div>
  );
};

export default DisplayAllWorkers;
