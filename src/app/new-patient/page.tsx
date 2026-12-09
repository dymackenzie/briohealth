import { Bud } from '@/components/brand/Bud'
import { NewPatientForm } from '@/components/forms/NewPatientForm'
import { PageHero } from '@/components/layout/PageHero'
import { Accordion } from '@/components/ui/Accordion'
import { Reveal } from '@/components/ui/Reveal'
import { RiseWords } from '@/components/ui/Words'
import { faqsFor } from '@/lib/content/faqs'
import { pages } from '@/lib/content/pages'
import { buildMetadata } from '@/lib/seo'
import { getSiteSettings } from '@/lib/wp/queries'
import { renderContent } from '@/lib/wp/renderContent'

export const revalidate = 3600

export const metadata = buildMetadata({
  title: 'New Patient',
  description: 'How to book your first appointment with Brio Health in Richmond, BC: the welcome video, the three questions and the steps.',
  path: '/new-patient',
})

/**
 * The live Book Now page: welcome video, the booking steps, the three
 * statements that gate "Get Started", the booking FAQs. The video is a
 * normal player, not autoplaying. The video, steps and form in one
 * column at 1-7, the FAQs beside them at 8-12 from lg; no tide field; the
 * page's one bud sits in the hero's open right side.
 */
export default async function NewPatientPage() {
  const settings = await getSiteSettings()
  const page = pages.newPatient

  return (
    <main id="main">
      <PageHero title={page.title} bud={<Bud size="medium" colour="teal" hideBelow={false} className="top-12 right-[5%] md:right-[12%]" />} />

      <div className="container-x pb-[var(--section-y)] grid-12 gap-y-16 lg:gap-x-7">
        <div className="col-span-12 max-w-[68ch] lg:col-span-7">
          <Reveal>
            <video controls preload="metadata" width={1280} height={720} className="w-full rounded-brand bg-grey" aria-label="Welcome to Brio Health">
              <source src={page.videoUrl} type="video/mp4" />
            </video>
          </Reveal>

          <Reveal variant="parts" className="mt-10">
            <RiseWords as="h2" className="text-h2" text={page.introHeading} />
            <div className="follow prose-post prose-page mt-6">{renderContent(page.intro)}</div>
          </Reveal>

          <Reveal delay={120} className="mt-12">
            <NewPatientForm
              bookingUrl={settings.bookingUrl}
              statements={page.statements}
              heading={page.statementsHeading}
              returningLabel={page.returningLabel}
            />
          </Reveal>
        </div>

        <Reveal variant="parts" className="col-span-12 max-w-[68ch] lg:col-span-5 lg:col-start-8">
          <RiseWords as="h2" className="text-h2" text={page.faqHeading} />
          <div className="follow mt-6">
            <Accordion items={faqsFor('booking').map(({ question, answer }) => ({ question, answer }))} />
          </div>
        </Reveal>
      </div>
    </main>
  )
}
