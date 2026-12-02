import { Link } from 'react-router-dom'
import { ArrowLeft, Wrench } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

interface ComingSoonPageProps {
  title: string
  description: string
}

export function ComingSoonPage({ title, description }: ComingSoonPageProps) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 animate-fade-slide-up">
      <Card padding="lg" className="text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <Wrench className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-600">{description}</p>
        <div className="pt-2">
          <Link to="/">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay về trang chủ
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
