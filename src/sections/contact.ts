import { t } from '../locale'

export const createContactStepper = () => {
  const root = document.querySelector<HTMLElement>('#contact-stepper')!
  const content = root.querySelector<HTMLElement>('.contact-stepper-content')!
  const panels = [...root.querySelectorAll<HTMLElement>('[data-step-panel]')]
  const indicators = [...root.querySelectorAll<HTMLButtonElement>('.contact-step-indicator')]
  const connectors = [...root.querySelectorAll<HTMLElement>('.contact-step-connector')]
  const backButton = root.querySelector<HTMLButtonElement>('.contact-step-back')!
  const nextButton = root.querySelector<HTMLButtonElement>('.contact-step-next')!
  const methodButtons = [...root.querySelectorAll<HTMLButtonElement>('.contact-method')]
  const methodLabel = root.querySelector<HTMLElement>('#contact-value-label')!
  const valueInput = root.querySelector<HTMLInputElement>('#contact-value')!
  const error = root.querySelector<HTMLElement>('#contact-step-error')!
  const suggestionInput = root.querySelector<HTMLTextAreaElement>('#contact-suggestion')!
  const honeypotInput = document.createElement('input')
  honeypotInput.type = 'text'
  honeypotInput.id = 'contact-website'
  honeypotInput.name = 'website'
  honeypotInput.tabIndex = -1
  honeypotInput.autocomplete = 'off'
  honeypotInput.setAttribute('aria-hidden', 'true')
  honeypotInput.className = 'contact-honeypot'
  root.append(honeypotInput)
  const submitError = document.createElement('p')
  submitError.className = 'contact-step-error contact-submit-error'
  submitError.id = 'contact-submit-error'
  submitError.setAttribute('role', 'alert')
  submitError.setAttribute('aria-live', 'polite')
  panels[1]?.querySelector('.contact-textarea-label')?.insertAdjacentElement('afterend', submitError)
  let currentStep = 1
  let method: 'email' | 'phone' = 'email'

  const updateHeight = () => { const activePanel = panels[currentStep - 1]; if (activePanel) content.style.height = `${activePanel.offsetHeight}px` }
  const updateControls = () => { indicators.forEach((indicator, index) => { const step = index + 1; indicator.classList.toggle('is-active', step === currentStep); indicator.classList.toggle('is-complete', step < currentStep); if (step === currentStep) indicator.setAttribute('aria-current', 'step'); else indicator.removeAttribute('aria-current') }); connectors.forEach((connector, index) => connector.classList.toggle('is-complete', index < currentStep - 1)); backButton.disabled = currentStep === 1; backButton.textContent = currentStep === 3 ? t('返回修改', 'Edit') : t('返回', 'Back'); nextButton.hidden = currentStep === 3; nextButton.textContent = currentStep === 2 ? t('完成', 'Send') : t('下一步', 'Next') }
  const setStep = (nextStep: number, direction: 1 | -1) => { if (nextStep < 1 || nextStep > panels.length || nextStep === currentStep) return; const previousPanel = panels[currentStep - 1]; const nextPanel = panels[nextStep - 1]; nextPanel.style.transform = `translateX(${direction > 0 ? '100%' : '-100%'})`; nextPanel.style.opacity = '0'; previousPanel.classList.remove('is-active'); previousPanel.style.transform = `translateX(${direction > 0 ? '-50%' : '50%'})`; previousPanel.style.opacity = '0'; currentStep = nextStep; nextPanel.classList.add('is-active'); requestAnimationFrame(() => { nextPanel.style.transform = 'translateX(0)'; nextPanel.style.opacity = '1'; updateHeight() }); window.setTimeout(() => { previousPanel.style.transform = ''; previousPanel.style.opacity = '' }, 460); updateControls() }
  const validateContact = () => { const value = valueInput.value.trim(); const valid = method === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) : /^[\d+\-\s()]{6,}$/.test(value); if (!valid) { error.textContent = method === 'email' ? t('请输入有效的邮箱地址。', 'Enter a valid email address.') : t('请输入有效的电话号码。', 'Enter a valid phone number.'); valueInput.focus(); return false } error.textContent = ''; return true }
  const saveContactSubmission = async () => {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, value: valueInput.value.trim(), suggestion: suggestionInput.value.trim(), website: honeypotInput.value }),
    })
    if (!response.ok) {
      if (response.status === 409) throw new Error('duplicate')
      if (response.status === 429) throw new Error('rate-limit')
      throw new Error('failed')
    }
  }
  methodButtons.forEach((button) => button.addEventListener('click', () => { method = button.dataset.method === 'phone' ? 'phone' : 'email'; methodButtons.forEach((item) => { const selected = item === button; item.classList.toggle('is-selected', selected); item.setAttribute('aria-pressed', String(selected)) }); methodLabel.textContent = method === 'email' ? t('邮箱地址', 'Email address') : t('电话号码', 'Phone number'); valueInput.type = method === 'email' ? 'email' : 'tel'; valueInput.placeholder = method === 'email' ? 'name@example.com' : '131 7906 5551'; valueInput.autocomplete = method === 'email' ? 'email' : 'tel'; valueInput.value = ''; error.textContent = '' }))
  valueInput.addEventListener('input', () => { error.textContent = '' })
  nextButton.addEventListener('click', async () => { if (nextButton.disabled) return; if (currentStep === 1 && !validateContact()) return; if (currentStep === 2) { submitError.textContent = ''; nextButton.disabled = true; try { await saveContactSubmission(); setStep(3, 1) } catch (submissionError) { submitError.textContent = submissionError instanceof Error && submissionError.message === 'duplicate' ? t('这条信息最近已经提交过了。', 'This message was submitted recently.') : submissionError instanceof Error && submissionError.message === 'rate-limit' ? t('提交次数过多，请稍后再试。', 'Too many submissions. Please try again later.') : t('提交失败，请稍后再试。', 'Could not submit your message. Please try again later.') } finally { nextButton.disabled = false } return } if (currentStep < panels.length) setStep(currentStep + 1, 1) })
  backButton.addEventListener('click', () => { if (currentStep > 1) setStep(currentStep - 1, -1) })
  indicators.forEach((indicator, index) => indicator.addEventListener('click', () => { const step = index + 1; if (step < currentStep) setStep(step, -1) }))
  updateControls(); updateHeight(); window.addEventListener('resize', updateHeight); if (document.fonts?.ready) document.fonts.ready.then(updateHeight).catch(() => {})
}
