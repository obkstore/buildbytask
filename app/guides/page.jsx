import { getGuides } from '../../lib/guides'
import { metadata as pageMeta } from '../../lib/site'
import LearningLinks from '../../components/LearningLinks'
import GuideGrid from '../../components/GuideGrid'
export const metadata = pageMeta('Guide library','Browse PC build guides, component comparisons, peripherals and beginner advice.','/guides/')
export default function Guides(){return <><GuideGrid guides={getGuides()} title="Guide library"/><LearningLinks/></>}
