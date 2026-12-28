// SPDX-FileCopyrightText: 2026 Sebastian Grundhöfer
// SPDX-License-Identifier: AGPL-3.0-or-later

import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// The stored UI language uses sebaro's key (D102 (50)). Before the move it
// was retrobeam.lang; a value there is taken over once and the old key
// removed (plan §2.4 F18b, 2026-11-02).
const LANG_KEY = "sb-lang";
const LEGACY_LANG_KEY = "retrobeam.lang";

const resources = {
  en: {
    translation: {
      app: {
        name: "RetroBeam",
        tagline: "Retros your team will look forward to.",
      },
      form: {
        optional: "(optional)",
      },
      home: {
        title: "Create a retro board",
        boardName: "Board name",
        boardNamePlaceholder: "Sprint 42 retro",
        boardNameMissing: "Board name is missing.",
        template: "Template",
        layout: "Layout",
        layoutMode: { columns: "Columns", canvas: "Canvas" },
        layoutHint: {
          columns: "Classic lists – one column per topic.",
          canvas: "A freeform board – place notes anywhere in each zone.",
        },
        anonymous: "Anonymous board",
        anonymousHint:
          "Nobody sees who wrote which card – not even the facilitator. Can't be changed later.",
        nextStep:
          "Next you'll get a link and QR code for your team. You start the retro once everyone's in.",
        adminLinkHint:
          "You'll also get a private facilitator link, so you can run the retro from another device – the meeting-room PC, say.",
        create: "Create board",
        creating: "Creating …",
        createFailed: "Creating the board failed. Please try again.",
        retry: "Try again",
        dataPath:
          "Only when you say so. Destination: Cloudflare, stored in the EU.",
        linkColumns: "Custom columns from the link: {{columns}}",
        linkColumnsDrop: "Use a template instead",
        linkColumnsInvalid:
          "The columns in this link could not be read – pick a template instead.",
        linkTemplateInvalid:
          "This link names an unknown template – pick one here.",
      },
      template: {
        "went-well": {
          name: "Classic – Went well / To improve / Actions",
          hint: "The universal default. Right for almost every sprint retro.",
        },
        "start-stop-continue": {
          name: "Start / Stop / Continue",
          hint: "Action-oriented and self-explanatory – great for new teams.",
        },
        "mad-sad-glad": {
          name: "Mad / Sad / Glad",
          hint: "Emotional check – good after a stressful sprint.",
        },
        "four-ls": {
          name: "4Ls – Liked / Learned / Lacked / Longed for",
          hint: "Rounded review with a learning focus, ideal at milestones.",
        },
        sailboat: {
          name: "Sailboat – Wind / Anchors / Rocks / Island",
          hint: "Visual metaphor for drivers, blockers, risks and goals.",
        },
        starfish: {
          name: "Starfish – Keep / Less / More / Stop / Start",
          hint: "Finer-grained dial-up/dial-down for experienced teams.",
        },
        daki: {
          name: "DAKI – Drop / Add / Keep / Improve",
          hint: "Sorts habits into what to stop, start, keep and sharpen.",
        },
        "rose-bud-thorn": {
          name: "Rose / Bud / Thorn",
          hint: "Highlights, emerging ideas and pain points – quick and gentle.",
        },
        kalm: {
          name: "KALM – Keep / Add / Less / More",
          hint: "Tunes what the team already does rather than starting over.",
        },
      },
      join: {
        title: "Join “{{board}}”",
        yourName: "Your name",
        nameMissing: "Your name is missing.",
        nameTaken:
          "Someone in this board is already called “{{name}}”. Add to your name, for example “{{name}} B.”",
        submit: "Join",
      },
      lobby: {
        hint_one:
          "{{count}}\u00a0person is here. Share the link – start the retro when everyone arrived.",
        hint_other:
          "{{count}}\u00a0people are here. Share the link – start the retro when everyone arrived.",
        memberHint:
          "You're in. The facilitator will start the retro once everyone has joined.",
        carried: {
          title: "Open action items from the last retro",
          hint: "Carried over from “{{name}}” – start by checking where they stand.",
          done: "done",
        },
      },
      board: {
        share: "Share link",
        copy: "Copy",
        copied: "Copied",
        participants: "Who's here",
        facilitator: "Facilitator",
        you: "you",
        offline: "offline",
        anonymous: "Anonymous",
        anonymousHint:
          "Anonymous board: nobody sees who wrote which card – not even the facilitator.",
      },
      adminLink: {
        label: "Facilitator link",
        private: "Private",
        hint: "Your facilitator link – just for you. Opens this board with facilitator controls on any device. Don't share it in the team chat.",
        show: "Show link",
        notAccepted:
          "This facilitator link didn't give you facilitator controls – it may be incomplete, or your facilitator role on this board was removed.",
        conflict:
          "This facilitator link doesn't match the one this browser already holds for this board, so it was ignored and the saved one kept.",
      },
      invite: {
        button: "Invite",
        title: "Invite your team",
        hint: "Anyone with this link can join the board – even mid-retro.",
        qrLabel: "QR code for the team link",
        qrHint: "For everyone in the room: scan the code with a phone to join.",
        enlarge: "Show QR code large",
        copyLink: "Copy link",
        linkSentence: "Link to join:",
        qrFailed: "QR code unavailable – reload the page.",
        close: "Close",
      },
      phase: {
        stepOf: "Phase {{current}} of {{total}}",
        doneWord: "done:",
        lobby: "Lobby",
        checkin: "Check-in",
        write: "Write",
        present: "Present",
        group: "Group",
        vote: "Vote",
        discuss: "Discuss",
        close: "Close",
        done: "Done",
        next: "Next",
        startRetro: "Start retro",
        finish: "Finish retro",
      },
      phasePlan: {
        title: "Plan this retro",
        memberTitle: "Today's agenda",
        adminHint: "Choose the optional phases before you start.",
        memberHint: "This is the planned agenda for the retro.",
        locked: "The agenda is locked because this retro has already started.",
        checkin: {
          question: "Icebreaker question",
          randomOnStart: "Choose a random question when the check-in starts",
          randomize: "Choose a random question now",
        },
        phase: {
          checkin: {
            title: "Check-in",
            description: "Warm up with a question and working agreements.",
          },
          write: {
            title: "Write",
            description: "Collect the team's observations privately.",
          },
          present: {
            title: "Present",
            description: "Share the cards one person at a time.",
          },
          group: {
            title: "Group",
            description:
              "Everyone sorts similar cards into topics before the vote.",
          },
          vote: {
            title: "Vote",
            description: "Prioritize cards with dot voting.",
          },
          discuss: {
            title: "Discuss & actions",
            description: "Discuss cards and capture action items.",
          },
          close: {
            title: "Closing with kudos & ROTI",
            description: "End with appreciation and a short rating.",
          },
        },
      },
      round: {
        title: "Round",
        open: "Still open:",
        stillOpen: "still open",
        allDone: "Everyone is done.",
        all: "All {{count}}",
      },
      ready: {
        imDone: "I'm done",
        count: "{{done}} of {{total}} done",
      },
      continue: {
        title: "Continue anyway?",
        ready_one: "{{names}} isn't done yet.",
        ready_other: "{{names}} aren't done yet.",
        presented_one: "{{names}} hasn't presented yet.",
        presented_other: "{{names}} haven't presented yet.",
        more: "{{count}} others",
        wait: "Keep waiting",
        anyway: "Continue anyway",
      },
      timer: {
        moderation: "Facilitation",
        label: "Time box",
        pause: "Pause",
        resume: "Resume",
        stop: "Stop",
        extend: "+1\u00a0min",
        minutes: "{{count}}\u00a0min",
        sentence: {
          left: "{{count}}\u00a0min left.",
          paused: "Time paused, {{count}}\u00a0min left.",
          up: "Time's up.",
        },
      },
      note: {
        placeholder: "Write a note …",
        charsLeft_one: "{{count}}\u00a0character left.",
        charsLeft_other: "{{count}}\u00a0characters left.",
        add: "Add",
        edit: "Edit note",
        more: "More for this note",
        write: "Write a note",
        writeIn: "Write a note: {{column}}",
        delete: "Delete note",
        save: "Save",
        cancel: "Cancel",
        ghostWriting: "{{name}} is writing …",
        notPresented: "Not presented yet",
        arrange: "Move or stack",
        moveTo: "Move to …",
        stackWith: "Stack with …",
        position: "Position in the zone",
        nudgeLeft: "Move left",
        nudgeUp: "Move up",
        nudgeDown: "Move down",
        nudgeRight: "Move right",
      },
      column: {
        addColumn: "Add column",
        add: "Add",
        namePlaceholder: "Column name",
        rename: "Rename column",
        deleteOpen: "Delete column …",
        deleteTitle: "Delete the column?",
        deleteText:
          "“{{name}}” and all its cards will be removed. This can't be undone.",
        more: "More for {{name}}",
        previous: "Previous column",
        next: "Next column",
        empty: "No cards yet.",
        cards_one: "card",
        cards_other: "cards",
        hide: "Hide from team",
        reveal: "Reveal to team",
        hidden: "hidden",
      },
      picker: {
        spin: "Spin the wheel",
        startSlots: "Start slots",
        chooseCard: "Choose a face-down card",
        chooseCardAria: "Choose card {{index}}",
        chooseCardHint: "Open the card selection on the right",
        title: "Who presents next?",
        cardDeckHint:
          "Choose one of {{count}} face-down cards. The person is drawn fairly only after your choice.",
        wheelLabel_one: "Wheel with {{count}} name",
        wheelLabel_other: "Wheel with {{count}} names",
        wheelLabelLanded_one:
          "Wheel with {{count}} name, the pointer is on {{name}}",
        wheelLabelLanded_other:
          "Wheel with {{count}} names, the pointer is on {{name}}",
        next: "Next person",
        finishRound: "Finish the round",
        presenting: "{{name}} is presenting",
        skip: "Skip",
        winner: "{{name}} is up",
        everyone: "Everyone has presented",
        exclude: "Take {{name}} off the wheel",
        current: "presenting",
        pick: "Choose",
        pickAria: "Choose {{name}} to present",
        reset: "Put back",
        resetAria: "Put {{name}} back into the round",
        resetRound: "Restart the round",
      },
      rail: {
        online: "{{count}} online",
        teamCards_one: "{{count}}\u00a0card from others, still hidden",
        teamCards_other: "{{count}}\u00a0cards from others, still hidden",
        donePresenting: "Done presenting",
        doneCard: "Done",
        presented: "presented",
        excluded: "not in the draw",
        ready: "done",
      },
      canvas: {
        hint: "Double-click, or “Note” at the top, to add one",
        addNote: "Note",
        pointers_one: "{{count}}\u00a0person is on the canvas.",
        pointers_other: "{{count}}\u00a0people are on the canvas.",
        addNoteMenu: "New note in a zone",
        addNoteIn: "New note in “{{name}}”",
        occupied: "Occupied by another note",
        zoomIn: "Zoom in",
        zoomOut: "Zoom out",
        fit: "Center",
        zoomLevel: "Zoom",
        resize: "Resize zone",
        zones: "Zones",
        zonesTitle: "Arrange zones",
        zone: "Zone",
        zonePosition: "Position",
        zoneSize: "Size",
        narrower: "Narrower",
        shorter: "Shorter",
        taller: "Taller",
        wider: "Wider",
      },
      present: {
        round: {
          title: "Presenting round",
          count: "{{done}} of {{total}} have presented",
          now: "Now: {{name}}",
        },
        focus: {
          heading: "{{name}} is presenting",
          count_one: "{{count}}\u00a0card",
          count_other: "{{count}}\u00a0cards",
          empty: "No cards in this zone.",
        },
        interlude: {
          first: "Who goes first?",
          next: "Who presents next?",
          member: "The facilitator calls up the next person in a moment.",
          facilitator:
            "Call up the next person under Moderation. Their first card then shows here.",
        },
        spotlight: "{{name}} is presenting this card",
        walkthrough: {
          nextCard: "Next card",
          position: "Card {{index}} of {{total}}",
        },
        scoped: {
          hint: "You'll see each person's cards as they present.",
          facilitator: "Only you can see the cards nobody has presented yet.",
        },
        anonymous:
          "Anonymous board: every card is on the table at once, and nobody is called up to present their own.",
      },
      focus: {
        label: "Focus mode",
        on: "One card at a time",
        off: "Show every card",
      },
      group: {
        ungroup: "Unstack note",
      },
      vote: {
        left: "{{count}} of {{total}}\u00a0votes left.",
        allGiven: "All {{total}}\u00a0votes given.",
        settings: "Voting",
        settingsTitle: "Set up the vote",
        votesPerPerson: "Votes per person",
        maxPerTarget: "Maximum per card",
        topN: "Top cards",
        apply: "Apply",
        group: "Your votes for this card",
        plus: "Add a vote",
        minus: "Remove a vote",
        yours_one: "Your vote: {{count}}",
        yours_other: "Your votes: {{count}}",
        voterMulti: "{{name}} ×{{count}}",
        voterLabel_one: "{{name}} gave {{count}}\u00a0vote",
        voterLabel_other: "{{name}} gave {{count}}\u00a0votes",
        namesShown: "Names are shown with the result.",
        namesBlind: "Blind vote – no names are shown.",
      },
      discuss: {
        queue: "Discussion",
        votes_one: "{{count}}\u00a0vote",
        votes_other: "{{count}}\u00a0votes",
        focusCard: "Discuss this card",
        clearFocus: "Show all cards",
        backToTop: "Back to the top topics",
      },
      action: {
        title: "Action items",
        label: "What are we going to do?",
        textMissing: "Action item is missing.",
        add: "Add",
        owner: "Owner",
        ownerNone: "None",
        toggle: "Mark as done",
        delete: "Delete action",
        empty: "No action items yet – capture decisions while you discuss.",
        carriedFrom: "from “{{name}}”",
      },
      kudos: {
        title: "Appreciation",
        subtitle: "End on positives – send a teammate some love.",
        empty: "No kudos yet. You can be the first to appreciate someone.",
        to: "To",
        reason: "Reason",
        send: "Send kudos",
        from: "– {{name}}",
        anonymous: "– anonymous",
        anonymousSend: "Send anonymously",
        someone: "someone",
        everyone: "Everyone",
        remove: "Remove kudo",
        toName: "To {{name}}",
        kind: "Kind",
        emoji: "Insert emoji",
        card: {
          "thank-you": "Thank you",
          "great-job": "Great job",
          "well-done": "Well done",
          congratulations: "Congratulations",
          "totally-awesome": "Totally awesome",
        },
      },
      sheet: {
        close: "Close",
      },
      emoji: {
        title: "Choose an emoji",
      },
      gif: {
        add: "GIF",
        title: "Choose a GIF",
        search: "Search GIFs …",
        clear: "Clear search",
        dataPath:
          "As you type, after a short pause. Destination: KLIPY (USA), through the RetroBeam server; your browser loads the pictures straight from KLIPY.",
        loading: "Searching …",
        none: "No GIFs found.",
        hint: "Type to search for a GIF.",
        unavailable: "GIF search isn't set up for this board.",
        failed: "GIF search didn't respond. Try again in a moment.",
        throttled: "That's a lot of GIF searching. Try again in a few seconds.",
        quota:
          "This hour's GIF search limit has been reached. It comes back within the hour – the rest of the retro is unaffected.",
        remove: "Remove GIF",
        poweredBy: "Powered by KLIPY",
      },
      menu: {
        more: "More",
        backTo: "Back to {{name}}",
        close: "Close",
        exportOpen: "Export …",
        exportTitle: "Export the board",
        exportFormat: "Format",
        exportHint:
          "Only when you say so. Destination: a file in a place you choose.",
        adminLinkOpen: "Facilitator link …",
        adminLinkTitle: "Facilitator link",
        templateLinkOpen: "Template link …",
        templateLinkTitle: "Template link",
        deleteOpen: "Delete board …",
        deleteTitle: "Delete the board?",
        deleteText:
          "“{{name}}” and all its cards, votes and action items will be removed. This can't be undone.",
        deleteConfirm: "Delete",
        exportScope: "Scope",
        scope: {
          all: "Everything",
          summary: "Summary",
        },
        includeAuthors: "Include author names",
        includeGifs: "Include GIFs",
        includeAuthorsAnonymous:
          "Who wrote a card and who voted for it stay out on this board.",
        rendering: "Rendering …",
        imageFailed: "The image could not be created. Try a smaller scope.",
        gifsEnabled: "Allow GIFs",
        gifsEnabledHelp: "Everyone can add GIFs. They come from KLIPY.",
        cursorsEnabled: "Live cursors (1\u00a0update/s)",
        cursorsHelp: "People see each other’s pointers on the free board.",
        voterNamesEnabled: "Show who voted (after the reveal)",
        voterNamesHelp:
          "Once the votes are revealed, each card shows the names.",
        voterNamesLocked: "Locked once voting has started.",
        voterNamesAnonymous: "Not available on an anonymous board.",
        cursorsAnonymous:
          "Not available on an anonymous board – a cursor would show who placed a card.",
        layout: "Board layout",
        layoutMode: {
          columns: "Columns",
          canvas: "Canvas",
        },
        pickerStyle: "Picker style",
        picker: {
          wheel: "Wheel",
          slots: "Slots",
          cards: "Cards",
        },
        duplicate: "Duplicate board",
        duplicateName: "Copy of {{name}}",
        followUp: "Prepare the next retro",
        followUpName: "Follow-up: {{name}}",
        copyFailed: "That didn't work – please try again.",
        templateLink: "Copy as template link",
        templateLinkHint:
          "A /new link with the visible column names – no cards, nothing else.",
        templateLinkTooMany:
          "A template link holds at most {{max}}\u00a0columns.",
        templateLinkNoVisible: "No visible columns to put in a link.",
        retentionNotice: "Auto-deletes on {{date}}",
        retentionKept: "This board is kept (no auto-delete).",
        keepBoard: "Keep this board",
      },
      guide: {
        checkin: {
          facilitator: "Warm up with the question, then move on to writing.",
          member: "Warm-up: answer the question when it's your turn.",
        },
        write: {
          facilitator:
            "Everyone writes. Move on to presenting once everyone is done.",
          member:
            "Write your cards – only you can see them until the presenting round.",
          memberAnonymous:
            "Write your cards – nobody sees them before the presenting round, and nobody ever sees who wrote them.",
          memberReady:
            "You're done. Until everyone is, you can still add cards.",
        },
        present: {
          facilitator:
            "Pick who presents next – stack similar cards once everyone has had a turn.",
          member: "When you're picked, walk the room through your cards.",
          anonymous: "Read all cards together and stack similar ones.",
          you: "You're presenting.",
          had: "You've had your turn – now it's the others'.",
          over: "Everyone has presented. Stack similar cards.",
        },
        group: {
          facilitator:
            "Everyone stacks similar cards into topics. Move on to the vote once the topics stand.",
          member:
            "Drag similar cards onto each other, so you vote on topics, not single cards.",
        },
        vote: {
          facilitator:
            "Everyone votes blind. Move on to the discussion once everyone is done.",
          member: "Spend your votes on the topics you most want to discuss.",
          memberDone:
            "All your votes are given. You can still move them until the vote ends.",
        },
        discuss: {
          facilitator: "Walk the top topics and capture action items.",
          member: "Discuss the top topics and capture action items.",
        },
        close: {
          facilitator: "Kudos and a quick rating – then finish the retro.",
          member: "Send kudos and rate the retro.",
        },
      },
      roster: {
        makeFacilitator: "Make facilitator",
        removeFacilitator: "Remove facilitator",
        lastFacilitator: "At least one person has to facilitate.",
        you: "(you)",
      },
      done: {
        title: "Retro finished",
        retention:
          "This board is read-only and deletes itself automatically on {{date}} – export what you want to keep before then.",
        retentionKept:
          "This board is read-only and is being kept – it won't delete itself automatically.",
        export: "Save the results",
        exportTitle: "Export",
        rank: "Rank {{rank}} of {{total}}",
        votesChart: "Votes per top topic",
        stat: {
          cards: "Cards",
          people: "People",
          actions: "Action items",
        },
        moreFormats: "More formats",
        exportPdfHint:
          "Only when you say so. Destination: a PDF file in a place you choose.",
        copyRich: "Copy formatted",
        copyRichHint:
          "Headings, lists and the action table, to paste into a wiki such as Confluence.",
        copied: "Copied. Paste it where you want to keep it.",
        copyFailed: "Copying did not work. Use Markdown instead.",
        scopeHint: {
          summary: "Top topics and action items.",
          all: "Every card, the action items and the kudos.",
        },
        topTopics: "Top topics",
        topTopicsHint: "From the vote, most votes first.",
        allCards: "All cards",
        followUp: "Prepare the next retro",
        followUpHint_one:
          "Carries over the open action item and this board's columns – no cards, no names.",
        followUpHint_other:
          "Carries over the {{count}} open action items and this board's columns – no cards, no names.",
        followUpHintNone:
          "Carries over this board's columns – there are no open action items.",
        followUpHintCapped:
          "Carries over the oldest {{cap}} of the {{count}} open action items and this board's columns – no cards, no names.",
        followUpFailed: "Couldn't create the next retro – please try again.",
      },
      deleted: {
        title: "Board deleted",
        body: "This retro board has been deleted.",
      },
      checkin: {
        icebreaker: "Check-in",
        noQuestion: "Warming up …",
        shuffle: "New question",
        primeDirectiveTitle: "The Prime Directive",
        primeDirectiveSource: "Norman L. Kerth, Project Retrospectives (2001)",
        hideDirective: "Hide the Prime Directive",
        primeDirective:
          "Regardless of what we discover, we understand and truly believe that everyone did the best job they could, given what they knew at the time, their skills and abilities, the resources available, and the situation at hand.",
        agreements: "Working agreements",
        agreementsDefault:
          "• Vegas rule – what's said here stays here\n• Attack problems, not people\n• One conversation at a time\n• Everyone's voice matters",
        edit: "Edit",
      },
      roti: {
        title: "How was the retro?",
        question: "Was this retro a good use of your time?",
        rating: "Rating:",
        value: "{{average}} of 5",
        responses_one: "{{count}}\u00a0response",
        responses_other: "{{count}}\u00a0responses",
        pending_one:
          "{{count}}\u00a0response so far · the average is shared when the retro closes",
        pending_other:
          "{{count}}\u00a0responses so far · the average is shared when the retro closes",
        tooFew: "Too few responses to share an average anonymously.",
        anonymous: "Anonymous – only the average is shared, once at the end.",
      },
      icebreaker: {
        "one-word": "In one word, how did this sprint feel?",
        weather:
          "What's your weather report for this sprint? (sunny, stormy, foggy …)",
        "sprint-emoji": "Which emoji sums up your sprint?",
        "energy-level": "What's your energy level right now, 1 to 10?",
        highlight: "What was your highlight of the sprint?",
        learned: "What's one thing you learned recently?",
        superpower: "If you had one superpower this sprint, what would it be?",
        "movie-title": "If this sprint were a movie, what's its title?",
        song: "What song describes your week?",
        animal: "What animal matches your mood today?",
        "gif-week": "What GIF sums up your week?",
        grateful: "What are you grateful for this sprint?",
        surprise: "What surprised you this sprint?",
        "coffee-count": "How many coffees did this sprint take?",
        weekend: "What are you looking forward to this weekend?",
        "hidden-talent": "Share a hidden talent nobody here knows about.",
        "if-color": "What color is your mood today?",
        "proud-of": "What are you proud of from this sprint?",
        recharge: "How do you recharge after a tough sprint?",
        "one-wish": "One wish for the next sprint?",
        "team-word": "One word to describe the team this sprint?",
        "looking-forward": "What are you looking forward to next sprint?",
        "waffle-or-pancake": "Waffles or pancakes – and why does it matter?",
        "desert-island": "One tool you'd bring to a desert island?",
      },
      status: {
        connecting: "Connecting …",
        offline: "Connection lost – reconnecting …",
      },
      notFound: {
        title: "Board not found",
        body: "This board does not exist or has been deleted.",
        home: "Create a new board",
      },
      lookupFailed: {
        title: "Couldn't reach the board",
        body: "The board may be fine – the request to the server just didn't go through. Check your connection and try again.",
        retry: "Try again",
      },
      undo: {
        word: "Undo",
        note: "Note deleted",
        action: "Action item deleted",
        kudo: "Kudo deleted",
        many: "{{count}} entries deleted",
        failed: "That could no longer be brought back.",
      },
      reject: {
        title: "That didn't go through",
        PHASE_LOCKED: "That isn't available in this phase.",
        NOT_ADMIN: "Only the facilitator can do that.",
        NOT_AUTHOR: "You can only change your own cards.",
        NOT_FOUND: "That card is no longer there.",
        CONFLICT: "Someone changed that at the same moment. Try again.",
        INVALID: "That didn't work – the board has been refreshed.",
        VOTE_BUDGET: "You've used all your votes.",
        RATE_LIMIT: "Too many actions at once. Give it a second.",
        CURSOR_BUDGET:
          "Live cursors are paused for today to protect the free-tier budget. Everything else keeps working.",
        dismiss: "Dismiss",
      },
      update: {
        available: "A newer version of RetroBeam is running on the server.",
        reload: "Reload",
      },
      error: {
        title: "The page could not be shown",
        body: "The board itself is safe – it lives on the server. Reloading rejoins it.",
        reload: "Reload the board",
        details: "Details",
      },
      feedback: {
        label: "Send feedback",
        title: "Send feedback",
        stepBefore: "Step ",
        stepAfter: " of 2",
        close: "Close",
        kindLegend: "What is it about?",
        optional: "(optional)",
        kinds: {
          fehler: "Bug",
          wunsch: "Wish",
          frage: "Question",
        },
        kindHints: {
          fehler: "Something does not work",
          wunsch: "An idea, a wish",
          frage: "How does it work, where do I find …",
        },
        back: "Back",
        textLabel: "What happened?",
        textHelp:
          "What did you do, what did you expect? One sentence is enough.",
        pictures: "Pictures",
        pictureName: "Picture of your view",
        pictureUnseen: "Goes along only once you have looked at it.",
        pictureSeen: "Looked at, goes along.",
        look: "Look",
        drop: "Leave out",
        add: "Add a picture",
        contextTitle: "What goes along",
        contextNames: {
          version: "Version",
          view: "View",
          browser: "Browser",
          os: "System",
          viewport: "Window",
          theme: "Appearance",
          locale: "Language",
          recentErrors: "Recent errors",
        },
        note: "Public on GitHub, without your name. Do not write personal data into it.",
        send: "Send",
        doneTitle: "Thanks, it arrived.",
        doneBefore: "Your feedback is now ",
        doneLink: "issue #",
        doneAfter: " on GitHub. You will see there when something happens.",
        editorTitle: "Look at the picture",
        editorHint:
          "What is marked private is black already. Drag over anything else that should not become public.",
        tools: "Tools",
        redact: "Black out",
        mark: "Mark",
        undo: "Undo",
        apply: "Use",
      },
      site: {
        skipToContent: "Skip to content",
        language: "Language",
        theme: "Light or dark",
        board: "Board",
        settings: "Settings",
      },
      settings: {
        title: "Settings",
        groupYou: "For you",
        groupBoard: "For this board",
        groupData: "Data",
        dataDevice:
          "The settings under “For you” stay on this device, as do your name and your key to this board.",
        dataBoard:
          "Notes, votes and names are on the board: at Cloudflare, stored in the EU.",
        light: "Light at the main button",
        lightHelp: "The light shows when it can go on. The words say the same.",
        leftHand: "Main button on the left",
        leftHandHelp: "For the left hand: the main button stands on the left.",
        themeSystem: "Like the system",
        themeLight: "Light",
        themeDark: "Dark",
        back: "Back to the board",
        motion: "Always reduce motion",
        motionHelp:
          "New things then appear without motion; they only fade in. Applies even if the device allows motion.",
        timerSound: "Sound when time is up",
        timerSoundHelp:
          "A short sound on this device when the time box runs out; you hear it once when switching on. Browsers only play it once you have clicked or typed in the page since it loaded.",
        languageName: { de: "Deutsch", en: "English" },
      },
      pageNotFound: {
        title: "This page doesn't exist.",
        body: "Maybe the link is incomplete – board links look like this: {{host}}/board/…",
        home: "Go to the home page",
      },
      landing: {
        lede: "One person facilitates, RetroBeam walks your team through the retro step by step, free and without sign-up.",
        description:
          "Everyone writes privately first, a wheel picks who presents, then you vote blind and capture action items. No trial and no board limits.",
        cta: "Create a retro board",
        ctaHint: "Just enter a board name · no account required",
        trustChips: {
          private: "Others' notes don't leave the server until it's their turn",
          anonymous: "Anonymous if you want",
          eu: "Storage: Cloudflare · EU jurisdiction",
          deletes: "Deletes itself after 90\u00a0days by default",
          openSource: "Open source",
        },
        howTitle: "How a retro runs",
        howRoles:
          "You facilitate and move the phases on; your team only needs the link.",
        steps: {
          share: {
            title: "Share a link.",
            text: "Create a board, drop the link in your team chat, type a name – you're in.",
          },
          write: {
            title: "Write · Present",
            text: "Everyone writes on their own first. Nobody sees anyone else's notes until the wheel calls that person up to present.",
          },
          decide: {
            title: "Vote · Discuss · Close",
            text: "Vote blind, discuss the top cards and capture action items – then close with kudos and a quick rating of whether the retro was worth it.",
          },
        },
        preview: {
          label: "Example: a board during the write phase",
          boardName: "Sprint 42",
          note1: "Pairing on Thursday found the bug in twenty minutes.",
          note2: "The review queue is too long again.",
          note3: "Daily review slot at 11:00",
          author1: "Mira",
          author2: "Mira",
          author3: "Mira",
          hiddenNotes_one:
            "+{{count}}\u00a0note from others – hidden until the presenting round",
          hiddenNotes_other:
            "+{{count}}\u00a0notes from others – hidden until the presenting round",
        },
        whyTitle: "Why RetroBeam",
        why: {
          private: {
            title: "Private means private.",
            text: "Other people's notes don't leave the server until it's their turn – not just hidden in the browser. Storage: Cloudflare, EU jurisdiction.",
          },
          nothing: {
            title: "Nothing to manage.",
            text: "No accounts, no seat licences; by default, boards delete themselves after 90\u00a0days.",
          },
          guided: {
            title: "Guided, and still fun.",
            text: "A phase bar walks the room through the retro; the wheel and the slots decide who goes next.",
          },
          languages: {
            title: "German and English.",
            text: "Everyone picks their own language, even mid-retro.",
          },
        },
        faqTitle: "Questions",
        faqGroups: {
          basics: "Getting started",
          privacy: "Privacy and visibility",
          openSource: "Teams and open source",
        },
        faq: {
          cost: {
            q: "What does it cost – and where's the catch?",
            a: "Nothing: no paid plans, no ads, no board caps. The catch: RetroBeam runs on Cloudflare's free tier, which has a daily budget for the whole instance. If an unusual number of teams run retros on the same day it can run dry – it resets at midnight UTC, and if you can't risk that, self-host.",
          },
          account: {
            q: "Do I need an account, or install anything?",
            a: "No. Open the link, type a name, you're in – no accounts, no e-mail, no extension. It runs in current browsers; it's tested with Chromium, Firefox and WebKit.",
          },
          where: {
            q: "Where does the data live?",
            a: "Each board lives in its own Cloudflare Durable Object, pinned to the EU when it's created: persistent board storage and the BoardRoom logic stay in the EU jurisdiction. To be plain about it: Cloudflare is a US company, and your connection and some request handling run through the nearest Cloudflare edge, which can be outside the EU. The privacy notice lists the sub-processors.",
          },
          howLong: {
            q: "How long is it kept?",
            a: "90\u00a0days from creation, then the board deletes itself. The facilitator can delete it right away at any time – or deliberately keep it, and then no clock runs. Our suggestion: export at the end, then delete; exports leave names out by default.",
          },
          whoReads: {
            q: "Who can read my notes, and when?",
            a: "During the write phase, nobody – the facilitator included: the server never sends other people's notes to your browser. During the presenting round the room gets a person's cards from visible columns when the wheel calls them up – on an anonymous board, everyone's at once. After that everyone with the link sees the shared board; columns the facilitator keeps hidden remain facilitator-only. The link is the only key, so only hand it to your team.",
          },
          facilitator: {
            q: "Does the facilitator see more than the team?",
            a: "Not in the write phase. In the presenting round, yes: the facilitator sees the whole board from the start, names included, because they run the round and need to see what's still to come. On an anonymous board everyone gets every card at once, and nobody – the facilitator included – sees names. Once everyone has presented, everyone sees the same visible columns; any columns the facilitator keeps hidden remain facilitator-only.",
          },
          hideAuthors: {
            q: "Can I hide who wrote which card?",
            a: "Yes – tick “Anonymous board” when you create it. Then nobody sees who wrote which card, not even the facilitator: the server sends a card's authorship to its author only, nobody is called up to present their own cards, voter names stay off and the export leaves authors out. It's decided at creation and can't be changed later in either direction, so everyone writes under the same promise. Who is on the board and who is marked ready stay visible. On a normal board, names are on the cards once they're revealed, and by default the vote result shows who voted for what – the vote bar says so before anyone votes, and the facilitator can switch it off. Kudos and the closing ROTI poll can be anonymous on any board.",
          },
          gifs: {
            q: "What about the GIFs?",
            a: "GIF search goes through KLIPY, a US provider; search terms pass through our server, so KLIPY sees neither your IP address nor who's searching. The images themselves, though, load in your browser straight from KLIPY's CDN – and that CDN does see your IP address. To avoid that, ask the facilitator to switch GIFs off before anyone adds one. This prevents searches and new GIFs; GIFs already on the board keep loading from KLIPY until they are removed.",
          },
          selfHost: {
            q: "Can I self-host it?",
            a: "Yes. It's one Cloudflare Worker plus one Durable Object per board, with no separate database service to run, and it works on their free tier for you too; the README on GitHub has the steps. GIF search needs your own KLIPY key – without one it's simply off.",
          },
          license: {
            q: "What's the licence?",
            a: "AGPL-3.0-or-later. You may use, change and pass on RetroBeam; if you run a modified version for other people over a network, you have to offer those people the source. The source of the exact version running here is linked in the footer.",
          },
          commercial: {
            q: "Is this a commercial service?",
            a: "No. RetroBeam is one person's private project – no company behind it, no paid plans, no ads, and no data is sold. The infrastructure uses Cloudflare's free tier; I pay the remaining costs, such as the domain, myself.",
          },
          work: {
            q: "Can I use this at work – and what about the works council?",
            a: "Technically and licence-wise, yes; whether your company signs off is your company's call. In Germany a tool with live presence and per-person notes falls under co-determination (§ 87 (1) no. 6 BetrVG) – so talk to the works council before, not after; the data inventory, the sub-processors and the facilitator caveat are written up for exactly that in docs/05 in the repository. To be honest: retrobeam.de comes with no contract, no guarantees and no data-processing agreement – if you need those, self-host.",
          },
        },
        closingTitle: "Your next retro, set up in a minute.",
        closingText:
          "Create a board, drop the link in your team chat, go. Free and without an account.",
        notice:
          "Not a commercial service: RetroBeam is a private open-source project by Sebastian Grundhöfer, not a company.",
      },
      legal: {
        notice:
          "Free software under AGPL-3.0-or-later: redistribution and modification permitted, no warranty.",
        source: "Source code of the version running here",
        fonts: "Fonts:",
        fontSans: "Sans",
        fontMono: "Mono",
        siblings: "From the same developer:",
        privacy: "Privacy",
        privacyTitle: "Privacy notice",
        imprint: "Imprint",
        imprintTitle: "Imprint",
        accessibility: "Accessibility",
        accessibilityTitle: "Accessibility",
        updated: "Last updated:",
      },
    },
  },
  de: {
    translation: {
      app: {
        name: "RetroBeam",
        tagline: "Retros, auf die sich dein Team freut.",
      },
      form: {
        optional: "(optional)",
      },
      home: {
        title: "Retro-Board erstellen",
        boardName: "Name des Boards",
        boardNamePlaceholder: "Sprint-42-Retro",
        boardNameMissing: "Name des Boards fehlt.",
        template: "Vorlage",
        layout: "Layout",
        layoutMode: { columns: "Spalten", canvas: "Canvas" },
        layoutHint: {
          columns: "Klassische Listen – eine Spalte pro Thema.",
          canvas: "Ein freies Board – Notizen frei in jeder Zone platzieren.",
        },
        anonymous: "Anonymes Board",
        anonymousHint:
          "Niemand sieht, wer welche Karte geschrieben hat – auch die Moderation nicht. Lässt sich später nicht ändern.",
        nextStep:
          "Im nächsten Schritt bekommst du einen Link und einen QR-Code für dein Team. Du startest die Retro, sobald alle da sind.",
        adminLinkHint:
          "Du bekommst außerdem einen privaten Moderationslink – damit moderierst du auch von einem anderen Gerät aus, etwa vom Rechner im Meetingraum.",
        create: "Board erstellen",
        creating: "Wird angelegt …",
        createFailed:
          "Board anlegen hat nicht geklappt. Versuch es noch einmal.",
        retry: "Noch mal versuchen",
        dataPath:
          "Nur auf deinen Befehl. Ziel: Cloudflare, gespeichert in der EU.",
        linkColumns: "Eigene Spalten aus dem Link: {{columns}}",
        linkColumnsDrop: "Stattdessen eine Vorlage nehmen",
        linkColumnsInvalid:
          "Die Spalten aus diesem Link ließen sich nicht lesen – wähl stattdessen eine Vorlage.",
        linkTemplateInvalid:
          "Die Vorlage aus diesem Link ist unbekannt – wähl hier eine aus.",
      },
      template: {
        "went-well": {
          name: "Klassisch – Lief gut / Zu verbessern / Action Items",
          hint: "Der universelle Standard. Passt für fast jede Sprint-Retro.",
        },
        "start-stop-continue": {
          name: "Anfangen / Aufhören / Weitermachen",
          hint: "Handlungsorientiert und selbsterklärend – super für neue Teams.",
        },
        "mad-sad-glad": {
          name: "Wütend / Traurig / Froh",
          hint: "Emotionaler Check – gut nach einem stressigen Sprint.",
        },
        "four-ls": {
          name: "4Ls – Gefallen / Gelernt / Gefehlt / Gewünscht",
          hint: "Ausgewogener Rückblick mit Lernfokus, ideal bei Meilensteinen.",
        },
        sailboat: {
          name: "Segelboot – Wind / Anker / Felsen / Insel",
          hint: "Visuelle Metapher für Antrieb, Bremsen, Risiken und Ziele.",
        },
        starfish: {
          name: "Seestern – Beibehalten / Weniger / Mehr / Aufhören / Anfangen",
          hint: "Feinere Justierung für erfahrene Teams.",
        },
        daki: {
          name: "DAKI – Weglassen / Hinzufügen / Beibehalten / Verbessern",
          hint: "Sortiert Gewohnheiten: was wegfällt, was dazukommt, was bleibt, was besser wird.",
        },
        "rose-bud-thorn": {
          name: "Rose / Knospe / Dorn",
          hint: "Highlights, keimende Ideen und Schmerzpunkte – schnell und behutsam.",
        },
        kalm: {
          name: "KALM – Beibehalten / Hinzufügen / Weniger / Mehr",
          hint: "Justiert, was das Team schon tut, statt neu anzufangen.",
        },
      },
      join: {
        title: "„{{board}}“ beitreten",
        yourName: "Dein Name",
        nameMissing: "Dein Name fehlt.",
        nameTaken:
          "In diesem Board heißt schon jemand „{{name}}“. Ergänze deinen Namen, etwa zu „{{name}} B.“",
        submit: "Beitreten",
      },
      lobby: {
        hint_one:
          "{{count}}\u00a0Person ist da. Teile den Link – starte die Retro, wenn alle da sind.",
        hint_other:
          "{{count}}\u00a0Personen sind da. Teile den Link – starte die Retro, wenn alle da sind.",
        memberHint:
          "Du bist drin. Die Moderation startet die Retro, sobald alle da sind.",
        carried: {
          title: "Offene Action Items aus der letzten Retro",
          hint: "Übernommen aus „{{name}}“ – schaut zu Beginn, wie es damit steht.",
          done: "erledigt",
        },
      },
      board: {
        share: "Link teilen",
        copy: "Kopieren",
        copied: "Kopiert",
        participants: "Wer ist da",
        facilitator: "Moderation",
        you: "du",
        offline: "offline",
        anonymous: "Anonym",
        anonymousHint:
          "Anonymes Board: Niemand sieht, wer welche Karte geschrieben hat – auch die Moderation nicht.",
      },
      adminLink: {
        label: "Moderationslink",
        private: "Privat",
        hint: "Dein Moderationslink – nur für dich. Damit übernimmst du die Moderation auf jedem Gerät. Nicht im Team-Chat teilen.",
        show: "Link anzeigen",
        notAccepted:
          "Dieser Moderationslink hat dir keine Moderationsrechte gegeben – vielleicht ist er unvollständig, oder dir wurde die Moderation auf diesem Board entzogen.",
        conflict:
          "Dieser Moderationslink passt nicht zu dem, den dieser Browser für dieses Board schon gespeichert hat. Er wurde ignoriert, der gespeicherte bleibt.",
      },
      invite: {
        button: "Einladen",
        title: "Team einladen",
        hint: "Mit diesem Link kommen alle ins Board, auch mitten in der Retro.",
        qrLabel: "QR-Code für den Team-Link",
        qrHint: "Für alle im Raum: Code mit dem Handy scannen und mitmachen.",
        enlarge: "QR-Code groß anzeigen",
        copyLink: "Link kopieren",
        linkSentence: "Link zum Beitreten:",
        qrFailed: "QR-Code nicht verfügbar – lade die Seite neu.",
        close: "Schließen",
      },
      phase: {
        stepOf: "Phase {{current}} von {{total}}",
        doneWord: "erledigt:",
        lobby: "Lobby",
        checkin: "Check-in",
        write: "Schreiben",
        present: "Vorstellen",
        group: "Gruppieren",
        vote: "Abstimmen",
        discuss: "Diskutieren",
        close: "Abschluss",
        done: "Fertig",
        next: "Weiter",
        startRetro: "Retro starten",
        finish: "Retro beenden",
      },
      phasePlan: {
        title: "Ablauf festlegen",
        memberTitle: "Ablauf dieser Retro",
        adminHint: "Wähle vor dem Start die optionalen Phasen aus.",
        memberHint: "Das ist der geplante Ablauf dieser Retro.",
        locked:
          "Der Ablauf ist gesperrt, da diese Retro bereits gestartet wurde.",
        checkin: {
          question: "Icebreaker-Frage",
          randomOnStart: "Beim Check-in eine zufällige Frage auswählen",
          randomize: "Jetzt eine zufällige Frage auswählen",
        },
        phase: {
          checkin: {
            title: "Check-in",
            description: "Mit einer Frage und Arbeitsvereinbarungen ankommen.",
          },
          write: {
            title: "Schreiben",
            description: "Beobachtungen zunächst privat sammeln.",
          },
          present: {
            title: "Vorstellen",
            description: "Die Karten nacheinander im Team teilen.",
          },
          group: {
            title: "Gruppieren",
            description:
              "Alle sortieren ähnliche Karten vor der Abstimmung zu Themen.",
          },
          vote: {
            title: "Abstimmen",
            description: "Karten mit Punkten priorisieren.",
          },
          discuss: {
            title: "Diskutieren & Action Items",
            description: "Karten besprechen und Action Items festhalten.",
          },
          close: {
            title: "Abschluss mit Kudos & ROTI",
            description: "Mit Wertschätzung und kurzer Bewertung abschließen.",
          },
        },
      },
      round: {
        title: "Runde",
        open: "Noch offen:",
        stillOpen: "noch offen",
        allDone: "Alle sind fertig.",
        all: "Alle {{count}}",
      },
      ready: {
        imDone: "Ich bin fertig",
        count: "{{done}} von {{total}} fertig",
      },
      continue: {
        title: "Trotzdem weiter?",
        ready_one: "{{names}} ist noch nicht fertig.",
        ready_other: "{{names}} sind noch nicht fertig.",
        presented_one: "{{names}} war noch nicht dran.",
        presented_other: "{{names}} waren noch nicht dran.",
        more: "{{count}} weitere",
        wait: "Noch warten",
        anyway: "Trotzdem weiter",
      },
      timer: {
        moderation: "Moderation",
        label: "Zeitbox",
        pause: "Pause",
        resume: "Fortsetzen",
        stop: "Stopp",
        extend: "+1\u00a0Min.",
        minutes: "{{count}}\u00a0Min.",
        sentence: {
          left: "Noch {{count}}\u00a0Min.",
          paused: "Zeit angehalten, noch {{count}}\u00a0Min.",
          up: "Zeit um.",
        },
      },
      note: {
        placeholder: "Notiz schreiben …",
        charsLeft_one: "Noch {{count}}\u00a0Zeichen.",
        charsLeft_other: "Noch {{count}}\u00a0Zeichen.",
        add: "Hinzufügen",
        edit: "Notiz bearbeiten",
        more: "Mehr zu dieser Notiz",
        write: "Notiz schreiben",
        writeIn: "Notiz schreiben: {{column}}",
        delete: "Notiz löschen",
        save: "Sichern",
        cancel: "Abbrechen",
        ghostWriting: "{{name}} schreibt …",
        notPresented: "Noch nicht vorgestellt",
        arrange: "Verschieben oder stapeln",
        moveTo: "Verschieben nach …",
        stackWith: "Stapeln mit …",
        position: "Position in der Zone",
        nudgeLeft: "Nach links verschieben",
        nudgeUp: "Nach oben verschieben",
        nudgeDown: "Nach unten verschieben",
        nudgeRight: "Nach rechts verschieben",
      },
      column: {
        addColumn: "Spalte hinzufügen",
        add: "Hinzufügen",
        namePlaceholder: "Name der Spalte",
        rename: "Spalte umbenennen",
        deleteOpen: "Spalte löschen …",
        deleteTitle: "Spalte löschen?",
        deleteText:
          "„{{name}}“ und alle Karten darin werden entfernt. Das lässt sich nicht rückgängig machen.",
        more: "Mehr zu {{name}}",
        previous: "Vorige Spalte",
        next: "Nächste Spalte",
        empty: "Noch keine Karte.",
        cards_one: "Karte",
        cards_other: "Karten",
        hide: "Vor dem Team verbergen",
        reveal: "Für das Team freigeben",
        hidden: "verborgen",
      },
      picker: {
        spin: "Rad drehen",
        startSlots: "Slots starten",
        chooseCard: "Verdeckte Karte wählen",
        chooseCardAria: "Karte {{index}} wählen",
        chooseCardHint: "Öffne rechts die Kartenauswahl",
        title: "Wer präsentiert als Nächstes?",
        cardDeckHint:
          "Wähle eine von {{count}} verdeckten Karten. Die Person wird erst danach fair ausgelost.",
        wheelLabel_one: "Glücksrad mit {{count}} Namen",
        wheelLabel_other: "Glücksrad mit {{count}} Namen",
        wheelLabelLanded_one:
          "Glücksrad mit {{count}} Namen, der Zeiger steht auf {{name}}",
        wheelLabelLanded_other:
          "Glücksrad mit {{count}} Namen, der Zeiger steht auf {{name}}",
        next: "Nächste Person",
        finishRound: "Runde abschließen",
        presenting: "{{name}} präsentiert",
        skip: "Überspringen",
        winner: "{{name}} ist dran",
        everyone: "Alle haben präsentiert",
        exclude: "{{name}} vom Rad nehmen",
        current: "dran",
        pick: "Auswählen",
        pickAria: "{{name}} auswählen",
        reset: "Zurücksetzen",
        resetAria: "{{name}} zurück in die Runde",
        resetRound: "Runde zurücksetzen",
      },
      rail: {
        online: "{{count}} online",
        teamCards_one: "{{count}}\u00a0Karte von anderen, noch verdeckt",
        teamCards_other: "{{count}}\u00a0Karten von anderen, noch verdeckt",
        donePresenting: "Fertig mit Vorstellen",
        doneCard: "Fertig",
        presented: "hat vorgestellt",
        excluded: "nicht im Rad",
        ready: "fertig",
      },
      canvas: {
        hint: "Doppelklick oder oben „Notiz“ zum Hinzufügen",
        addNote: "Notiz",
        pointers_one: "{{count}}\u00a0Person ist auf der Fläche.",
        pointers_other: "{{count}}\u00a0Personen sind auf der Fläche.",
        addNoteMenu: "Neue Notiz in einer Zone",
        addNoteIn: "Neue Notiz in „{{name}}“",
        occupied: "Durch eine andere Notiz belegt",
        zoomIn: "Vergrößern",
        zoomOut: "Verkleinern",
        fit: "Zentrieren",
        zoomLevel: "Zoom",
        resize: "Zone skalieren",
        zones: "Zonen",
        zonesTitle: "Zonen anordnen",
        zone: "Zone",
        zonePosition: "Position",
        zoneSize: "Größe",
        narrower: "Schmaler",
        shorter: "Niedriger",
        taller: "Höher",
        wider: "Breiter",
      },
      present: {
        round: {
          title: "Vorstellrunde",
          count: "{{done}} von {{total}} waren dran",
          now: "Gerade: {{name}}",
        },
        focus: {
          heading: "{{name}} stellt vor",
          count_one: "{{count}}\u00a0Karte",
          count_other: "{{count}}\u00a0Karten",
          empty: "Keine Karten in dieser Zone.",
        },
        interlude: {
          first: "Wer fängt an?",
          next: "Wer stellt als Nächstes vor?",
          member: "Die Moderation ruft gleich die nächste Person auf.",
          facilitator:
            "Ruf unter Moderation die nächste Person auf. Ihre erste Karte steht dann hier.",
        },
        spotlight: "{{name}} stellt diese Karte gerade vor",
        walkthrough: {
          nextCard: "Nächste Karte",
          position: "Karte {{index}} von {{total}}",
        },
        scoped: {
          hint: "Du siehst die Karten der anderen, sobald sie vorgestellt werden.",
          facilitator:
            "Nur du siehst die Karten, die noch niemand vorgestellt hat.",
        },
        anonymous:
          "Anonymes Board: Alle Karten liegen gleichzeitig offen, und niemand wird aufgerufen, die eigenen vorzustellen.",
      },
      focus: {
        label: "Fokusmodus",
        on: "Eine Karte nach der anderen",
        off: "Alle Karten zeigen",
      },
      group: {
        ungroup: "Aus Stapel lösen",
      },
      vote: {
        left: "Noch {{count}} von {{total}}\u00a0Stimmen.",
        allGiven: "Alle {{total}}\u00a0Stimmen vergeben.",
        settings: "Abstimmung",
        settingsTitle: "Abstimmung einstellen",
        votesPerPerson: "Stimmen pro Person",
        maxPerTarget: "Höchstens pro Karte",
        topN: "Top-Karten",
        apply: "Sichern",
        group: "Deine Stimmen für diese Karte",
        plus: "Stimme hinzufügen",
        minus: "Stimme entfernen",
        yours_one: "Deine Stimme: {{count}}",
        yours_other: "Deine Stimmen: {{count}}",
        voterMulti: "{{name}} ×{{count}}",
        voterLabel_one: "{{name}} hat {{count}}\u00a0Stimme gegeben",
        voterLabel_other: "{{name}} hat {{count}}\u00a0Stimmen gegeben",
        namesShown: "Namen werden mit dem Ergebnis gezeigt.",
        namesBlind: "Geheime Abstimmung – es werden keine Namen gezeigt.",
      },
      discuss: {
        queue: "Diskussion",
        votes_one: "{{count}}\u00a0Stimme",
        votes_other: "{{count}}\u00a0Stimmen",
        focusCard: "Diese Karte diskutieren",
        clearFocus: "Alle Karten zeigen",
        backToTop: "Zurück zu den Top-Themen",
      },
      action: {
        title: "Action Items",
        label: "Was nimmt sich das Team vor?",
        textMissing: "Action Item fehlt.",
        add: "Hinzufügen",
        owner: "Verantwortlich",
        ownerNone: "Keine",
        toggle: "Als erledigt markieren",
        delete: "Action Item löschen",
        empty:
          "Noch keine Action Items – haltet Entscheidungen beim Diskutieren fest.",
        carriedFrom: "aus „{{name}}“",
      },
      kudos: {
        title: "Wertschätzung",
        subtitle: "Endet positiv – schick einem Teammitglied etwas Liebe.",
        empty: "Noch kein Kudos. Du kannst als erste Person jemanden würdigen.",
        to: "An",
        reason: "Begründung",
        send: "Kudos senden",
        from: "– {{name}}",
        anonymous: "– anonym",
        anonymousSend: "Anonym senden",
        someone: "jemanden",
        everyone: "Alle",
        remove: "Kudo löschen",
        toName: "An {{name}}",
        kind: "Art",
        emoji: "Emoji einfügen",
        card: {
          "thank-you": "Danke",
          "great-job": "Super gemacht",
          "well-done": "Gut gemacht",
          congratulations: "Glückwunsch",
          "totally-awesome": "Absolut großartig",
        },
      },
      sheet: {
        close: "Schließen",
      },
      emoji: {
        title: "Emoji wählen",
      },
      gif: {
        add: "GIF",
        title: "GIF wählen",
        search: "GIFs suchen …",
        clear: "Suche leeren",
        dataPath:
          "Beim Tippen, nach einer kurzen Pause. Ziel: KLIPY (USA), über den RetroBeam-Server; die Bilder lädt dein Browser direkt von KLIPY.",
        loading: "Suche …",
        none: "Keine GIFs gefunden.",
        hint: "Tippe, um nach einem GIF zu suchen.",
        unavailable: "GIF-Suche ist für dieses Board nicht eingerichtet.",
        failed:
          "Die GIF-Suche hat nicht geantwortet. Versuch es gleich nochmal.",
        throttled:
          "Das sind gerade viele GIF-Suchen. Versuch es in ein paar Sekunden noch einmal.",
        quota:
          "Das GIF-Limit für diese Stunde ist erreicht. Es kommt innerhalb der Stunde zurück – die Retro läuft normal weiter.",
        remove: "GIF entfernen",
        // NOT translated: KLIPY's API terms require the literal string
        // "Powered by KLIPY" (plus their logo, still to be added). An
        // attribution string is a brand asset, not UI copy.
        poweredBy: "Powered by KLIPY",
      },
      menu: {
        more: "Mehr",
        backTo: "Zurück zu {{name}}",
        close: "Schließen",
        exportOpen: "Exportieren …",
        exportTitle: "Board exportieren",
        exportFormat: "Format",
        exportHint:
          "Nur auf deinen Befehl. Ziel: Datei an einem Ort deiner Wahl.",
        adminLinkOpen: "Moderationslink …",
        adminLinkTitle: "Moderationslink",
        templateLinkOpen: "Vorlage-Link …",
        templateLinkTitle: "Vorlage-Link",
        deleteOpen: "Board löschen …",
        deleteTitle: "Board löschen?",
        deleteText:
          "„{{name}}“ und alle Karten, Stimmen und Action Items werden entfernt. Das lässt sich nicht rückgängig machen.",
        deleteConfirm: "Löschen",
        exportScope: "Umfang",
        scope: {
          all: "Alles",
          summary: "Zusammenfassung",
        },
        includeAuthors: "Zeigen, wer was geschrieben hat",
        includeGifs: "GIFs mitnehmen",
        includeAuthorsAnonymous:
          "Wer eine Karte geschrieben und wer dafür gestimmt hat, bleibt auf diesem Board draußen.",
        rendering: "Wird erstellt …",
        imageFailed:
          "Das Bild konnte nicht erstellt werden. Versuche einen kleineren Umfang.",
        gifsEnabled: "GIFs erlauben",
        gifsEnabledHelp: "Alle dürfen GIFs einfügen. Sie kommen von KLIPY.",
        cursorsEnabled: "Live-Cursor (1\u00a0Aktualisierung/s)",
        cursorsHelp: "Alle sehen auf dem freien Board die Zeiger der anderen.",
        voterNamesEnabled: "Zeigen, wer gestimmt hat (nach der Auflösung)",
        voterNamesHelp: "Nach der Auflösung stehen die Namen an jeder Karte.",
        voterNamesLocked: "Ab Beginn der Abstimmung gesperrt.",
        voterNamesAnonymous: "Auf einem anonymen Board nicht verfügbar.",
        cursorsAnonymous:
          "Auf einem anonymen Board nicht verfügbar – ein Cursor würde zeigen, wer eine Karte platziert hat.",
        layout: "Board-Layout",
        layoutMode: {
          columns: "Spalten",
          canvas: "Canvas",
        },
        pickerStyle: "Auswahl-Stil",
        picker: {
          wheel: "Glücksrad",
          slots: "Slots",
          cards: "Karten",
        },
        duplicate: "Board duplizieren",
        duplicateName: "Kopie von {{name}}",
        followUp: "Folge-Retro vorbereiten",
        followUpName: "Folge-Retro: {{name}}",
        copyFailed: "Das hat nicht geklappt – versuch es noch einmal.",
        templateLink: "Als Vorlage-Link kopieren",
        templateLinkHint:
          "Ein /new-Link mit den sichtbaren Spaltennamen – keine Karten, sonst nichts.",
        templateLinkTooMany:
          "Ein Vorlage-Link fasst höchstens {{max}}\u00a0Spalten.",
        templateLinkNoVisible: "Keine sichtbaren Spalten für einen Link.",
        retentionNotice: "Löscht sich automatisch am {{date}}",
        retentionKept: "Dieses Board wird behalten (keine Auto-Löschung).",
        keepBoard: "Board behalten",
      },
      guide: {
        checkin: {
          facilitator:
            "Zum Aufwärmen die Frage in die Runde geben – dann weiter zum Schreiben.",
          member: "Zum Aufwärmen: beantworte die Frage, wenn du dran bist.",
        },
        write: {
          facilitator:
            "Alle schreiben. Weiter zur Vorstellrunde, wenn alle fertig sind.",
          member:
            "Schreib deine Karten – bis zur Vorstellrunde siehst nur du sie.",
          memberAnonymous:
            "Schreib deine Karten – vor der Vorstellrunde sieht sie niemand, und wer sie geschrieben hat, sieht nie jemand.",
          memberReady:
            "Du bist fertig. Bis alle so weit sind, kannst du noch Karten schreiben.",
        },
        present: {
          facilitator:
            "Bestimm, wer als Nächstes vorstellt – ähnliche Karten stapelt ihr, wenn alle dran waren.",
          member: "Wenn du gezogen wirst, stellst du deine Karten vor.",
          anonymous:
            "Lest alle Karten gemeinsam und stapelt ähnliche aufeinander.",
          you: "Du stellst gerade vor.",
          had: "Du warst schon dran – jetzt sind die anderen an der Reihe.",
          over: "Alle waren dran. Stapelt ähnliche Karten aufeinander.",
        },
        group: {
          facilitator:
            "Alle stapeln ähnliche Karten zu Themen. Wenn die Themen stehen, geht es zur Abstimmung.",
          member:
            "Zieh ähnliche Karten aufeinander, damit ihr über Themen abstimmt statt über einzelne Karten.",
        },
        vote: {
          facilitator:
            "Alle stimmen verdeckt ab. Weiter zur Diskussion, wenn alle fertig sind.",
          member:
            "Verteil deine Stimmen auf die Themen, die du am dringendsten besprechen willst.",
          memberDone:
            "Alle Stimmen vergeben. Bis zum Ende der Abstimmung kannst du sie noch umverteilen.",
        },
        discuss: {
          facilitator:
            "Geht die Top-Themen durch und haltet Action Items fest.",
          member: "Besprecht die Top-Themen und haltet Action Items fest.",
        },
        close: {
          facilitator:
            "Kudos und eine kurze Bewertung – danach beendest du die Retro.",
          member: "Verteil Kudos und bewerte die Retro.",
        },
      },
      roster: {
        makeFacilitator: "Zur Moderation machen",
        removeFacilitator: "Moderation entziehen",
        lastFacilitator: "Mindestens eine Person muss moderieren.",
        you: "(du)",
      },
      done: {
        title: "Retro abgeschlossen",
        retention:
          "Dieses Board ist schreibgeschützt und löscht sich am {{date}} automatisch – exportiere vorher, was ihr behalten wollt.",
        retentionKept:
          "Dieses Board ist schreibgeschützt und wird behalten – es löscht sich nicht automatisch.",
        export: "Ergebnis sichern",
        exportTitle: "Exportieren",
        rank: "Platz {{rank}} von {{total}}",
        votesChart: "Stimmen je Top-Thema",
        stat: {
          cards: "Karten",
          people: "Personen",
          actions: "Action Items",
        },
        moreFormats: "Weitere Formate",
        exportPdfHint:
          "Nur auf deinen Befehl. Ziel: PDF-Datei an einem Ort deiner Wahl.",
        copyRich: "Formatiert kopieren",
        copyRichHint:
          "Überschriften, Listen und die Tabelle der Action Items, zum Einfügen in ein Wiki wie Confluence.",
        copied: "Kopiert. Füg es dort ein, wo du es behalten willst.",
        copyFailed: "Kopieren hat nicht geklappt. Nimm stattdessen Markdown.",
        scopeHint: {
          summary: "Top-Themen und Action Items.",
          all: "Alle Karten, die Action Items und die Kudos.",
        },
        topTopics: "Top-Themen",
        topTopicsHint: "Aus der Abstimmung, meiste Stimmen zuerst.",
        allCards: "Alle Karten",
        followUp: "Folge-Retro vorbereiten",
        followUpHint_one:
          "Übernimmt das offene Action Item und die Spalten dieses Boards – ohne Karten, ohne Namen.",
        followUpHint_other:
          "Übernimmt die {{count}} offenen Action Items und die Spalten dieses Boards – ohne Karten, ohne Namen.",
        followUpHintNone:
          "Übernimmt die Spalten dieses Boards – offene Action Items gibt es keine.",
        followUpHintCapped:
          "Übernimmt die ältesten {{cap}} der {{count}} offenen Action Items und die Spalten dieses Boards – ohne Karten, ohne Namen.",
        followUpFailed:
          "Die Folge-Retro ließ sich nicht anlegen – versuch es noch einmal.",
      },
      deleted: {
        title: "Board gelöscht",
        body: "Dieses Retro-Board wurde gelöscht.",
      },
      checkin: {
        icebreaker: "Check-in",
        noQuestion: "Aufwärmen …",
        shuffle: "Neue Frage",
        primeDirectiveTitle: "Die oberste Direktive",
        primeDirectiveSource: "Norman L. Kerth, Project Retrospectives (2001)",
        hideDirective: "Oberste Direktive ausblenden",
        primeDirective:
          "Ungeachtet dessen, was wir herausfinden, verstehen und glauben wir aufrichtig, dass jede und jeder die bestmögliche Arbeit geleistet hat – angesichts des damaligen Wissensstands, der Fähigkeiten, der verfügbaren Ressourcen und der jeweiligen Situation.",
        agreements: "Arbeitsvereinbarungen",
        agreementsDefault:
          "• Vegas-Regel – was hier gesagt wird, bleibt hier\n• Probleme angreifen, nicht Personen\n• Immer nur ein Gespräch\n• Jede Stimme zählt",
        edit: "Bearbeiten",
      },
      roti: {
        title: "Wie war die Retro?",
        question: "War diese Retro deine Zeit wert?",
        rating: "Bewertung:",
        value: "{{average}} von 5",
        responses_one: "{{count}}\u00a0Antwort",
        responses_other: "{{count}}\u00a0Antworten",
        pending_one:
          "{{count}}\u00a0Antwort bisher · der Durchschnitt wird zum Abschluss geteilt",
        pending_other:
          "{{count}}\u00a0Antworten bisher · der Durchschnitt wird zum Abschluss geteilt",
        tooFew: "Zu wenige Antworten, um den Durchschnitt anonym zu teilen.",
        anonymous:
          "Anonym – nur der Durchschnitt wird geteilt, einmal am Ende.",
      },
      icebreaker: {
        "one-word": "Beschreibe diesen Sprint in einem Wort.",
        weather:
          "Wie ist dein Wetterbericht für den Sprint? (sonnig, stürmisch, neblig …)",
        "sprint-emoji": "Welches Emoji fasst deinen Sprint zusammen?",
        "energy-level": "Wie ist dein Energielevel gerade, 1 bis 10?",
        highlight: "Was war dein Highlight des Sprints?",
        learned: "Was hast du kürzlich gelernt?",
        superpower: "Wenn du diesen Sprint eine Superkraft hättest – welche?",
        "movie-title": "Wäre dieser Sprint ein Film, wie hieße er?",
        song: "Welcher Song beschreibt deine Woche?",
        animal: "Welches Tier passt heute zu deiner Stimmung?",
        "gif-week": "Welches GIF fasst deine Woche zusammen?",
        grateful: "Wofür bist du diesen Sprint dankbar?",
        surprise: "Was hat dich diesen Sprint überrascht?",
        "coffee-count": "Wie viele Kaffees hat dieser Sprint gekostet?",
        weekend: "Worauf freust du dich am Wochenende?",
        "hidden-talent":
          "Verrate ein verstecktes Talent, das hier niemand kennt.",
        "if-color": "Welche Farbe hat deine Stimmung heute?",
        "proud-of": "Worauf bist du aus diesem Sprint stolz?",
        recharge: "Wie tankst du nach einem harten Sprint auf?",
        "one-wish": "Ein Wunsch für den nächsten Sprint?",
        "team-word": "Ein Wort für das Team in diesem Sprint?",
        "looking-forward": "Worauf freust du dich im nächsten Sprint?",
        "waffle-or-pancake":
          "Waffeln oder Pfannkuchen – und warum ist das wichtig?",
        "desert-island": "Welches Tool nähmst du auf eine einsame Insel mit?",
      },
      status: {
        connecting: "Verbinde …",
        offline: "Verbindung verloren – verbinde neu …",
      },
      notFound: {
        title: "Board nicht gefunden",
        body: "Dieses Board existiert nicht oder wurde gelöscht.",
        home: "Neues Board erstellen",
      },
      lookupFailed: {
        title: "Board nicht erreichbar",
        body: "Das Board ist vermutlich in Ordnung – nur die Anfrage an den Server kam nicht durch. Prüfe deine Verbindung und versuche es erneut.",
        retry: "Noch mal versuchen",
      },
      undo: {
        word: "Rückgängig",
        note: "Notiz gelöscht",
        action: "Action Item gelöscht",
        kudo: "Kudo gelöscht",
        many: "{{count}} Einträge gelöscht",
        failed: "Das ließ sich nicht mehr zurückholen.",
      },
      reject: {
        title: "Das hat nicht geklappt",
        PHASE_LOCKED: "Das geht in dieser Phase nicht.",
        NOT_ADMIN: "Das kann nur die Moderation.",
        NOT_AUTHOR: "Du kannst nur deine eigenen Karten ändern.",
        NOT_FOUND: "Diese Karte gibt es nicht mehr.",
        CONFLICT: "Jemand hat das gleichzeitig geändert. Versuch es nochmal.",
        INVALID: "Das hat nicht funktioniert – das Board wurde aktualisiert.",
        VOTE_BUDGET: "Du hast alle Stimmen vergeben.",
        RATE_LIMIT: "Zu viele Aktionen auf einmal. Kurz durchatmen.",
        CURSOR_BUDGET:
          "Live-Cursor sind zum Schutz des Free-Tier-Budgets für heute pausiert. Alles andere funktioniert weiter.",
        dismiss: "Schließen",
      },
      update: {
        available: "Auf dem Server läuft eine neuere Version von RetroBeam.",
        reload: "Neu laden",
      },
      error: {
        title: "Die Seite ließ sich nicht anzeigen",
        body: "Das Board selbst ist sicher – es liegt auf dem Server. Neu laden verbindet dich wieder.",
        reload: "Board neu laden",
        details: "Details",
      },
      feedback: {
        label: "Rückmeldung geben",
        title: "Rückmeldung geben",
        stepBefore: "Schritt ",
        stepAfter: " von 2",
        close: "Schließen",
        kindLegend: "Worum geht es?",
        optional: "(freiwillig)",
        kinds: {
          fehler: "Fehler",
          wunsch: "Wunsch",
          frage: "Frage",
        },
        kindHints: {
          fehler: "Etwas geht nicht",
          wunsch: "Eine Idee, ein Wunsch",
          frage: "Wie geht das, wo finde ich …",
        },
        back: "Zurück",
        textLabel: "Was ist passiert?",
        textHelp: "Was hast du gemacht, was hast du erwartet? Ein Satz reicht.",
        pictures: "Bilder",
        pictureName: "Bild deiner Ansicht",
        pictureUnseen: "Geht erst mit, wenn du es angesehen hast.",
        pictureSeen: "Angesehen, geht mit.",
        look: "Ansehen",
        drop: "Weglassen",
        add: "Bild hinzufügen",
        contextTitle: "Was mitgeht",
        contextNames: {
          version: "Version",
          view: "Ansicht",
          browser: "Browser",
          os: "System",
          viewport: "Fenster",
          theme: "Darstellung",
          locale: "Sprache",
          recentErrors: "Letzte Fehler",
        },
        note: "Öffentlich auf GitHub, ohne deinen Namen. Keine persönlichen Daten hineinschreiben.",
        send: "Senden",
        doneTitle: "Danke, ist angekommen.",
        doneBefore: "Deine Rückmeldung steht jetzt als ",
        doneLink: "Issue #",
        doneAfter: " auf GitHub. Dort siehst du, wenn sich etwas tut.",
        editorTitle: "Bild ansehen",
        editorHint:
          "Was privat markiert ist, ist schon schwarz. Zieh über alles, was sonst nicht öffentlich werden soll.",
        tools: "Werkzeuge",
        redact: "Schwärzen",
        mark: "Markieren",
        undo: "Rückgängig",
        apply: "Übernehmen",
      },
      site: {
        skipToContent: "Zum Inhalt",
        language: "Sprache",
        theme: "Hell oder Dunkel",
        board: "Board",
        settings: "Einstellungen",
      },
      settings: {
        title: "Einstellungen",
        groupYou: "Für dich",
        groupBoard: "Für dieses Board",
        groupData: "Daten",
        dataDevice:
          "Die Einstellungen unter „Für dich“ bleiben auf diesem Gerät, ebenso dein Name und dein Schlüssel zu diesem Board.",
        dataBoard:
          "Notizen, Stimmen und Namen liegen auf dem Board: bei Cloudflare, gespeichert in der EU.",
        light: "Licht am Hauptknopf",
        lightHelp:
          "Das Licht zeigt, wann es weitergehen kann. Die Wörter sagen dasselbe.",
        leftHand: "Hauptknopf links",
        leftHandHelp:
          "Für die linke Hand: Der Hauptknopf steht links statt rechts.",
        themeSystem: "Wie das System",
        themeLight: "Hell",
        themeDark: "Dunkel",
        back: "Zurück zum Board",
        motion: "Bewegung immer reduzieren",
        motionHelp:
          "Neues erscheint dann ohne Bewegung, es wird nur eingeblendet. Gilt auch, wenn das Gerät Bewegung zulässt.",
        timerSound: "Ton, wenn die Zeit um ist",
        timerSoundHelp:
          "Ein kurzer Ton auf diesem Gerät, wenn die Zeitbox abläuft; beim Einschalten hörst du ihn einmal. Browser spielen ihn erst ab, wenn du seit dem Laden einmal in die Seite geklickt oder getippt hast.",
        languageName: { de: "Deutsch", en: "English" },
      },
      pageNotFound: {
        title: "Diese Seite gibt es nicht.",
        body: "Vielleicht ist der Link unvollständig – Board-Links sehen so aus: {{host}}/board/…",
        home: "Zur Startseite",
      },
      landing: {
        lede: "Eine Person moderiert, RetroBeam führt euer Team Schritt für Schritt durch die Retro, kostenlos und ohne Anmeldung.",
        description:
          "Alle schreiben erst verdeckt, das Glücksrad entscheidet, wer vorstellt, dann wird verdeckt abgestimmt, und ihr haltet Action Items fest. Ohne Testphase und ohne Board-Limit.",
        cta: "Retro-Board erstellen",
        ctaHint: "Nur einen Boardnamen eingeben · kein Account nötig",
        trustChips: {
          private:
            "Fremde Notizen verlassen den Server erst, wenn sie dran sind",
          anonymous: "Anonym möglich",
          eu: "Speicherort: Cloudflare · Rechtsraum EU",
          deletes: "Löscht sich standardmäßig nach 90\u00a0Tagen",
          openSource: "Open Source",
        },
        howTitle: "So läuft eine Retro",
        howRoles:
          "Du moderierst und schaltest die Phasen weiter; dein Team braucht nur den Link.",
        steps: {
          share: {
            title: "Link teilen.",
            text: "Board erstellen, Link in den Team-Chat, Namen eintippen – drin.",
          },
          write: {
            title: "Schreiben · Vorstellen",
            text: "Alle schreiben erst für sich. Niemand sieht fremde Notizen, bis das Glücksrad die Person aufruft, die als Nächstes vorstellt.",
          },
          decide: {
            title: "Abstimmen · Diskutieren · Abschluss",
            text: "Verdeckt abstimmen, die Top-Karten diskutieren und Action Items festhalten – zum Abschluss Kudos und eine kurze Bewertung, ob sich die Retro gelohnt hat.",
          },
        },
        preview: {
          label: "Beispiel: ein Board in der Schreibphase",
          boardName: "Sprint 42",
          note1:
            "Pairing am Donnerstag hat den Bug in zwanzig Minuten gefunden.",
          note2: "Die Review-Queue ist wieder zu lang.",
          note3: "Täglicher Review-Slot um 11\u00a0Uhr",
          author1: "Mira",
          author2: "Mira",
          author3: "Mira",
          hiddenNotes_one:
            "+{{count}}\u00a0Notiz von anderen – verborgen bis zur Vorstellrunde",
          hiddenNotes_other:
            "+{{count}}\u00a0Notizen von anderen – verborgen bis zur Vorstellrunde",
        },
        whyTitle: "Warum RetroBeam",
        why: {
          private: {
            title: "Privat heißt privat.",
            text: "Fremde Notizen verlassen den Server erst, wenn sie dran sind – nicht nur im Browser versteckt. Speicherort: Cloudflare, Rechtsraum EU.",
          },
          nothing: {
            title: "Nichts zu verwalten.",
            text: "Kein Account, keine Sitzlizenzen; standardmäßig löschen sich Boards nach 90\u00a0Tagen von selbst.",
          },
          guided: {
            title: "Geführt, und trotzdem Spaß.",
            text: "Eine Phasenleiste führt durch die Retro; Glücksrad und Slots entscheiden, wer dran ist.",
          },
          languages: {
            title: "Deutsch und Englisch.",
            text: "Jede Person wählt ihre Sprache selbst, auch mitten in der Retro.",
          },
        },
        faqTitle: "Fragen",
        faqGroups: {
          basics: "Erste Schritte",
          privacy: "Datenschutz und Sichtbarkeit",
          openSource: "Teams und Open Source",
        },
        faq: {
          cost: {
            q: "Was kostet das – und wo ist der Haken?",
            a: "Nichts: keine Bezahlpläne, keine Werbung, keine Board-Obergrenze. Der Haken: RetroBeam läuft auf dem kostenlosen Tarif von Cloudflare, und der hat ein Tageskontingent für die ganze Instanz. Wenn an einem Tag ungewöhnlich viele Teams Retro machen, kann es knapp werden – ab Mitternacht UTC geht es weiter, und wer das nicht riskieren will, hostet selbst.",
          },
          account: {
            q: "Brauche ich einen Account oder muss ich etwas installieren?",
            a: "Nein. Link öffnen, Namen eintippen, drin – keine Accounts, keine E-Mail-Abfrage, keine Erweiterung. Es läuft in aktuellen Browsern; getestet wird mit Chromium, Firefox und WebKit.",
          },
          where: {
            q: "Wo liegen die Daten?",
            a: "Jedes Board liegt in einem eigenen Cloudflare Durable Object, das beim Erstellen auf die EU festgelegt wird: Dauerhafter Board-Speicher und BoardRoom-Logik bleiben im Rechtsraum EU. Offen gesagt: Cloudflare ist ein US-Unternehmen, und deine Verbindung sowie Teile der Anfrageverarbeitung laufen über den nächstgelegenen Cloudflare-Knoten, der außerhalb der EU liegen kann. Die Auftragsverarbeiter stehen in der Datenschutzerklärung.",
          },
          howLong: {
            q: "Wie lange bleiben die Daten?",
            a: "90\u00a0Tage ab Erstellung, dann löscht sich das Board von selbst. Die Moderation kann es jederzeit sofort löschen – oder ausdrücklich behalten, dann läuft keine Frist mehr. Empfehlung: Am Ende exportieren, dann löschen; der Export lässt Namen standardmäßig weg.",
          },
          whoReads: {
            q: "Wer kann meine Notizen lesen – und wann?",
            a: "In der Schreibphase niemand, auch nicht die Moderation: Der Server schickt fremde Notizen gar nicht erst an andere Browser. In der Vorstellrunde bekommt das Team die Karten einer Person aus den sichtbaren Spalten, sobald das Glücksrad sie aufruft – auf einem anonymen Board alle auf einmal. Danach sehen alle mit dem Link das freigegebene Board; Spalten, die die Moderation ausgeblendet lässt, bleiben nur für sie sichtbar. Der Link ist der einzige Schlüssel, also gib ihn nur deinem Team.",
          },
          facilitator: {
            q: "Sieht die Moderation mehr als das Team?",
            a: "In der Schreibphase nicht. In der Vorstellrunde ja: Die Moderation sieht von Anfang an das ganze Board, samt Namen, weil sie die Runde leitet und wissen muss, was noch kommt. Auf einem anonymen Board bekommen alle sofort alle Karten, und niemand – auch die Moderation nicht – sieht Namen. Sobald alle vorgestellt haben, sehen alle dieselben sichtbaren Spalten; Spalten, welche die Moderation ausgeblendet lässt, bleiben nur für sie sichtbar.",
          },
          hideAuthors: {
            q: "Kann ich ausblenden, wer welche Karte geschrieben hat?",
            a: "Ja – setz beim Anlegen den Haken bei „Anonymes Board“. Dann sieht niemand, wer welche Karte geschrieben hat, auch die Moderation nicht: Der Server schickt die Urheberschaft einer Karte nur an die Person, die sie geschrieben hat, niemand wird zum Vorstellen der eigenen Karten aufgerufen, Namen bei der Abstimmung bleiben aus, und der Export lässt die Namen weg. Das wird beim Anlegen entschieden und lässt sich danach in keine Richtung ändern – so schreiben alle unter demselben Versprechen. Wer auf dem Board ist und wer „fertig“ gemeldet hat, bleibt sichtbar. Auf einem normalen Board stehen die Namen an den Karten, sobald sie aufgedeckt sind, und das Abstimmungsergebnis zeigt standardmäßig, wer wofür gestimmt hat – die Abstimmungsleiste sagt das, bevor jemand abstimmt, und die Moderation kann es abschalten. Kudos und die ROTI-Umfrage am Ende kannst du auf jedem Board anonym abgeben.",
          },
          gifs: {
            q: "Was ist mit den GIFs?",
            a: "Die GIF-Suche läuft über KLIPY, einen US-Anbieter; Suchbegriffe gehen über unseren Server, KLIPY sieht also weder deine IP-Adresse noch wer sucht. Die Bilder selbst lädt dein Browser aber direkt von KLIPYs CDN – und dabei sieht deren CDN deine IP-Adresse. Wer das vermeiden will, lässt GIFs von der Moderation abschalten, bevor jemand eines einfügt. Das verhindert Suchen und neue GIFs; bereits eingefügte GIFs werden bis zum Entfernen weiter von KLIPY geladen.",
          },
          selfHost: {
            q: "Kann ich RetroBeam selbst hosten?",
            a: "Ja. Es ist ein Cloudflare Worker plus ein Durable Object pro Board, ohne separaten Datenbankdienst, und läuft auch bei dir auf dem kostenlosen Tarif; die Schritte stehen im README auf GitHub. Für die GIF-Suche brauchst du einen eigenen KLIPY-Schlüssel – ohne ihn ist sie einfach aus.",
          },
          license: {
            q: "Unter welcher Lizenz steht der Code?",
            a: "AGPL-3.0-or-later. Du darfst RetroBeam nutzen, verändern und weitergeben; wer eine veränderte Version für andere über das Netz betreibt, muss diesen Personen den Quelltext anbieten. Der Quelltext der Version, die gerade hier läuft, ist im Footer verlinkt.",
          },
          commercial: {
            q: "Ist das ein kommerzielles Angebot?",
            a: "Nein. RetroBeam ist das private Projekt einer Person – keine Firma dahinter, keine Bezahlpläne, keine Werbung, und es werden keine Daten verkauft. Die Infrastruktur läuft auf Cloudflares kostenlosem Tarif; die übrigen Kosten, etwa für die Domain, trage ich selbst.",
          },
          work: {
            q: "Darf ich das im Unternehmen einsetzen – und was sagt der Betriebsrat?",
            a: "Technisch und lizenzrechtlich ja; ob dein Unternehmen es freigibt, entscheidet dein Unternehmen. In Deutschland fällt ein Tool mit Live-Anwesenheit und Notizen pro Person unter die Mitbestimmung (§ 87 Abs. 1 Nr. 6 BetrVG) – sprich den Betriebsrat also vorher an; die Datenaufstellung, die Auftragsverarbeiter und die Sache mit der Moderation stehen in docs/05 im Repository. Ehrlicherweise: Für retrobeam.de gibt es keinen Vertrag, keine Zusagen und keinen Auftragsverarbeitungsvertrag – wer das braucht, hostet selbst.",
          },
        },
        closingTitle: "Deine nächste Retro, in einer Minute vorbereitet.",
        closingText:
          "Board anlegen, Link in den Team-Chat, loslegen. Kostenlos und ohne Account.",
        notice:
          "Kein kommerzielles Angebot: RetroBeam ist ein privates Open-Source-Projekt von Sebastian Grundhöfer, keine Firma.",
      },
      legal: {
        notice:
          "Freie Software unter AGPL-3.0-or-later: Weitergabe und Änderung erlaubt, ohne Gewährleistung.",
        source: "Quelltext der hier laufenden Version",
        fonts: "Schriften:",
        fontSans: "Sans",
        fontMono: "Mono",
        siblings: "Vom selben Entwickler:",
        privacy: "Datenschutz",
        privacyTitle: "Datenschutzerklärung",
        imprint: "Impressum",
        imprintTitle: "Impressum",
        accessibility: "Barrierefreiheit",
        accessibilityTitle: "Barrierefreiheit",
        updated: "Stand:",
      },
    },
  },
} as const;

