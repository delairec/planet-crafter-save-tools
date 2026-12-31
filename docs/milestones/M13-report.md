# REPORT planet_crafter_save_tools_M13

- MILESTONE: M13
- PROJECT: planet_crafter_save_tools
- TASK_ROW: T151 merged #321
- TASK_ROW: T153 merged #322
- TASK_ROW: T154 merged #323
- STATISTIC: tasks 3
- STATISTIC: merged 3
- STATISTIC: parked 0
- STATISTIC: runs 8
- STATISTIC: files 62
- STATISTIC: insertions 3197
- STATISTIC: deletions 111
- STATISTIC: rounds to pass T151 2
- STATISTIC: rounds to pass T153 1
- STATISTIC: rounds to pass T154 2
- STATISTIC: escapes 0 of 3
- GRAPH: T152 after T151
- GRAPH: T153 after T151
- GRAPH: T154 after T151
- GRAPH: T154 after T153
- INSTRUCTIONS_CHANGE: docs/awawa-project-methodology/decisions.awawa +155 -5
- INSTRUCTIONS_CHANGE: docs/awawa-project-methodology/tasks.awawa +94 -5
- NARRATIVE: M13 delivered its three tasks: T151 (#321), T153 (#322) and T154 (#323) are merged into integration/save-manager-history, none parked, none failed
- NARRATIVE: The milestone is not on master yet: the pull request list read on 2026-12-28 at 17:43 UTC holds no pull request from integration/save-manager-history to master, so merging it there is the step that remains
- NARRATIVE: The site now offers to keep the last five saves loaded in the browser (T151), to clear them from every page (T153), and to remove each one 7 or 30 days after its last load (T154)
- NARRATIVE: The tasks ran one after the other, as their dependencies require: T151 started at 14:55 UTC and the last review ended at 17:40 UTC on 2026-12-28
- NARRATIVE: T152, the fourth task naming M13, was not part of the wave: it was archived undelivered on 2026-12-27, so an address typed by hand still drops the loaded save and a merge result not yet downloaded
- NARRATIVE: Went well: T153 passed its first review with no finding
- NARRATIVE: Went well: the six findings raised on T151 and T154 were all fixed in one remediation each, and the second review of each passed with no finding
- NARRATIVE: Went well: the seven checks listed on each of the three pull requests succeeded
- NARRATIVE: Went wrong, T151: the review asked for changes on one medium and three low findings; the medium one was that no test exercised a storage failure the browser reports after the call, such as a write refused for lack of room
- NARRATIVE: Went wrong, T154: the review asked for changes on one medium and one low finding; the medium one was a regression on T151, every page rewriting the whole history when it opened, so that a refused write hid saves that were still readable
- NARRATIVE: Went wrong, T154: the low finding was that a save past its delay could still be loaded for up to a minute on a page left open; Load again now checks the clock when pressed, and the list is checked every second
- NARRATIVE: Went wrong, T151: the first automatic check of the pull request failed because the task was still marked todo and named no pull request; the next commit checked, 15 minutes later, passed
- NARRATIVE: Both medium findings concern a browser that refuses to store, a case that none of the 15 SPEC lines of the three tasks mentions
- NARRATIVE: Cost recorded by the ledger: 16.91 USD, 218 turns and 76 minutes of run time over 8 runs, all ended done; T151 took 10.88 USD, T153 1.73 USD, T154 4.30 USD
- NARRATIVE: That cost is a lower bound: the 8 runs are the build of T151, five reviews and two remediations; the ledger collected holds no finished build run for T153 nor for T154
- NARRATIVE: Gap: T153 and T154 were each checked at two or more commits before their first review verdict, and the evidence does not say what changed between them
- NARRATIVE: Gap: the evidence names a passing run of the browser scenarios on chromium, firefox and webkit for T151 only (run 52329987401); no check listed on the pull requests is named after them, so confirm that those of T153 and T154 ran before the merge into master
- NARRATIVE: Next wave: write what the page does when the browser refuses to read or write into the SPEC of any task that stores data
- NARRATIVE: Next wave: mark the task implemented, with its pull request number, before the pull request is first checked
- NARRATIVE: Next wave: find out why the build runs of T153 and T154 left no finished run in the ledger, since their cost is missing from this report
- SAMPLING: packages/ui-save-manager/src/providers/KeptSavesProvider.tsx (+116): it held the medium finding of T154; read what a page does at opening when the removal of an expired save is refused, and the check of the list repeated every second
- SAMPLING: packages/ui-save-manager/src/lib/updateKeptSaves.ts, readKeptSaves.ts and openSaveManagerDatabase.ts (53 lines together): their failure handlers got scenarios only after the review of T151, whose answer says they were not seen failing and that removing each handler was not tried
- SAMPLING: packages/ui-save-manager/src/hooks/useSaveLoad.ts (+75) with components/LoadSaveSection.tsx (+9 -61): the loading of a picked file now shares this path with the kept saves, so an error here also reaches readers who keep nothing
- SAMPLING: packages/ui-save-manager/src/components/ClearHistoryConfirmation.tsx (+75): it deletes the reader's saves and closes the loaded one, and T153 had a single review; check what each of the choices calls
- SAMPLING: docs/awawa-project-methodology/decisions.awawa (+155 -5): the review of T151 amended TheKeptSavesLiveInOneRecordOfABrowserDatabase and ALoadingStateIsObservedByHoldingTheFileRead; check that you agree with both amendments
- SAMPLING: packages/ui-save-manager/CHANGELOG.md (+0 -6): the milestone adds three features, yet this file only loses lines; the evidence does not say why
- SAMPLING: scripts/guards/ui/check-color-contrast.ts (+7): a quality guard changed along with the features it checks; confirm that the added lines extend the check and exempt nothing

## Manual tests

| # | test |
| --- | --- |
| 1 | T151: while saves are not kept, the Load save page offers a Remember saves button; it opens a modal warning that the saves kept, player names included, stay in this browser for anyone using this computer, with a Confirm and a Cancel button, Cancel closing it and keeping nothing |
| 2 | T151: once confirmed, the Remember saves button is gone, and the save loaded, if any, and every save loaded next are kept in the browser, the last five loaded; a sixth drops the oldest, and a kept save loaded again moves to the top instead of taking a second place |
| 3 | T151: the saves kept survive a reload of the page and a new visit; the Load save page lists them newest first, each by its file name and the date it was loaded, with a button that loads it again and a button that removes it from the browser |
| 4 | T151: a save loaded again goes through the validation of a picked file, its warnings and errors shown the same way, and opens the Overview page once it validates |
| 5 | T153: while saves are kept, the left menu shows a Clear history button on every page, under the save identity when a save is loaded and at the same place in the menu when none is |
| 6 | T153: while saves are kept, the Load save page shows a second Clear history button beside the list of the saves kept, whether a save is loaded or not |
| 7 | T153: both buttons are absent while saves are not kept, and both open the same confirmation modal, with a Stop storing saves in this browser checkbox; Cancel closes it and changes nothing |
| 8 | T153: opened with no save loaded, the modal offers Confirm, which removes every kept save, and Cancel |
| 9 | T153: opened with a save loaded, the modal offers three choices: remove every kept save and close the loaded save, remove every kept save and leave the loaded save open, or Cancel |
| 10 | T153: once the loaded save is closed, the menu no longer shows its identity and its pages, and a page that showed it gives way to the Load save page |
| 11 | T153: once the saves are removed with the box checked, the saves loaded next are no longer kept, both Clear history buttons disappear and the Load save page offers Remember saves again; with the box unchecked, the saves loaded next are kept |
| 12 | T154: the Remember saves modal offers two retention delays, 7 days and 30 days, 7 days preselected, and says that a kept save is removed once the delay has passed since it was last loaded, and that the browser may remove it sooner |
| 13 | T154: a kept save whose last load is older than the delay chosen is removed from the browser at the next visit or reload of any page of the site, and the Load save page never lists it nor loads it |
| 14 | T154: loading a kept save again starts its delay anew |
| 15 | T154: the delay chosen survives a reload of the page and a new visit, and a Clear history confirmed without stopping the storage; once the storage is stopped, Remember saves offers the choice again, 7 days preselected |

## Tester steps

| # | test |
| --- | --- |
| 1 | T151, before you start: have six different valid save files ready and use a browser profile where Remember saves was never confirmed. Open the Load save page and press Remember saves: a window warns that the saves, player names included, stay in this browser for anyone using this computer. Press Cancel, load a save, return to the Load save page: no kept save is listed and Remember saves is still offered |
| 2 | T151: with a save loaded, press Remember saves, then Confirm: the button disappears and that save is listed. Load five other files one by one: the list holds five saves and the first one is gone. Load again the save at the bottom of the list: it moves to the top and appears only once |
| 3 | T151: with several saves kept, reload the page, then close the browser and come back: the list is the same, newest first, each line with a file name and a load date. Remove one save and reload: it does not come back and the others are still there |
| 4 | T151: press Load again on a kept save that is valid: the Overview page opens on it. Repeat with a kept save that gives a warning when picked as a file: the same warning appears |
| 5 | T153: with saves kept and one loaded, visit each page of the menu: Clear history stands under the save identity on all of them. Reload so that no save is loaded: Clear history is still in the menu, under the Tools group |
| 6 | T153: open the Load save page with saves kept, once with a save loaded and once after a reload with none: both times a second Clear history button stands beside the list |
| 7 | T153: in a browser where saves are not kept, check that there is no Clear history button in the menu or on the Load save page. Start keeping saves, then press each of the two buttons in turn: the same window opens, with a Stop storing saves in this browser checkbox. Press Cancel: the list and the loaded save are unchanged |
| 8 | T153: reload so that no save is loaded and press Clear history: the window offers Confirm and Cancel only. Press Confirm: the list is empty, and still empty after a reload |
| 9 | T153: load a save and press Clear history: the window offers three choices, clear and close the save, clear and leave it open, or Cancel. Choose to leave it open: the kept saves are gone and you are still on the page of the loaded save |
| 10 | T153: load a save, go to its Overview page, press Clear history and choose to close the save: the Load save page replaces the Overview page, and the menu no longer shows the save identity nor its pages |
| 11 | T153: clear the history with the checkbox ticked: both Clear history buttons disappear, Remember saves is offered again, and a save loaded next is not listed. Keep saves again, clear with the checkbox unticked, load a save: it is listed |
| 12 | T154: press Remember saves in a browser where saves are not kept: the window offers 7 days and 30 days, 7 days already chosen, and says that a save is removed once the delay has passed since its last load and that the browser may remove it sooner |
| 13 | T154: keep a save with the 7 days delay, close the site, set the clock of the computer 8 days ahead and open any page of the site: the Load save page no longer lists the save. Set the clock back afterwards and check that the save has not returned |
| 14 | T154: keep a save with the 7 days delay, set the clock 5 days ahead and press Load again on it, then set the clock 5 more days ahead and reopen the site: the save is still listed, 10 days after its first load |
| 15 | T154: choose 30 days, keep a save, reload, and set the clock 8 days ahead: the save is still listed. Clear the history with the checkbox unticked, load a save, move the clock 8 more days ahead: it is still listed. Clear with the checkbox ticked and press Remember saves: 7 days is chosen again |
