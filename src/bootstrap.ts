// Let the statically rendered home page paint before loading its interaction layer.
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    void import('./main')
  })
})
