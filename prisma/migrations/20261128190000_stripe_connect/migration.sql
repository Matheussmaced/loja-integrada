-- Stripe Connect no usuário
ALTER TABLE `User` ADD COLUMN `stripeAccountId` VARCHAR(191) NULL, ADD COLUMN `payoutsEnabled` BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX `User_stripeAccountId_key` ON `User`(`stripeAccountId`);

-- Pagamento do pedido
ALTER TABLE `Order` ADD COLUMN `stripePaymentIntentId` VARCHAR(191) NULL, ADD COLUMN `platformFeeCents` INTEGER NULL, ADD COLUMN `paidAt` DATETIME(3) NULL;
CREATE UNIQUE INDEX `Order_stripePaymentIntentId_key` ON `Order`(`stripePaymentIntentId`);

-- Idempotência do webhook
CREATE TABLE `StripeEvent` (`id` VARCHAR(191) NOT NULL, `type` VARCHAR(191) NOT NULL, `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), PRIMARY KEY (`id`)) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
