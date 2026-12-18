import { Container } from '@/common/components/customer-ui/Container';
import { Heading } from '@/common/components/customer-ui/Heading';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface SectionProps {
  title: string;
  id?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Section({ title, id, action, className, children }: SectionProps) {
  return (
    <Container as="section" id={id} size="container" className={cn('reveal text-white', className)}>
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <Heading as="h2" className="text-xl">
          {title}
        </Heading>
        {action}
      </div>
      {children}
    </Container>
  );
}
