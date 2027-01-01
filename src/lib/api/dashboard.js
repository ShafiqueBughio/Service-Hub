import api from "@/lib/api/client";
import { buildJobFormData, buildPlaceBidFormData } from "./buildFormData";


export const createJob = async (payload) => {
  const formData = buildJobFormData(payload);
  const response = await api.post("/job/create", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getMyJobs = async ({ tab } = {}) => {
  const params = {};
  if (tab) params.tab = tab;
  const response = await api.get("/job/my-jobs", { params });
  return response.data;
};

export const getJobById = async (id) => {
  const response = await api.get(`/job/${id}`);
  return response.data;
};

export const deleteJobById = async (id) => {
  const response = await api.delete(`/job/${id}`);
  return response.data;
};

export const editJobById = async (id, payload) => {
  const formData = buildJobFormData(payload);
  const response = await api.patch(`/job/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getLatestJobs_Contractor = async (params = {}) => {
  const response = await api.get('/job/list', { params });
  return response.data;
};

//place bid
export const placeBid = async (id, payload) => {
  const formData = buildPlaceBidFormData(payload);
  const response = await api.post(`/job/${id}/bid`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

//reject bid 
export const rejectBid = async(jobId,bidId,payload)=>{
  const response = await api.post(`/job/${jobId}/bid/${bidId}/reject`,payload);
  return response.data;
}

//Accept bid 
export const AcceptBid = async(jobId,bidId,payload)=>{
  const response = await api.post(`/job/${jobId}/bid/${bidId}/accept`,payload);
  return response.data;
}

export const markBidAsCompleted = async(jobId)=>{
  const response = await api.patch(`/job/${jobId}/mark-completed`)
  return response.data;
}

//get all bids for a job 
export const getAllBids = async (jobId)=>{
  const response = await api.get(`/job/${jobId}/bids`)
  return response.data;
}

//get Bids
export const getMybids = async ({ tab, type } = {}) => {
  const params = {};
  if (tab) params.tab = tab;
  if(type) params.type = type;
  const response = await api.get("/job/my-bids", { params });
  return response.data;
};


//give reviews
export const giveReview = async(payload,jobId)=>{
  const response = await api.post(`/job/${jobId}/review`,payload);
  return response.data;
}

// Service Request: contractor accepts an invited job
export const acceptServiceRequest = async (jobId, payload = {}) => {
  const response = await api.post(`/job/${jobId}/service-request/accept`, payload);
  return response.data;
};

// Service Request: contractor rejects (cancels) an invited job
export const rejectServiceRequest = async (jobId, payload = {}) => {
  const response = await api.post(`/job/${jobId}/service-request/reject`, payload);
  return response.data;
};

// Chat
export const getChatByJob = async (jobId) => {
  const response = await api.get(`/chat/by-job/${jobId}`);
  return response.data;
};

export const deleteChatById = async (chatId) => {
  const response = await api.delete(`/chat/${chatId}`);
  return response.data;
};

// Get My Reviews
export const getMyReviews = async (limit = 10, offset = 0) => {
  const response = await api.get(
    `/job/reviews?limit=${limit}&offset=${offset}`
  );
  return response.data;
};

// Analytics
export const getContractorAnalytics = async (params = {}) => {
  const response = await api.get("/analytics/contractor", { params });
  return response.data;
};

export { default as api } from "@/lib/api/client";


