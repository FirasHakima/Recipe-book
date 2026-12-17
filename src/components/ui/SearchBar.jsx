import { FaSearch } from 'react-icons/fa'
import Input from './Input'

// Composition: SearchBar = Input + icon. `ref` is a normal prop in React 19.
function SearchBar({ value, onChange, ref }) {
  return (
    <Input
      label="Search"
      type="search"
      name="search"
      placeholder="Recipe or ingredient (e.g. lemon)"
      value={value}
      onChange={onChange}
      icon={<FaSearch />}
      ref={ref}
    />
  )
}

export default SearchBar
