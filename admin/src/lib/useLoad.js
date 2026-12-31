import { useCallback, useEffect, useState } from 'react'
import api from './api'

/** Fetches `path` and exposes { data, error, reload }. */
export default function useLoad(path) {
  const [state, setState] = useState({ data: null, error: '' })
  const reload = useCallback(async () => {
    try { setState({ data: await api.get(path), error: '' }) } catch (e) { setState((s) => ({ ...s, error: e.message })) }
  }, [path])
  useEffect(() => { reload() }, [reload])
  return { ...state, reload }
}
