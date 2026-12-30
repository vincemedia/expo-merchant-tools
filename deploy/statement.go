// Included in the pinned receiver build only. This read-only extension runs
// after the POS service authenticates the envelope and consumes its nonce.
package pos

import (
	"context"
	"encoding/json"
	"errors"
	sdk "github.com/bsv-blockchain/go-sdk/wallet"
	"os"
	"strconv"
	"strings"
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

// Return only accounting fields. Wallet labels and input metadata are private.
func (s *Service) activity(ctx context.Context, owner bool, raw json.RawMessage, nonce string) (any, error) {
	if !owner {
		return nil, errors.New("merchant authorization required")
	}
	var page struct {
		Offset uint32 `json:"offset"`
	}
	if json.Unmarshal(raw, &page) != nil {
		return nil, errors.New("bad statement offset")
	}
	w, ok := s.config.Wallet.(MerchantWallet)
	if !ok {
		return nil, errors.New("wallet activity unavailable")
	}
	ctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	limit := uint32(200)
	yes := true
	result, err := w.ListActions(ctx, sdk.ListActionsArgs{Labels: []string{"action time from 0"}, IncludeLabels: &yes, IncludeInputs: &yes, Limit: &limit, Offset: &page.Offset}, originator)
	if err != nil || result == nil {
		return nil, errors.New("wallet activity unavailable")
	}
	rows := make([]map[string]any, 0, len(result.Actions))
	for _, a := range result.Actions {
		row := map[string]any{"txid": a.Txid.String(), "sats": a.Satoshis, "outgoing": a.IsOutgoing, "status": a.Status}
		for _, label := range a.Labels {
			parts := strings.Split(label, " ")
			if len(parts) != 3 || parts[0] != "mt-evidence" || (parts[1] != "at" && parts[1] != "fee") {
				continue
			}
			if value, err := strconv.ParseUint(parts[2], 10, 53); err == nil {
				row[parts[1]] = value
			}
		}
		rows = append(rows, row)
	}
	return Sign(ctx, s.config.Wallet, map[string]any{"kind": "mt.activity", "nonce": nonce, "chain": s.config.Chain, "gateway": s.config.URL, "at": time.Now().UnixMilli(), "offset": page.Offset, "total": result.TotalActions, "rows": rows})
}
