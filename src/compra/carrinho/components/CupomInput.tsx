import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { CotacaoErro } from '@/compra/types/cotacao'

interface CupomInputProps {
  couponCode: string | null
  isLoading: boolean
  error: CotacaoErro | Error | null
  onApply: (code: string) => void
  onRemove: () => void
}

function isCotacaoErro(err: CotacaoErro | Error | null): err is CotacaoErro {
  return err !== null && 'tipo' in err
}

function getErrorMessage(error: CotacaoErro | Error | null): string | null {
  if (!error) return null
  if (isCotacaoErro(error)) {
    return error.tipo === 'invalido' ? 'Cupom inválido' : 'Cupom expirado'
  }
  return 'Falha ao processar cupom. Tente novamente.'
}

export function CupomInput({ couponCode, isLoading, error, onApply, onRemove }: CupomInputProps) {
  const [inputValue, setInputValue] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const code = inputValue.trim()
    if (code) {
      onApply(code)
    }
  }

  if (couponCode !== null && !isCotacaoErro(error)) {
    return (
      <div>
        <span>{couponCode} aplicado</span>
        <Button onClick={onRemove} disabled={isLoading}>
          {isLoading ? 'Removendo...' : 'Remover'}
        </Button>
        {error && <p role="alert">{getErrorMessage(error)}</p>}
      </div>
    )
  }

  const errorMessage = getErrorMessage(error)

  return (
    <form onSubmit={handleSubmit}>
      <Input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        disabled={isLoading}
        placeholder="Código de cupom"
        aria-label="Código de cupom"
      />
      <Button type="submit" disabled={isLoading || !inputValue.trim()}>
        {isLoading ? 'Aplicando...' : 'Aplicar'}
      </Button>
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </form>
  )
}
