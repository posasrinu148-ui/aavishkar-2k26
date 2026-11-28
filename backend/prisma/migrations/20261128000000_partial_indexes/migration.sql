-- Enforce at most one ACTIVE certificate per product
CREATE UNIQUE INDEX IF NOT EXISTS "unique_active_certificate_per_product" 
ON "certificates"("productId") 
WHERE "status" = 'ACTIVE';

-- Enforce at most one ACTIVE physical NFC tag per product
CREATE UNIQUE INDEX IF NOT EXISTS "unique_active_tag_per_product"
ON "verification_tags"("productId")
WHERE "status" = 'ACTIVE';
