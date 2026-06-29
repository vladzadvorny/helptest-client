const AppLink = ({ href, children, className, onNavigate }) => {
  const handleClick = (event) => {
    event.preventDefault()
    onNavigate(href)
  }

  return (
    <a className={className} href={href} onClick={handleClick}>
      {children}
    </a>
  )
}

export default AppLink
