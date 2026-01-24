// DocumentPage.jsx
import CommentsSection from '../components/CommentsSection';
import RealTimeEditor from '../components/RealTimeEditor';

const DocumentPage = ({ match }) => {
  const { documentId } = match.params;

  return (
    <div className="container mx-auto py-6">
      <RealTimeEditor documentId={documentId} />
      <CommentsSection documentId={documentId} />
    </div>
  );
};

export default DocumentPage;
