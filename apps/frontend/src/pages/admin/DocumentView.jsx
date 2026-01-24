// src/components/AllPDFViewer.jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import documentService from '../../services/client/documentService';

export default function DocumentViewById() {
  const { id: docId } = useParams();
  const [doc, setDoc] = useState(null);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [sdkReady, setSdkReady] = useState(false);

  // Detect when the Adobe Embed SDK is ready
  useEffect(() => {
    if (window.AdobeDC) {
      setSdkReady(true);
    } else {
      const handler = () => setSdkReady(true);
      document.addEventListener('adobe_dc_view_sdk.ready', handler);
      return () =>
        document.removeEventListener('adobe_dc_view_sdk.ready', handler);
    }
  }, []);

  // Fetch document metadata and signed URL by ID from URL param
  useEffect(() => {
    if (!docId) return;
    setError('');
    setDoc(null);
    setUrl('');
    (async () => {
      try {
        const { data } = await documentService.getDocumentById(docId);
        setDoc(data.document);
        const urlRes = await documentService.getDownloadUrl(docId);
        setUrl(urlRes.data.url);
      } catch (e) {
        setError(
          'Could not load document. ' + (e?.response?.data?.error || e.message)
        );
      }
    })();
  }, [docId]);

  // Embed PDF when SDK and URL are ready
  useEffect(() => {
    if (!sdkReady || !url || !doc) return;
    const divId = `adobe-dc-view-single`;
    const container = document.getElementById(divId);
    if (container && container.childElementCount === 0) {
      new window.AdobeDC.View({
        clientId: '936e936c9b8248fab5adf369a49867d9',
        divId,
      }).previewFile(
        {
          content: { location: { url } },
          metaData: { fileName: doc.title },
        },
        { embedMode: 'IN_LINE', showAnnotationTools: true }
      );
    }
  }, [sdkReady, url, doc]);

  return (
    <div className="p-6 space-y-6">
      {error && <p className="text-red-500">{error}</p>}
      {doc && (
        <div className="border rounded-lg shadow-lg overflow-hidden mt-4">
          <h3 className="text-lg font-semibold bg-gray-100 px-4 py-2">
            {doc.title}
          </h3>
          <div
            id="adobe-dc-view-single"
            style={{ height: '500px', width: '100%' }}
          />
          {/* TEMP: Show iframe for signed URL debug */}
          {url && (
            <div style={{ marginTop: 24 }}>
              <h4>Debug: PDF in iframe below (should render if CORS is OK)</h4>
              <iframe
                src={url}
                width="100%"
                height="500px"
                title="PDF Debug Iframe"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
