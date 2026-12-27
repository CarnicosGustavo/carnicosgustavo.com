import { useState } from 'react'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { Hero } from './sections/Hero'
import { CutMapSection } from './sections/CutMap/CutMapSection'
import { ObradorSteps } from './sections/ObradorSteps'
import { Contact } from './sections/Contact'
import { OrderPanel } from './features/order/OrderPanel'
import { useOrder } from './features/order/useOrder'

export default function App() {
  const [orderOpen, setOrderOpen] = useState(false)
  const order = useOrder()

  return (
    <div className="min-h-screen bg-cg-carbon text-cg-hueso">
      <Header />

      <main>
        <Hero />
        <CutMapSection items={order.items} onAdd={order.add} />
        <ObradorSteps />
        <Contact onOpenOrder={() => setOrderOpen(true)} />
      </main>

      <Footer />

      <button
        type="button"
        onClick={() => setOrderOpen(true)}
        className="fixed bottom-3 right-3 z-40 flex min-h-10 items-center gap-1.5 border border-cg-rojo bg-cg-carbon px-3 font-display text-[0.8rem] font-semibold uppercase tracking-[0.06em] text-cg-hueso shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-colors hover:bg-cg-rojo focus-visible:outline-cg-hueso sm:bottom-5 sm:right-5 sm:min-h-11 sm:gap-2 sm:px-4 sm:text-sm sm:tracking-[0.08em]"
        aria-label={`Abrir pedido, ${order.totalItems} productos`}
      >
        <span>Pedido</span>
        <span className="grid min-w-5 place-items-center bg-cg-rojo px-1 py-0.5 font-mono text-[0.7rem] leading-none text-cg-hueso sm:min-w-6 sm:px-1.5 sm:text-xs">
          {order.totalItems}
        </span>
      </button>

      <OrderPanel
        open={orderOpen}
        items={order.items}
        onClose={() => setOrderOpen(false)}
        onIncrement={order.increment}
        onDecrement={order.decrement}
        onSetUnit={order.setUnit}
        onSetQuantity={order.setQuantity}
        onRemove={order.remove}
        onClear={order.clear}
      />
    </div>
  )
}
