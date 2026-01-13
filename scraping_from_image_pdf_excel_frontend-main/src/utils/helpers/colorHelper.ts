export const getRandomColor = () => {
  const randomColor = Math.floor(Math.random() * 16777215).toString(16);
  return `#${randomColor.padStart(6, '0')}`;
}

export const getMarkColor = (target: number, value: number) => {
  const result = target < value? '#FF4E4E': '#2F9D61'
  return result
}