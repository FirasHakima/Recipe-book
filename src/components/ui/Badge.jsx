function Badge({ variant = 'primary', children }) {
  const styles = {
    primary: 'bg-primary-soft text-primary',
    accent: 'bg-accent/30 text-foreground',
    neutral: 'border border-border bg-background text-muted',
  }
  return (
    <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[variant]}`}>
      {children}
    </span>
  )
}

export default Badge
