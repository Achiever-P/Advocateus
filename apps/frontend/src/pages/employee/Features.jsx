import FeatureCard from '../components/FeatureCard';

const features = [
  {
    title: 'PDF Viewing & Collaboration',
    api: 'PDF Embed API',
    description:
      'Allows clients/lawyers to view PDFs in-browser with annotations.',
  },
  {
    title: 'PDF Generation from .docx/.ppt/.xlsx',
    api: 'PDF Services API',
    description: 'Convert Word/Excel/PowerPoint to PDFs easily.',
  },
  {
    title: 'PDF Merge/Split/Compress',
    api: 'PDF Services API',
    description: 'Combine multiple files or split existing ones.',
  },
  {
    title: 'E-signatures',
    api: 'Adobe Acrobat Sign API',
    description: 'Add legally valid e-signs and track signatures.',
  },
  {
    title: 'Document Auto Generation',
    api: 'Document Generation API',
    description: 'Use templates to auto-generate docs with JSON data.',
  },
];

const Features = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-wrap gap-6 justify-center">
      {features.map((f, index) => (
        <FeatureCard
          key={index}
          title={f.title}
          api={f.api}
          description={f.description}
        />
      ))}
    </div>
  );
};

export default Features;
