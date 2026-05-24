import api from './axios';

/** Fetch all resumes for the authenticated user */
export async function getResumes() {
  const { data } = await api.get('/api/resumes');
  return data;
}

/** Create a resume from JSON content */
export async function createResume(resumeData) {
  const { data } = await api.post('/api/resumes', resumeData);
  return data;
}

/** Upload a PDF resume via multipart form */
export async function uploadResumePdf(file) {
  const formData = new FormData();
  formData.append('resume', file);

  const { data } = await api.post('/api/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/** Update an existing resume */
export async function updateResume(id, updates) {
  const { data } = await api.patch(`/api/resumes/${id}`, updates);
  return data;
}

/** Delete a resume by ID */
export async function deleteResume(id) {
  await api.delete(`/api/resumes/${id}`);
}
