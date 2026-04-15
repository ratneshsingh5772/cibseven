import { useDispatch } from 'react-redux'
export { useSelector as useAppSelector } from 'react-redux'

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch()
