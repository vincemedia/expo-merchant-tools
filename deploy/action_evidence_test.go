package actions

import (
	"slices"
	"strings"
	"testing"

	"github.com/bsv-blockchain/go-sdk/transaction"
	"github.com/bsv-blockchain/go-wallet-toolbox/pkg/wdk"
)

func TestStatementEvidence(t *testing.T) {
	// Synthetic transaction. One 100 sat input funds a 95 sat output.
	src := strings.Repeat("11", 32)
	tx, err := transaction.NewTransactionFromHex("0100000001" + src + "0000000000ffffffff015f00000000000000015100000000")
	if err != nil {
		t.Fatal(err)
	}
	input := wdk.WalletActionInput{SourceOutpoint: src + ".0", SourceSatoshis: 100}
	for _, tc := range []struct {
		name     string
		outgoing bool
		inputs   []wdk.WalletActionInput
		wantFee  bool
	}{
		{"complete", true, []wdk.WalletActionInput{input}, true},
		{"incoming", false, []wdk.WalletActionInput{input}, false},
		{"unknown", true, nil, false},
		{"duplicate", true, []wdk.WalletActionInput{input, input}, false},
		{"wrong outpoint", true, []wdk.WalletActionInput{{SourceOutpoint: src + ".1", SourceSatoshis: 100}}, false},
		{"invalid total", true, []wdk.WalletActionInput{{SourceOutpoint: src + ".0", SourceSatoshis: 90}}, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			a := wdk.WalletAction{IsOutgoing: tc.outgoing, Inputs: tc.inputs, TxID: tx.TxID().String(), Labels: []string{"private", "mt-evidence fee 33", "mt-evidence at 999"}}
			statementEvidence(&a, 1000, tx.Bytes())
			want := []string{"private", "mt-evidence at 1000"}
			if tc.wantFee {
				want = append(want, "mt-evidence fee 5")
			}
			if !slices.Equal(a.Labels, want) {
				t.Fatalf("evidence: %v", a.Labels)
			}
		})
	}
}
