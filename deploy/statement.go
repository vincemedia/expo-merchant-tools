// Included in the pinned receiver build only. This read-only extension runs
// after the POS service authenticates the envelope and consumes its nonce.
package pos

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"time"
)

func (s *Service) statement(ctx context.Context, state *State, owner bool, invoice, nonce string) (any, error) {
	if !owner {
		return nil, errors.New("merchant authorization required")
	}
	w, ok := s.config.Wallet.(interface {
		Balance(context.Context) (uint64, error)
	})
	if !ok {
		return nil, errors.New("wallet balance unavailable")
	}
	var receipt *Receipt
	if sale := state.Sales[invoice]; invoice != "" && sale != nil && sale.Receipt != nil {
		if err := json.Unmarshal(sale.Receipt.Payload, &receipt); err != nil {
			return nil, errors.New("invalid receipt")
		}
	}
	var health struct {
		Drill   int64 `json:"drill"`
		Backup  int64 `json:"backup"`
		Expiry  int64 `json:"expiry"`
		Checked int64 `json:"checked"`
	}
	if raw, err := os.ReadFile("/health/status.json"); err == nil {
		if json.Unmarshal(raw, &health) != nil {
			return nil, errors.New("invalid maintenance record")
		}
	}
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	sats, err := w.Balance(ctx)
	if err != nil {
		return nil, errors.New("wallet storage unavailable")
	}
	return Sign(ctx, s.config.Wallet, map[string]any{
		"kind": "mt.statement", "nonce": nonce, "chain": s.config.Chain, "gateway": s.config.URL,
		"at": time.Now().UnixMilli(), "sats": sats, "receipt": receipt, "health": health,
	})
}
