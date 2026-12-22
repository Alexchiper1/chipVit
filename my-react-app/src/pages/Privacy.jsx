import { Link } from 'react-router-dom'
import Layout from '../components/Layout'

export default function Privacy() {
  const contact = import.meta.env.VITE_PUBLIC_PRIVACY_EMAIL
  return <Layout nav={false}>
    <article className="card gap-14">
      <Link to="/">ChipVit home</Link>
      <h1 className="h1">Privacy and terms</h1>
      <p>Browser diary edition, version 1. Operated by ChipVit, Ireland. {contact && <a href={'mailto:' + contact}>Contact {contact}</a>}</p>
      <h2 className="h2">Your choices</h2>
      <p>With your consent, this browser saves your nickname, measurements, preferences, diary, settings and consent date to show estimates and food ideas. Allergies, religious preferences and nicotine logs are optional. Skip anything you prefer to keep private. No advertising trackers are included.</p>
      <p>Local storage is readable by people using this browser profile. It lasts until you delete it or clear site data. Use Profile to correct entries and Settings to export or withdraw consent and delete this diary. Withdrawal does not affect earlier lawful processing. Downloaded copies and earlier cloud accounts are separate. Contact the operator about older accounts.</p>
      <h2 className="h2">External services</h2>
      <p>The website host receives routine request information including IP address and browser details for delivery and security. Camera scanning uses device permission and processes frames locally. Barcode lookup sends the product code and network information to <a href="https://world.openfoodfacts.org/privacy">Open Food Facts</a>. Use manual label entry to avoid this lookup. Results are cached locally. Donations open an external checkout governed by the payment provider's privacy terms.</p>
      <p>You may request access, correction, erasure, restriction or portability and object where applicable. You may complain to the <a href="https://www.dataprotection.ie/">Irish Data Protection Commission</a>. Do not send sensitive diary entries by email.</p>
      <h2 className="h2">Terms of use</h2>
      <p>For adults using their own data. All features are free. Optional one-time donations confer no extra access. Do not misuse the service or enter someone else's information. Keep your own backups. Availability and data recovery are not guaranteed. Your statutory rights remain unaffected.</p>
      <h2 className="h2">Food and medical limitations</h2>
      <p>Estimates and app goals cannot diagnose deficiencies or treat conditions. Missing data can distort totals. Suggestions cannot guarantee allergen safety, cross-contact protection or religious certification. Check ingredient labels and seek qualified professional advice for medical needs.</p>
      <p>Product data from <a href="https://world.openfoodfacts.org/">Open Food Facts</a> under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database Licence</a>. Local food estimates may differ from actual products.</p>
      <Link to="/settings">Manage or delete diary</Link>
      <Link to="/auth">Open diary</Link>
    </article>
  </Layout>
}
