import { prisma } from "../../config/db";
import { AppError } from "../../middleware/errorHandler";
import { comparePasswords, hashPassword } from "../../utils/hash";
import type {
  UpdateProfileInput,
  ChangePasswordInput,
} from "./user.validators";

export const updateProfile = async (
  userId: string,
  input: UpdateProfileInput
) => {
  if (input.email) {
    const existing = await prisma.user.findFirst({
      where: { email: input.email, NOT: { id: userId } },
    });

    if (existing) {
      throw new AppError("Email already in use", 409, "EMAIL_ALREADY_EXISTS");
    }
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: input,
    select: {
      id: true,
      email: true,
      fullName: true,
      updatedAt: true,
    },
  });

  return user;
};

export const changePassword = async (
  userId: string,
  input: ChangePasswordInput
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  const isValid = await comparePasswords(input.currentPassword, user.password);

  if (!isValid) {
    throw new AppError(
      "Current password is incorrect",
      400,
      "INVALID_CURRENT_PASSWORD"
    );
  }

  const hashedPassword = await hashPassword(input.newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });
};
