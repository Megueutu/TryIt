/** Desfazer e refazer por cópia do estado. As imagens ficam fora, então cada passo pesa pouco. */
export interface Step { label: string; before: string; after: string; key?: string; at: number }

const LIMIT = 100
const MERGE_WINDOW = 1200

export class History {
  private past: Step[] = []
  private future: Step[] = []

  /** Passos seguidos com a mesma `key` (digitar, arrastar um controle) viram um só. */
  record(step: Omit<Step, 'at'>, now = Date.now()): void {
    if (step.before === step.after) return
    this.future = []
    const last = this.past.at(-1)
    if (last && step.key && last.key === step.key && now - last.at < MERGE_WINDOW) {
      last.after = step.after
      last.at = now
      return
    }
    this.past.push({ ...step, at: now })
    if (this.past.length > LIMIT) this.past.shift()
  }

  undo(): Step | undefined {
    const step = this.past.pop()
    if (step) this.future.push(step)
    return step
  }

  redo(): Step | undefined {
    const step = this.future.pop()
    // Zera o relógio para o próximo passo não se juntar a um que foi refeito.
    if (step) this.past.push({ ...step, at: 0 })
    return step
  }

  get undoLabel(): string | undefined { return this.past.at(-1)?.label }
  get redoLabel(): string | undefined { return this.future.at(-1)?.label }

  clear(): void { this.past = []; this.future = [] }
}
