import { useNavigate } from 'react-router-dom';

const DocumentFeatureCard = ({ title, api, description, action, docId }) => {
  const navigate = useNavigate();

  const routeMap = {
    'View PDF': '/view-all',
    'Convert File': '/convert',
    'Manage PDFs': '/merge-split',
    'Start Signing': '/sign',
    'Generate Doc': '/generate',
    'View History': docId ? `/versions/${docId}` : null,
    Collaborate: '/collaborate',
    'Capture File': '/capture',
    Upload: '/upload',
  };

  const handleClick = () => {
    const route = routeMap[action];
    if (!route) {
      alert('Please select a document first');
      return;
    }
    navigate(route);
  };

  return (

    <div className="flex flex-col justify-between h-full bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4 lg:p-5 shadow-sm hover:shadow-md transition-all duration-200 min-h-[160px] sm:min-h-[180px] lg:min-h-[200px] xl:min-h-[220px]">
      <div className="flex-1">
        <h4 className="text-sm sm:text-base lg:text-lg xl:text-xl font-bold text-gray-700 mb-2 sm:mb-3 leading-tight break-words">{title}</h4>
        <p className="text-xs sm:text-sm text-gray-500 mb-1 sm:mb-2 break-words"><strong>API:</strong> {api}</p>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed break-words">{description}</p>

      </div>
      <button
        onClick={handleClick}
        className="mt-3 sm:mt-4 px-3 py-2 sm:px-4 sm:py-2 lg:px-5 lg:py-2 bg-blue-600 text-white text-xs sm:text-sm lg:text-base rounded hover:bg-blue-700 transition-all duration-200 w-full text-center whitespace-nowrap overflow-hidden text-ellipsis"
      >
        {action}
      </button>
    </div>
  );
};

export default DocumentFeatureCard;
