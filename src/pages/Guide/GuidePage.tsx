import {useEffect, useState} from 'react';
import {ArrowRight, BookOpen, CheckCircle2, ChevronDown, Compass, Layers3, Play, Workflow} from 'lucide-react';
import {TOUR_QUERY_PARAM, TourMenu} from '../../tour';
import './guide.css';

type SectionId = 'introduction' | 'getting-started' | 'pipeline' | 'algorithms' | 'animations' | 'recipes';

const sections: {id: SectionId; number: string; label: string}[] = [
  {id: 'introduction', number: '01', label: 'Introduction'},
  {id: 'getting-started', number: '02', label: 'Getting started'},
  {id: 'pipeline', number: '03', label: 'Building a pipeline'},
  {id: 'algorithms', number: '04', label: 'Algorithms'},
  {id: 'animations', number: '05', label: 'Animations'},
  {id: 'recipes', number: '06', label: 'Recipes'},
];

function GuideCard({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="guide-card" id={number}>
      <div className="guide-card-heading">
        <span>{number}</span>
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Step({number, title, children}: {number: string; title: string; children: React.ReactNode}) {
  return (
    <div className="guide-step">
      <span className="guide-step-number">{number}</span>
      <div>
        <h4>{title}</h4>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function GuidePage() {
  const [activeSection, setActiveSection] = useState<SectionId>('introduction');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [tourMenuOpen, setTourMenuOpen] = useState(false);

  // The tour spotlights the real Workbench, so picking a topic opens app.html with that tour.
  function launchTour(tourId: string) {
    window.location.assign(`app.html?${TOUR_QUERY_PARAM}=${encodeURIComponent(tourId)}`);
  }

  function navigateTo(id: SectionId) {
    setActiveSection(id);
    document.getElementById(`guide-${id}`)?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topId = visible[0]?.target.id?.replace(/^guide-/, '') as SectionId | undefined;
        if (topId) setActiveSection(topId);
      },
      {rootMargin: '-20% 0px -60% 0px', threshold: 0},
    );

    for (const s of sections) {
      const el = document.getElementById(`guide-${s.id}`);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <main className="guide-page">
      {/* Subtle Notion-style TOC centered vertically on the left, no card */}
      <aside className="guide-toc" aria-label="Guide chapters">
        {sections.map(({id, label}) => (
          <button
            key={id}
            type="button"
            className={`guide-toc-item ${activeSection === id ? 'active' : ''}`}
            onClick={() => navigateTo(id)}
          >
            <span className="guide-toc-bar" />
            <span>{label}</span>
          </button>
        ))}
      </aside>

      <div className="guide-container">
        <header className="guide-page-header">
          <div>
            <div className="guide-eyebrow">
              DOCUMENTATION <span>•</span> USER GUIDE
            </div>
            <h1>Application Guide</h1>
            <p>Learn how to build transformation pipelines, explore algorithms and understand every execution step.</p>
          </div>
          <div className="guide-header-meta">
            <BookOpen size={17} />
            <span>6 chapters</span>
          </div>
        </header>

        <div className="guide-content">
          <section className="guide-welcome" id="guide-introduction">
            <div className="guide-welcome-copy">
              <span className="guide-eyebrow">WELCOME TO CIPHERFLOW</span>
              <h2>Make every transformation visible.</h2>
              <p>
                CipherFlow is an educational workbench for chaining text transformations and cryptographic operations.
                Instead of showing only the final result, it lets you inspect how each operation changes your data.
              </p>
              <div className="guide-welcome-actions">
                <button type="button" onClick={() => navigateTo('getting-started')} className="guide-primary-button">
                  Start learning <ArrowRight size={15} />
                </button>
                <button type="button" onClick={() => setTourMenuOpen(true)} className="guide-secondary-button">
                  <Compass size={15} /> Launch interactive guide
                </button>
                <span>Beginner friendly · 5–10 min</span>
              </div>
            </div>
            <div className="guide-preview" aria-label="Illustration of a transformation pipeline">
              <div className="guide-preview-label">EXAMPLE PIPELINE</div>
              <div className="guide-preview-node">
                <span>01</span>
                <div>
                  <strong>Caesar Cipher</strong>
                  <small>Shift +3</small>
                </div>
                <CheckCircle2 size={16} />
              </div>
              <div className="guide-preview-connector"></div>
              <div className="guide-preview-node">
                <span>02</span>
                <div>
                  <strong>Base64</strong>
                  <small>Encode</small>
                </div>
                <CheckCircle2 size={16} />
              </div>
              <div className="guide-preview-output">
                <span>OUTPUT</span>
                <code>S0hPT1IgT0RF</code>
              </div>
            </div>
          </section>

          <div className="guide-section-intro" id="guide-getting-started">
            <span className="guide-section-kicker">01 / FIRST STEPS</span>
            <h2>Getting started</h2>
            <p>Start with the Workbench: enter text, add operations and inspect the output.</p>
          </div>
          <GuideCard number="A" title="Your first transformation" description="A simple workflow from input to output.">
            <div className="guide-steps">
              <Step number="1" title="Enter your input">
                Type or paste text in the Input panel. The character and byte counters help you inspect the data size.
              </Step>
              <Step number="2" title="Add an operation">
                Drag an operation from the retractable <b>Operations</b> sidebar onto the pipeline, or click <b>+</b> to
                append it.
              </Step>
              <Step number="3" title="Configure the operation">
                Adjust its parameters directly in the operation card. The pipeline updates as you change them.
              </Step>
              <Step number="4" title="Inspect the result">
                Use the Animation Stage to follow the transformation, then review the final output panel.
              </Step>
            </div>
          </GuideCard>

          <div className="guide-section-intro" id="guide-pipeline">
            <span className="guide-section-kicker">02 / COMPOSITION</span>
            <h2>Building a pipeline</h2>
            <p>
              A recipe is an ordered sequence of operations. CipherFlow executes enabled operations from left to right.
            </p>
          </div>
          <GuideCard
            number="B"
            title="Working with operation cards"
            description="Control the order and behavior of each step."
          >
            <div className="guide-feature-grid">
              <div>
                <Workflow />
                <strong>Drag &amp; drop operations</strong>
                <p>
                  Drag an algorithm from the sidebar onto the pipeline or between existing cards to insert it there.
                </p>
              </div>
              <div>
                <ChevronDown />
                <strong>Reorder steps</strong>
                <p>Drag operation cards directly to change their position, or use the arrow controls.</p>
              </div>
              <div>
                <CheckCircle2 />
                <strong>Enable or disable</strong>
                <p>Toggle a step to include or exclude it from execution.</p>
              </div>
              <div>
                <Layers3 />
                <strong>Retractable sidebar</strong>
                <p>Collapse the left Library sidebar into a compact rail whenever you want more room for the stage.</p>
              </div>
            </div>
            <div className="guide-note">
              <strong>Tip</strong>
              <span>Operation order matters: changing the sequence can change the final output.</span>
            </div>
          </GuideCard>

          <div className="guide-section-intro" id="guide-algorithms">
            <span className="guide-section-kicker">03 / OPERATIONS</span>
            <h2>Available algorithms</h2>
            <p>Each algorithm has its own parameters and visual explanation.</p>
          </div>
          <GuideCard
            number="C"
            title="Built-in operations"
            description="The current set of transformations included in CipherFlow."
          >
            <div className="guide-algorithm-list">
              <div>
                <span className="guide-algo-symbol">Ca</span>
                <div>
                  <strong>Caesar Cipher</strong>
                  <p>Shifts letters through the alphabet using a configurable offset.</p>
                </div>
                <span className="guide-category">Cipher</span>
              </div>
              <div>
                <span className="guide-algo-symbol">13</span>
                <div>
                  <strong>ROT13</strong>
                  <p>Caesar shift of 13: the same operation encrypts and decrypts.</p>
                </div>
                <span className="guide-category">Cipher</span>
              </div>
              <div>
                <span className="guide-algo-symbol">Vi</span>
                <div>
                  <strong>Vigenère Cipher</strong>
                  <p>Shifts each letter by the matching letter of a repeating keyword.</p>
                </div>
                <span className="guide-category">Cipher</span>
              </div>
              <div>
                <span className="guide-algo-symbol">Az</span>
                <div>
                  <strong>Atbash</strong>
                  <p>Replaces each letter with its mirror in the alphabet (A↔Z).</p>
                </div>
                <span className="guide-category">Cipher</span>
              </div>
              <div>
                <span className="guide-algo-symbol">64</span>
                <div>
                  <strong>Base64</strong>
                  <p>Encodes text into Base64 or decodes Base64 back into text.</p>
                </div>
                <span className="guide-category">Encoding</span>
              </div>
              <div>
                <span className="guide-algo-symbol">0x</span>
                <div>
                  <strong>Hex</strong>
                  <p>Writes each byte as two hexadecimal digits, or decodes them.</p>
                </div>
                <span className="guide-category">Encoding</span>
              </div>
              <div>
                <span className="guide-algo-symbol">01</span>
                <div>
                  <strong>Binary</strong>
                  <p>Writes each byte as 8 bits, or decodes them.</p>
                </div>
                <span className="guide-category">Encoding</span>
              </div>
              <div>
                <span className="guide-algo-symbol">%</span>
                <div>
                  <strong>URL Encode</strong>
                  <p>Percent-encodes characters that are not safe in a URL, or decodes them.</p>
                </div>
                <span className="guide-category">Encoding</span>
              </div>
              <div>
                <span className="guide-algo-symbol">⊕</span>
                <div>
                  <strong>XOR Cipher</strong>
                  <p>Applies a bitwise XOR operation using a configurable key.</p>
                </div>
                <span className="guide-category">Bitwise</span>
              </div>
              <div>
                <span className="guide-algo-symbol">↔</span>
                <div>
                  <strong>Reverse Text</strong>
                  <p>Reverses character order, with optional case swapping.</p>
                </div>
                <span className="guide-category">Text</span>
              </div>
              <div>
                <span className="guide-algo-symbol">#</span>
                <div>
                  <strong>SHA-256</strong>
                  <p>Computes a one-way 256-bit fingerprint of the text.</p>
                </div>
                <span className="guide-category">Hash</span>
              </div>
            </div>
          </GuideCard>

          <div className="guide-section-intro" id="guide-animations">
            <span className="guide-section-kicker">04 / EXECUTION</span>
            <h2>Understanding animations</h2>
            <p>Animations expose the intermediate states generated by each algorithm.</p>
          </div>
          <GuideCard
            number="D"
            title="Explore each execution stage"
            description="Navigate the frames and understand the transformation logic."
          >
            <div className="guide-steps">
              <Step number="01" title="Select a stage">
                Choose an operation in the Recipe panel to inspect its animation.
              </Step>
              <Step number="02" title="Navigate frames">
                Use Previous stage and Next stage, or the playback controls, to move through the explanation.
              </Step>
              <Step number="03" title="Change playback speed">
                Select a speed that makes the transformation easier to follow.
              </Step>
              <Step number="04" title="Compare intermediate data">
                Observe the input and output of the selected stage to understand what changed.
              </Step>
            </div>
          </GuideCard>

          <div className="guide-section-intro" id="guide-recipes">
            <span className="guide-section-kicker">05 / REUSE</span>
            <h2>Managing recipes</h2>
            <p>Save useful operation chains and reuse them later.</p>
          </div>
          <GuideCard
            number="E"
            title="Save and load a recipe"
            description="Keep reusable chains in the Recipes sidebar section."
          >
            <div className="guide-steps">
              <Step number="1" title="Prepare your pipeline">
                Add and configure the operations you want to reuse.
              </Step>
              <Step number="2" title="Save as Recipe">
                Choose Save as Recipe and provide a name and optional description. It appears in the <b>Recipes</b>{' '}
                section of the sidebar.
              </Step>
              <Step number="3" title="Choose Replace or Add mode">
                Use the <b>Replace / Add</b> toggle in the Recipes sidebar: <b>Replace</b> swaps your current pipeline
                and input, while <b>Add</b> inserts the recipe&apos;s steps into your existing chain.
              </Step>
              <Step number="4" title="Click or drag a recipe">
                Click a recipe to load it, or drag it onto a specific card in the pipeline to place its steps right at
                that position.
              </Step>
            </div>
          </GuideCard>

          <section className="guide-faq">
            <span className="guide-section-kicker">QUICK HELP</span>
            <h2>Frequently asked questions</h2>
            {[
              [
                'Does CipherFlow send my input to a server?',
                'The current Workbench processes transformations in the browser. Saved custom recipes are stored in your browser local storage.',
              ],
              [
                'Why does changing the order affect the output?',
                'Each operation receives the previous operation’s output. A different order therefore changes the data passed to each step.',
              ],
              [
                'Can I use a recipe for decoding?',
                'Use the Decrypt control when the selected algorithms support inverse parameters. The result depends on the operations and their configuration.',
              ],
            ].map(([question, answer], index) => (
              <div className="guide-faq-item" key={question}>
                <button
                  type="button"
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  aria-expanded={expandedFaq === index}
                >
                  <span>{question}</span>
                  <ChevronDown size={16} className={expandedFaq === index ? 'rotated' : ''} />
                </button>
                {expandedFaq === index && <p>{answer}</p>}
              </div>
            ))}
          </section>

          {/* End of guide CTA: Go to the Workbench */}
          <section className="guide-end-cta">
            <div>
              <span className="guide-section-kicker">READY TO EXPERIMENT</span>
              <h2>Try it in the Workbench</h2>
              <p>Build your first recipe and watch every transformation step come to life.</p>
            </div>
            <div className="guide-end-cta-actions">
              <a href="app.html" className="guide-primary-button guide-cta-link">
                <Play size={14} />
                <span>Go to the Workbench</span>
                <ArrowRight size={15} />
              </a>
              <button
                type="button"
                className="guide-back-top"
                onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
              >
                Back to top
              </button>
            </div>
          </section>
        </div>
      </div>

      <TourMenu
        open={tourMenuOpen}
        onClose={() => setTourMenuOpen(false)}
        onSelect={launchTour}
        footnote="Your choice opens the Workbench with a step-by-step tour. Press Esc at any time to leave it."
      />
    </main>
  );
}
