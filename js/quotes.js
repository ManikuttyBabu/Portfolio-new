const funnyThoughts = [
      "QA: Where ‘It works on my machine’ goes to die.",
      "QA doesn’t break things. We just expose how broken they already were.",
      "If debugging is removing bugs, then programming must be putting them in.",
      "A tester walks into a bar. Orders 1 beer, 0 beers, -1 beers and 99999 beers.",
      "It’s not a bug, it’s an undocumented feature. Still logging it.",
      "Load test result: the server was fine. Until user 501 arrived.",
      "Fixed one bug, found three more. Regression testing exists for a reason.",
      "Ready for release? Not until QA says so.",
      "Steps to reproduce: 1. Open the app. 2. Watch it break.",
      "QA: Making developers cry since forever."
    ];

    function showRandomFunnyQuote() {
      const quoteBox = document.getElementById("funny-quote-box");
      const randomIndex = Math.floor(Math.random() * funnyThoughts.length);
      quoteBox.textContent = funnyThoughts[randomIndex];
    }

    // Show first quote on load and update every 10s
    showRandomFunnyQuote();
    setInterval(showRandomFunnyQuote, 10000);
