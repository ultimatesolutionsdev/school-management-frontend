export function paginateArr<T>({
  data,
  pageSize = 10,
  pageNo,
}: {
  data: T[];
  pageSize?: number;
  pageNo: number;
}): T[] {
  // human-readable page numbers usually start with 1, so we reduce 1 in the first argument
  return data.slice((pageNo - 1) * pageSize, pageNo * pageSize);
}

export function calculateTotalPage(arrLength: number, limit?: number) {
  const _limit = limit || 10;
  return Math.ceil(arrLength / _limit);
}

export const getTableRowNo = (page: number, arrIndx: number) => {
  return page == 1 ? arrIndx + 1 : (page - 1) * 10 + arrIndx + 1;
};
