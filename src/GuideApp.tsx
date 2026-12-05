import {SiteHeader} from './components/SiteHeader';
import {GuidePage} from './pages/Guide/GuidePage';

export default function GuideApp() {
  return (
    <div className="flex min-h-screen flex-col bg-ctp-mantle text-ctp-text">
      <SiteHeader active="guide" />
      <GuidePage />
    </div>
  );
}
