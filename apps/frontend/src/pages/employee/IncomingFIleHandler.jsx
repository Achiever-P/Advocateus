// components/IncomingFileHandler.jsx
import axios from 'axios';
import { useEffect, useState } from 'react';
import FolderPickerModal from '../components/FolderPickerModal';

export default function IncomingFileHandler() {
  const [incomingFile, setIncomingFile] = useState(null);
  const [folders] = useState(['Legal Docs', 'Invoices', 'Evidence']);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    async function simulateIncoming() {
      const res = await axios.get('/mock-file'); // your webhook/fake endpoint
      setIncomingFile(res.data.file);
      setShowModal(true);
    }
    simulateIncoming();
  }, []);

  const handleSelect = async (folderName) => {
    await axios.post('/document/save-to-folder', {
      fileName: incomingFile,
      folderName,
    });
    setShowModal(false);
  };

  return (
    <FolderPickerModal
      isOpen={showModal}
      fileName={incomingFile}
      folders={folders}
      onSelect={handleSelect}
      onClose={() => setShowModal(false)}
    />
  );
}
