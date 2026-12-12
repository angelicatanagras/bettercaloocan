import Section from '../ui/Section';
import { Heading } from '../ui/Heading';
import { Text } from '../ui/Text';
import { Link } from 'react-router';

interface Official {
  role: string;
  name: string;
}

const OFFICIALS: Official[] = [
  { role: 'City Mayor', name: 'Along Rigor Malapitan' },
  { role: 'City Vice Mayor', name: 'Anna Karina Teh-Limsico' },
  { role: 'Sangguniang Panlungsod', name: '24 Elected Councilors' },
];

export default function LeadershipSection() {
  return (
    <Section tint="gray" divider>
      <p className="font-heading text-xs font-semibold uppercase tracking-widest text-primary-500 mb-2">
        05 &mdash; Leadership
      </p>
      <Heading level={2}>City Leadership</Heading>

      <div className="grid grid-cols-1 divide-y divide-gray-200 border-y border-gray-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {OFFICIALS.map(official => (
          <Link
            key={official.role}
            to="/government/departments/executive"
            className="block px-1 py-5 transition-colors hover:bg-primary-50/60 sm:px-6"
          >
            <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              {official.role}
            </div>
            <div className="mt-1 font-heading text-lg font-bold text-gray-900">
              {official.name}
            </div>
          </Link>
        ))}
      </div>

      <Text className="mt-4 text-sm text-gray-500">
        Term 2025&ndash;2028.{' '}
        <Link
          to="/government/departments"
          className="underline hover:text-primary-600"
        >
          See all departments
        </Link>
      </Text>
    </Section>
  );
}
