export function combinations<T extends unknown>(list: T[], k: number) {
  /*  pos:  0 1 2 3 4
            ● ● ● . .    [0,1,2]   start: packed left
            ● ● . ● .    [0,1,3]   rightmost slides
            ● ● . . ●    [0,1,4]   rightmost hits the end
            ● . ● ● .    [0,2,3]   middle moves, rightmost snaps back next to it
            ● . ● . ●    [0,2,4]
            ● . . ● ●    [0,3,4]   middle and rightmost both stuck
            . ● ● ● .    [1,2,3]   left moves, both others snap back next to it
            . ● ● . ●    [1,2,4]
            . ● . ● ●    [1,3,4]
            . . ● ● ●    [2,3,4]   end: packed right
   */
  const indices = Array.from({ length: k }, (_, i) => i);
  const result = [];
  while (true) {
    result.push(indices.map((i) => list[i]));

    const moveRightIdx = indices.findLastIndex(
      (i, j) => i + 1 < list.length && indices[j + 1] !== i + 1,
    );
    if (moveRightIdx < 0) return result;

    indices[moveRightIdx] += 1;
    for (let i = 1; i + moveRightIdx < k; i++) {
      indices[i + moveRightIdx] = indices[moveRightIdx] + i;
    }
  }
}