// Runs at module evaluation — storage-blocked contexts (hardened profiles,
// third-party iframes) throw on localStorage access and must not blank the app.
function initialLanguage(): "de" | "en" {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === "de" || stored === "en") return stored;
    const legacy = localStorage.getItem(LEGACY_LANG_KEY);
    localStorage.removeItem(LEGACY_LANG_KEY);
    if (legacy === "de" || legacy === "en") {
      localStorage.setItem(LANG_KEY, legacy);
      return legacy;
    }
  } catch {
    // fall through to the navigator language
  }
  return navigator.language.toLowerCase().startsWith("de") ? "de" : "en";
}

// index.html ships lang="de" (its static fallback text and link-preview tags
// are German); screen readers and hyphenation pick their pronunciation/rules
// from it, so it has to follow the actual UI language — on load and on every
// switch. The legal pages are the exception: their path decides their
// language, so LegalPage.tsx sets it from the path and hands it back on leaving.
function syncDocumentLanguage(lang: string): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lang.startsWith("de") ? "de" : "en";
  }
}

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage(),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});
syncDocumentLanguage(i18n.language);

export function setLanguage(lang: "de" | "en"): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // storage unavailable — the choice just won't persist
  }
  syncDocumentLanguage(lang);
  void i18n.changeLanguage(lang);
  // sebaro's contract for a stored language choice (spec/03 §6.6): its
  // scripts and any listener learn the new language from this event.
  document.dispatchEvent(
    new CustomEvent("sb-language-change", { detail: { lang } }),
  );
}

/** Exported for the DE/EN parity test — not part of the runtime surface. */
export const translationResources = resources;

export default i18n;
