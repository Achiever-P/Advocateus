// src/components/AllPDFViewer.jsx
import { useEffect, useState } from 'react';
import {
  getDocumentSignedUrl,
  listDocuments,
} from '../services/documentService';

export default function AllPDFViewer() {
  const [docs, setDocs] = useState([]);
  const [error, setError] = useState('');
  const [sdkReady, setSdkReady] = useState(false);

  // 1️⃣ Fetch all docs + signed URLs
  useEffect(() => {
    (async () => {
      try {
        const list = await listDocuments(); // raw documents
        console.log('[DEBUG] listDocuments returned:', list);

        const withUrls = await Promise.all(
          list.map(async (d) => ({
            _id: d._id,
            title: d.title,
            url: await getDocumentSignedUrl(d._id),
          }))
        );
        console.log('[DEBUG] docsWithUrls:', withUrls);
        setDocs(withUrls.filter((d) => !!d.url)); // drop any that failed
      } catch (e) {
        console.error('Failed to load documents:', e);
        setError('Could not load documents.');
      }
    })();
  }, []);

  // 2️⃣ Detect when the Adobe Embed SDK is ready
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

  // 3️⃣ Embed *all* once we have docs + SDK
  useEffect(() => {
    if (!sdkReady || docs.length === 0) return;

    docs.forEach((doc) => {
      const divId = `adobe-dc-view-${doc._id}`;
      const container = document.getElementById(divId);

      console.log('[DEBUG] embedding for', divId, 'container:', container);

      // only embed if the container is there and still empty
      if (container && container.childElementCount === 0) {
        new window.AdobeDC.View({
          clientId: '936e936c9b8248fab5adf369a49867d9',
          divId,
        }).previewFile(
          {
            content: { location: { url: doc.url } },
            metaData: { fileName: doc.title },
          },
          { embedMode: 'IN_LINE', showAnnotationTools: true }
        );
      }
    });
  }, [sdkReady, docs]);

  if (error) {
    return <p className="text-red-500 text-center mt-10">{error}</p>;
  }
  if (docs.length === 0) {
    return <p className="text-center mt-10">Loading documents…</p>;
  }

  // 4️⃣ Render one container per doc
  return (
    <div className="p-6 space-y-12">
      {docs.map((doc) => (
        <div
          key={doc._id}
          className="border rounded-lg shadow-lg overflow-hidden"
        >
          <h3 className="text-lg font-semibold bg-gray-100 px-4 py-2">
            {doc.title}
          </h3>
          <div
            id={`adobe-dc-view-${doc._id}`}
            style={{ height: '500px', width: '100%' }}
          />
        </div>
      ))}
    </div>
  );
}
