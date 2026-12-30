// Compiled into the pinned storage service. Never trust user-supplied labels
// as evidence. Only the internal action-time query needs these fields.
package actions

import (
	"fmt"
	"github.com/bsv-blockchain/go-sdk/transaction"
	"github.com/bsv-blockchain/go-wallet-toolbox/pkg/wdk"
	"slices"
	"strings"
)

func statementEvidence(a *wdk.WalletAction, created int64, raw []byte) {
	a.Labels = slices.DeleteFunc(a.Labels, func(l string) bool { return strings.HasPrefix(l, "mt-evidence ") })
	if created > 0 {
		a.Labels = append(a.Labels, fmt.Sprintf("mt-evidence at %d", created))
	}
	if !a.IsOutgoing || len(raw) == 0 || len(a.Inputs) == 0 {
		return
	}
	tx, err := transaction.NewTransactionFromBytes(raw)
	if err != nil || tx.TxID().String() != a.TxID || len(tx.Inputs) != len(a.Inputs) {
		return
	}
	sources := map[string]uint64{}
	for _, in := range a.Inputs {
		sources[in.SourceOutpoint] = in.SourceSatoshis
	}
	var left uint64
	for _, in := range tx.Inputs {
		key := fmt.Sprintf("%s.%d", in.SourceTXID.String(), in.SourceTxOutIndex)
		value, ok := sources[key]
		if !ok || value > 2100000000000000-left {
			return
		}
		delete(sources, key)
		left += value
	}
	for _, out := range tx.Outputs {
		if out.Satoshis > left {
			return
		}
		left -= out.Satoshis
	}
	a.Labels = append(a.Labels, fmt.Sprintf("mt-evidence fee %d", left))
}
