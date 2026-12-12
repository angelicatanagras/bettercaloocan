import { useParams } from 'react-router';
import { Banner } from '@bettergov/kapwa/banner';
import Section from '../components/ui/Section';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import SEO from '../components/SEO';
import ServicesLanding from '../components/services/ServicesLanding';
import ServiceCategoryPage from '../components/services/ServiceCategoryPage';
import { serviceCategories, getCategoryIndexSync } from '../data/yamlLoader';

const Services: React.FC = () => {
  const { category } = useParams();

  if (!category) {
    return (
      <>
        <SEO
          title="Services"
          description={`All services provided by the ${import.meta.env.VITE_GOVERNMENT_NAME} government. Find what you need for citizenship, business, education, and more.`}
          keywords="government services, public services, local government, civic services"
        />
        <ServicesLanding />
      </>
    );
  }

  const categoryData = serviceCategories.categories.find(
    c => c.slug === category
  );

  if (!categoryData) {
    return (
      <Section className="p-3 mb-12">
        <Breadcrumbs className="mb-8" />
        <Banner
          type="error"
          title="Category not found"
          description="The category you are looking for does not exist."
          icon
        />
      </Section>
    );
  }

  return (
    <>
      <SEO
        title={categoryData.category}
        description={categoryData.description}
        keywords={`${categoryData.category}, government services, public services, local government`}
      />
      <ServiceCategoryPage
        category={categoryData}
        index={getCategoryIndexSync(category)}
      />
    </>
  );
};

export default Services;
