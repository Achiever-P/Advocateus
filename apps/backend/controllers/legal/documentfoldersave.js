import { uploadToS3 } from '../middlewares/uploadS3.js';

export const saveToFolder = async (req, res) => {
  const { fileName, folderName } = req.body;
  const filePath = `/tmp/${fileName}`;
  const s3Key = `${folderName}/${fileName}`;

  try {
    const result = await uploadToS3(filePath, s3Key);
    res.status(200).json({ message: 'Uploaded', s3Url: result.Location });
  } catch (err) {
    res.status(500).json({ error: 'Upload failed' });
  }
};
