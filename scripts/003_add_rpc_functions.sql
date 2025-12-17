-- Function to increment campaign processed count
CREATE OR REPLACE FUNCTION increment_campaign_processed(campaign_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE campaigns
  SET processed_leads = processed_leads + 1,
      updated_at = NOW()
  WHERE id = campaign_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment campaign failed count
CREATE OR REPLACE FUNCTION increment_campaign_failed(campaign_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE campaigns
  SET failed_leads = failed_leads + 1,
      updated_at = NOW()
  WHERE id = campaign_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
