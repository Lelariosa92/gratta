-- Add marketing consent field to campaigns
-- Adds ask_marketing_consent column to control if marketing consent checkbox is shown

ALTER TABLE campaigns ADD COLUMN ask_marketing_consent BOOLEAN DEFAULT FALSE;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_campaigns_marketing_consent ON campaigns(ask_marketing_consent);