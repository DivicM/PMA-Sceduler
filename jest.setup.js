for (const metoda of ['toSorted', 'toReversed', 'toSpliced', 'with']) {
  delete Array.prototype[metoda];
}
