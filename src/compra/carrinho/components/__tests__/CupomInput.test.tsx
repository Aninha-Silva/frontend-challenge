import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CupomInput } from '../CupomInput'
import type { CotacaoErro } from '../../../types/cotacao'

const defaultProps = {
  couponCode: null as string | null,
  isLoading: false,
  error: null as CotacaoErro | Error | null,
  onApply: vi.fn(),
  onRemove: vi.fn(),
}

describe('CupomInput', () => {
  it('renders input and apply button in idle state', () => {
    render(<CupomInput {...defaultProps} />)
    expect(screen.getByRole('textbox', { name: /código de cupom/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^aplicar$/i })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows remove control when coupon is applied', () => {
    render(<CupomInput {...defaultProps} couponCode="DESCONTO10" />)
    expect(screen.getByRole('button', { name: /remover/i })).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('disables input and shows loading on apply while validating', () => {
    render(<CupomInput {...defaultProps} isLoading={true} />)
    expect(screen.getByRole('textbox')).toBeDisabled()
    expect(screen.getByRole('button', { name: /aplicando/i })).toBeInTheDocument()
  })

  it('shows loading on remove control while removing', () => {
    render(<CupomInput {...defaultProps} couponCode="DESCONTO10" isLoading={true} />)
    expect(screen.getByRole('button', { name: /removendo/i })).toBeInTheDocument()
  })

  it('shows "Cupom inválido" for tipo invalido error', () => {
    const error: CotacaoErro = { tipo: 'invalido' }
    render(<CupomInput {...defaultProps} error={error} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Cupom inválido')
  })

  it('preserves submitted code in input on invalid error', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<CupomInput {...defaultProps} />)
    await user.type(screen.getByRole('textbox'), 'INVALIDO')
    rerender(<CupomInput {...defaultProps} error={{ tipo: 'invalido' }} />)
    expect(screen.getByRole('textbox')).toHaveValue('INVALIDO')
  })

  it('shows "Cupom expirado" for tipo expirado error', () => {
    const error: CotacaoErro = { tipo: 'expirado' }
    render(<CupomInput {...defaultProps} error={error} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Cupom expirado')
  })

  it('preserves submitted code in input on expired error', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<CupomInput {...defaultProps} />)
    await user.type(screen.getByRole('textbox'), 'EXPIRADO')
    rerender(<CupomInput {...defaultProps} error={{ tipo: 'expirado' }} />)
    expect(screen.getByRole('textbox')).toHaveValue('EXPIRADO')
  })

  it('shows generic error and allows retry on network failure', () => {
    render(<CupomInput {...defaultProps} error={new Error('Network Error')} />)
    expect(screen.getByRole('alert')).toHaveTextContent(/falha/i)
    expect(screen.getByRole('textbox')).not.toBeDisabled()
  })

  it('calls onApply with inputValue when form is submitted', async () => {
    const user = userEvent.setup()
    const onApply = vi.fn()
    render(<CupomInput {...defaultProps} onApply={onApply} />)
    await user.type(screen.getByRole('textbox'), 'DESCONTO10')
    await user.click(screen.getByRole('button', { name: /^aplicar$/i }))
    expect(onApply).toHaveBeenCalledWith('DESCONTO10')
  })

  it('calls onRemove when remove control is activated', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(<CupomInput {...defaultProps} couponCode="DESCONTO10" onRemove={onRemove} />)
    await user.click(screen.getByRole('button', { name: /remover/i }))
    expect(onRemove).toHaveBeenCalledOnce()
  })
})
