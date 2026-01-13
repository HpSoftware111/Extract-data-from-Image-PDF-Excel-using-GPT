export const getQueryFromUrl = (search: string) => {
  const result = search
    .slice(1)
    .split("&")
    .reduce((result: any, current) => {
      const [key, value] = current.split('=')
      result[key] = value
      return result
    }, {})
  return result
}