import { Link } from 'react-router-dom'
import {
  Building2,
  Construction,
  Droplets,
  Lightbulb,
  Trash2,
  Waves,
  type LucideIcon,
} from 'lucide-react'
import { primaryButton, staticCard } from '../components/ui'

const REPORTABLE: { title: string; text: string; icon: LucideIcon }[] = [
  { title: 'Road Damage', text: 'Potholes, broken roads, and damaged streets.', icon: Construction },
  { title: 'Garbage & Waste', text: 'Uncollected garbage and overflowing waste bins.', icon: Trash2 },
  { title: 'Water Leakage', text: 'Water pipe leaks and unnecessary water wastage.', icon: Droplets },
  { title: 'Broken Streetlights', text: 'Non-functional streetlights and dark public areas.', icon: Lightbulb },
  { title: 'Drainage Problems', text: 'Blocked drains and sewerage issues.', icon: Waves },
  { title: 'Public Infrastructure', text: 'Damaged sidewalks and other public facilities.', icon: Building2 },
]

const STEPS: { title: string; text: string }[] = [
  { title: 'Report an Issue', text: 'Submit a report with a description and photo.' },
  { title: 'Add Location', text: 'Identify where the problem exists.' },
  { title: 'Track Progress', text: 'Follow the status of your submitted report.' },
  { title: 'Stay Informed', text: 'Check updates as the report moves through the platform.' },
]

const VALUES: { title: string; text: string }[] = [
  { title: 'Community First', text: 'Every citizen deserves a voice.' },
  { title: 'Transparency', text: 'Make reported issues and their progress visible.' },
  { title: 'Accessibility', text: 'Keep reporting simple and easy to use.' },
  { title: 'Accountability', text: 'Encourage responsible attention to public problems.' },
  { title: 'Technology for Good', text: 'Use technology to create meaningful community impact.' },
]

export default function About() {
  return (
    <div className="space-y-12">
      <section className="space-y-4 py-6">
        <h1 className="text-3xl font-semibold md:text-5xl">About Street Issues</h1>
        <h2 className="text-xl font-semibold text-brand">Making Our Streets Better, One Report at a Time.</h2>
        <p className="max-w-2xl text-lg text-muted">
          City Issues is a community-driven civic-tech platform designed to make reporting local problems easier,
          more accessible, and more transparent. From damaged roads and overflowing garbage to water leakages and
          broken streetlights, we help citizens bring everyday neighborhood issues to attention.
        </p>
        <p className="max-w-2xl text-lg text-muted">
          We believe that improving our communities starts when people have a simple way to speak up and make local
          problems visible.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className={`${staticCard} space-y-3 p-6`}>
          <h2 className="text-2xl font-semibold">Our Mission</h2>
          <p>
            Our mission is to empower communities by providing a simple digital platform where citizens can report
            public issues, share their locations, and track the progress of submitted reports.
          </p>
          <p>
            We aim to encourage community participation, improve awareness, and promote accountability through
            technology.
          </p>
        </div>
        <div className={`${staticCard} space-y-3 p-6`}>
          <h2 className="text-2xl font-semibold">Our Vision</h2>
          <p>
            We envision communities where every citizen has a voice in improving their surroundings and where local
            problems are visible, documented, and easier to address.
          </p>
          <p>Our long-term vision is to help build smarter, cleaner, and more responsive communities.</p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">What Can You Report?</h2>
        <p>City Issues helps citizens highlight common public problems, including:</p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REPORTABLE.map(({ title, text, icon: Icon }) => (
            <li key={title} className={`${staticCard} flex gap-3 p-4`}>
              <Icon aria-hidden="true" className="mt-1 size-6 shrink-0 text-brand" />
              <p>
                <strong>{title}:</strong> {text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">How It Works</h2>
        <ol className="grid gap-4 sm:grid-cols-2">
          {STEPS.map(({ title, text }, i) => (
            <li key={title} className={`${staticCard} flex gap-3 p-4`}>
              <span aria-hidden="true" className="font-semibold text-brand">
                {i + 1}.
              </span>
              <p>
                <strong>{title}:</strong> {text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Our Core Values</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {VALUES.map(({ title, text }) => (
            <li key={title} className={`${staticCard} p-4`}>
              <strong>{title}:</strong> {text}
            </li>
          ))}
        </ul>
      </section>

      <section className={`${staticCard} space-y-4 p-6`}>
        <h2 className="text-2xl font-semibold">Be Part of the Change</h2>
        <p className="max-w-2xl">
          A better community starts with people who care enough to take action. If you notice a problem in your
          neighborhood, don&apos;t ignore it. Report it, track it, and help make your surroundings better.
        </p>
        <p className="font-semibold">City Issues — Report It. Track It. Fix It.</p>
        <Link to="/report" className={primaryButton}>
          Report an issue
        </Link>
      </section>
    </div>
  )
}
