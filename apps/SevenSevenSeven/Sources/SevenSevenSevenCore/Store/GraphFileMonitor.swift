import Foundation

/// Watches graph.json and calls `onChange` after a quiet period.
///
/// Two behaviours matter. Writes are debounced, because one save emits several
/// events. And a rename or delete invalidates the descriptor entirely, so the
/// watch is re-established against the path rather than the dead inode —
/// otherwise the first atomic save silently ends all future updates.
public final class GraphFileMonitor: @unchecked Sendable {
    private let url: URL
    private let debounce: DispatchTimeInterval
    private let onChange: () -> Void
    private let queue = DispatchQueue(label: "graph-file-monitor")

    private var source: DispatchSourceFileSystemObject?
    private var pending: DispatchWorkItem?
    private var stopped = false
    private var missingRetries = 0

    public init(url: URL, debounce: DispatchTimeInterval = .milliseconds(200), onChange: @escaping () -> Void) {
        self.url = url
        self.debounce = debounce
        self.onChange = onChange
    }

    deinit {
        // Without this the DispatchSource is never cancelled, so its cancel
        // handler never runs and the O_EVTONLY descriptor and its kevent
        // registration outlive the monitor — one leak per window opened.
        source?.cancel()
        pending?.cancel()
    }

    public func start() {
        queue.async { [weak self] in
            guard let self else { return }
            self.stopped = false
            self.missingRetries = 0
            self.arm()
        }
    }

    public func stop() {
        queue.async { [weak self] in
            guard let self else { return }
            self.stopped = true
            self.pending?.cancel()
            self.source?.cancel()
            self.source = nil
        }
    }

    private func arm() {
        guard !stopped else { return }
        source?.cancel()
        source = nil

        let descriptor = open(url.path, O_EVTONLY)
        guard descriptor >= 0 else {
            // File is momentarily absent mid-replace. Retry a bounded number of
            // times — a permanently deleted file or an unmounted volume must not
            // leave the queue spinning every 100 ms for the life of the process.
            guard missingRetries < 50 else { return }
            missingRetries += 1
            queue.asyncAfter(deadline: .now() + .milliseconds(100)) { [weak self] in self?.arm() }
            return
        }
        missingRetries = 0

        let newSource = DispatchSource.makeFileSystemObjectSource(
            fileDescriptor: descriptor,
            eventMask: [.write, .extend, .rename, .delete, .attrib],
            queue: queue
        )
        newSource.setEventHandler { [weak self, weak newSource] in
            guard let self, let newSource else { return }
            let events = newSource.data
            self.scheduleCallback()
            if events.contains(.rename) || events.contains(.delete) {
                self.queue.asyncAfter(deadline: .now() + .milliseconds(50)) { [weak self] in self?.arm() }
            }
        }
        // The descriptor is captured here rather than stored on the instance, so
        // a re-arm cannot close the wrong one.
        newSource.setCancelHandler { close(descriptor) }
        source = newSource
        newSource.resume()
    }

    private func scheduleCallback() {
        pending?.cancel()
        let work = DispatchWorkItem { [weak self] in self?.onChange() }
        pending = work
        queue.asyncAfter(deadline: .now() + debounce, execute: work)
    }
}
