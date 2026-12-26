// Print the text of every QR code in an image, one per line.
//   swift scripts/sim/decode-qr.swift <image>
// CoreImage only: nothing to install.
import CoreImage
import Foundation

guard CommandLine.arguments.count == 2,
      let image = CIImage(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])) else {
  FileHandle.standardError.write("usage: decode-qr.swift <image>\n".data(using: .utf8)!)
  exit(64)
}
let detector = CIDetector(ofType: CIDetectorTypeQRCode, context: nil, options: [CIDetectorAccuracy: CIDetectorAccuracyHigh])
let codes = (detector?.features(in: image) ?? []).compactMap { ($0 as? CIQRCodeFeature)?.messageString }
if codes.isEmpty {
  FileHandle.standardError.write("No QR code in that image.\n".data(using: .utf8)!)
  exit(1)
}
for code in codes { print(code) }
