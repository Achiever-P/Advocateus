import axios from 'axios';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const API_BASE = process.env.REACT_APP_API_URL.replace(/\/+$/, '');
const PDFViewer = () => {
  const { docId } = useParams(); // /view/:docId → extracted from route
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadPDF = async () => {
      try {
        // ✅ Make sure your frontend .env points to ngrok or render
        const res = await axios.get(`${API_BASE}/documents/${docId}/view`);

        const adobeDCView = new window.AdobeDC.View({
          clientId: '936e936c9b8248fab5adf369a49867d9', // 🔐 Replace with your real Adobe Client ID
          divId: 'adobe-dc-view',
        });
        const { url } = res.data;
        console.log(
          'PDF API call →',
          `${process.env.REACT_APP_API_URL}/${docId}/view`
        );

        adobeDCView.previewFile(
          {
            content: { location: { url } },
            metaData: { fileName: 'Document.pdf' },
          },
          {
            embedMode: 'FULL_WINDOW',
            showAnnotationTools: true,
            enableFormFilling: true,
          }
        );
      } catch (err) {
        console.error('Adobe Preview Error:', err);
        setError('Failed to load PDF document.');
      }
    };

    if (window.AdobeDC) loadPDF();
    else {
      document.addEventListener('adobe_dc_view_sdk.ready', loadPDF);
    }
  }, [docId]);

  return (
    <div style={{ height: '100vh', width: '100%' }}>
      {error ? (
        <p className="text-red-500 text-center mt-10">{error}</p>
      ) : (
        <div id="adobe-dc-view"></div>
      )}
    </div>
  );
};

export default PDFViewer;
