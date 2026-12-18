import { site } from '@/common/data/site';
import { socialProfiles } from '@/common/data/social';
import { Container } from '../customer-ui/Container';
import { FooterCat } from './cat/FooterCat';

const Footer = () => {
  return (
    <footer className="mt-auto overflow-hidden text-white">
      <Container size="container">
        <FooterCat />
      </Container>
      <Container
        size="container"
        className="flex flex-col items-end justify-between gap-2 pt-4 pb-5 sm:flex-row-reverse sm:items-center"
      >
        <div className="flex flex-wrap justify-center gap-1">
          {socialProfiles.map(({ id, name, icon, url }) => (
            <a
              key={id}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={name}
              className="hover:bg-surface hover:text-brand grid size-10 place-items-center rounded-md transition-colors"
            >
              {icon}
            </a>
          ))}
        </div>
        <span className="text-sm text-gray-400">
          &copy; {new Date().getFullYear()} {site.name}
        </span>
      </Container>
    </footer>
  );
};

export default Footer;
