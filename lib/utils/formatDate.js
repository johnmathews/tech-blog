import siteMetadata from '@/data/siteMetadata'
import parsePostDate from '@/lib/utils/parsePostDate'

const DAY_MONTH_YEAR = { year: 'numeric', month: 'long', day: 'numeric' }

// Always in UTC, so that the server and every reader's browser write the same date
const formatDate = (date, options = DAY_MONTH_YEAR) =>
  parsePostDate(date).toLocaleDateString(siteMetadata.locale, { ...options, timeZone: 'UTC' })

export default formatDate
