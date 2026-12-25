import {readCatalogRows} from '../lib/catalogCsv.mjs'
const result = readCatalogRows()
console.log(JSON.stringify({files: result.files, total: result.report.totalRows, accepted: result.report.acceptedRows, rejected: result.report.rejectedRows, needsReview: result.report.needsReviewRows}, null, 2))
if (result.report.totalRows !== result.report.acceptedRows + result.report.rejectedRows) throw new Error('Catalog row accounting does not balance')
console.log(`Validated ${result.report.acceptedRows} accepted rows and ${result.report.needsReviewRows} needs-review rows.`)
