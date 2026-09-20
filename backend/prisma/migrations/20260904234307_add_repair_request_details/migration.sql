-- AlterTable
ALTER TABLE "repairs" ADD COLUMN     "condition" TEXT,
ADD COLUMN     "contact_method" TEXT,
ADD COLUMN     "pickup_method" TEXT,
ADD COLUMN     "preferred_date" TEXT,
ADD COLUMN     "preferred_time" TEXT;
