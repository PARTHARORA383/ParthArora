// Puts an audio track (AAC .m4a) onto the video, without re-encoding either.
//   swift scripts/intro-video/mux.swift <video.mp4> <audio.m4a> <out.mp4>
import AVFoundation

let args = CommandLine.arguments
guard args.count == 4 else { print("usage: mux.swift <video.mp4> <audio.m4a> <out.mp4>"); exit(1) }
let video = AVURLAsset(url: URL(fileURLWithPath: args[1]))
let audio = AVURLAsset(url: URL(fileURLWithPath: args[2]))
let outURL = URL(fileURLWithPath: args[3])
try? FileManager.default.removeItem(at: outURL)

let comp = AVMutableComposition()
let duration = try await video.load(.duration)
let range = CMTimeRange(start: .zero, duration: duration)
let vTrack = try await video.loadTracks(withMediaType: .video)[0]
let aTrack = try await audio.loadTracks(withMediaType: .audio)[0]
let cv = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
try cv.insertTimeRange(range, of: vTrack, at: .zero)
let audioDuration = try await audio.load(.duration)
let ca = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
try ca.insertTimeRange(CMTimeRange(start: .zero, duration: min(duration, audioDuration)), of: aTrack, at: .zero)

let export = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetPassthrough)!
try await export.export(to: outURL, as: .mp4)
print("wrote \(args[3])")
