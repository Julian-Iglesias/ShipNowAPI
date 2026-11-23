
import AppError from "./AppError.js";

export const parsePagination = (query = {}) => {
  const parsePositive = (value, fallback) => {
    if (value === undefined) return fallback;

    if (
      typeof value !== "string" ||
      !/^[1-9][0-9]*$/.test(value)
    ) {
      throw new AppError("INVALID_PAGINATION");
    }

    const number = Number(value);

    if (!Number.isSafeInteger(number)) {
      throw new AppError("INVALID_PAGINATION");
    }

    return number;
  };

  const page = parsePositive(query.page, 1);
  const limit = parsePositive(query.limit, 20);
  const skip = (page - 1) * limit;

  if (limit > 100 || !Number.isSafeInteger(skip)) {
    throw new AppError("INVALID_PAGINATION");
  }

  return { page, limit, skip };
};
