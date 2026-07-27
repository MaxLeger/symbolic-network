import Testing
@testable import SevenSevenSevenCore

@Test func visitingPushesOntoHistoryAndClearsTheForwardStack() {
    var history = TravelHistory()
    history.visit("a")
    history.visit("b")
    history.visit("c")

    #expect(history.current == "c")
    #expect(history.canGoBack)
    #expect(!history.canGoForward)

    #expect(history.goBack() == "b")
    #expect(history.canGoForward)
    #expect(history.goForward() == "c")

    _ = history.goBack()          // at "b"
    history.visit("d")            // forward stack is discarded
    #expect(!history.canGoForward)
    #expect(history.current == "d")
}

@Test func revisitingTheCurrentNodeIsANoOp() {
    var history = TravelHistory()
    history.visit("a")
    history.visit("a")
    #expect(!history.canGoBack)
}

@Test func backAndForwardAreSafeWhenEmpty() {
    var history = TravelHistory()
    #expect(history.goBack() == nil)
    #expect(history.goForward() == nil)
    #expect(history.current == nil)
}
