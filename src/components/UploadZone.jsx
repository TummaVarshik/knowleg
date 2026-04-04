import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { uploadDocuments } from '../utils/api';
import toast from 'react-hot-toast';

export default function UploadZone({ onUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(async acceptedFiles => {
    if (!acceptedFiles.length) return;
    setUploading(true);
    setProgress(0);
    const formData = new FormData();
    acceptedFiles.forEach(f => formData.append('documents', f));
    try {
      const { data } = await uploadDocuments(formData, setProgress);
      toast.success(data.message);
      onUploaded && onUploaded(data.documents);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [onUploaded]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'] },
    maxFiles: 10,
    maxSize: 10 * 1024 * 1024,
  });

  return (
    <div className={`upload-zone ${isDragActive ? 'drag-active' : ''} ${uploading ? 'uploading' : ''}`} {...getRootProps()}>
      <input {...getInputProps()} />
      <div className="upload-icon">
        {uploading ? (
          <div className="upload-spinner" />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 16V8m0 0L9 11m3-3 3 3M20 16.5A4.5 4.5 0 0 0 15.5 12H14a6 6 0 1 0-11.8 1.5"/>
          </svg>
        )}
      </div>
      {uploading ? (
        <div>
          <p className="upload-text">Ingesting documents… {progress}%</p>
          <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
        </div>
      ) : (
        <>
          <p className="upload-text">
            {isDragActive ? 'Drop files here' : 'Drag & drop PDFs or TXT files'}
          </p>
          <p className="upload-hint">or click to browse · up to 10 files · 10MB each</p>
        </>
      )}
    </div>
  );
}
