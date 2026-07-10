import { HomeCarousel } from '@/components/HomeCarousel'
import { getCarousel } from '@/lib/cms'

export default async function HomePage() {
  const images = await getCarousel()
  return <HomeCarousel images={images} />
}
