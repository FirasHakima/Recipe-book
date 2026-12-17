function Button({ children, type = 'button', variant = 'primary', size = 'md', ...rest }) {
  const variants = {
    primary: 'bg-primary text-white hover:opacity-90',
    secondary: 'border border-border bg-white text-foreground hover:bg-background',
    danger: 'bg-danger text-white hover:opacity-90',
  }
  const sizes = { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4' }
  return (
    <button
      type={type}
      className={`rounded-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export default Button
