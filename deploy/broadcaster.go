package infra

import (
	"fmt"
	"net/url"
	"os"
)

// Called after network defaults have been reconciled, before validation.
// Other providers can supply proofs but must not silently take over submission.
func (c *Config) merchantBroadcaster() error {
	raw := os.Getenv("BSV_BROADCASTER_URL")
	endpoint, err := url.Parse(raw)
	if err != nil || endpoint.Scheme != "https" || endpoint.Hostname() == "" || endpoint.User != nil || endpoint.RawQuery != "" || endpoint.Fragment != "" {
		return fmt.Errorf("set an HTTPS merchant broadcaster")
	}
	s := &c.Services
	s.Arcade.Enabled = true
	s.Arcade.URL = raw
	s.Arcade.EventsURL = raw
	s.ArcConfig.DisableBroadcast = true
	s.ArcGorillaPoolConfig.Enabled = false
	s.WhatsOnChain.DisableBroadcast = true
	s.Bitails.DisableBroadcast = true
	return nil
}
