import policyMarkdown from '../../PRIVACY.md?raw'
import { mdToHtml } from '../utils/markdown'

const policyHtml = mdToHtml(policyMarkdown)

const Privacy = () => (
  <main className="document-page">
    <section
      className="document"
      dangerouslySetInnerHTML={{ __html: policyHtml }}
    />
  </main>
)

export default Privacy
