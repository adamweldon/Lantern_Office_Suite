# Adam's focus list

Adam, 2026-12-07: "a place for me to list any areas of focus or improvement
that need to be focused on and/or new modules that need to be added".

This is that place. **Only Adam's words go under the first two headings.**
The lead takes the first open line here before anything in the queue, and
says in its message which line it took.

How a line gets here: Adam tells any Lantern chat "add to focus: ..." (that
chat writes his words here, dated, and pushes), or he edits this file on
GitHub. One line an item. The lead never rewrites or removes a line: when it
is done it moves the line under "Done" with the version.

## Focus and improvement (his words, oldest first)

- 2026-12-10, with his runs of 1.24.52 on the built-in engine with the 9B (Qwen3.5-9B-Q4_K_M on the GPU: set A 144 of 156 in 1,617 s; set B stopped part way, 70 of 76 in 472 s) and five screenshots of failed rows (the kettle's amps, the cycling minutes twice, iron's symbol, the parallel circuit): "here is a set of questions from the bench set a and partial b set run on the 9b model ran. Can we modify the Lantern AI interaction to score higher by making lantern easier for the AI to get the correct answers? Ideally we want this to be easier for all the AI models so any of them would get the correct answer. The 35b model usually scores over 98% for reference"

## New modules or tiles wanted (his words, oldest first)

- 2026-12-09: "It seems like we should be able to build our own kiwix server into lantern that accesses the files for wikipedia just like the AI server that we incorporated to save speed as some of the test questions seem to be delayed accessing through the server"

## Done (the line, and the version that did it)

**1.24.52 did these two lines** (the engine's unload destroys what it put on the card; the set-aside line made small and closable; the model the starter chose loaded at open or one tap away). Not yet shown on his laptop: whether Task Manager's figure falls (`agent/QUESTIONS.md`, 0c). His line under "New modules or tiles wanted" (Lantern's own reader of the library's files) stays open: 1.24.52 did only its first step, the bench's clock.

- 2026-12-09, of his try of 1.24.51 (Chrome, the page opened as a file from E:, the built-in engine with the 35B IQ3_S on the NVIDIA RTX A5000): "the popup never goes away that says bring the ai back. The video memory seems to stay loaded with the ai but there do not appear to be any frames dropping despite this when I load a video and play it now. I also ran a test with the ai loaded on the gpu which ran well with a few missed questions" (his screenshots: the card "The AI is set aside while Video is open, so the graphics card is free for it. [Bring the AI back]" lying over the Program monitor and over the Project panel; Task Manager with the card's dedicated memory at 15.3 of 16.0 GB and its use at 1%; the Project panel listing the imported file; his run of set A kept as `train/runs/lantern-bench-202612092202.json`: 152 of 156 in 1,949 s)
- 2026-12-09, of 1.24.51 again (Task Manager: the card's dedicated memory at 15.3 of 16.0 GB): "it is still loaded on the nvidia card. I just reopened task manager and it started with the memory still loaded from the AI Chrome opened by itself with lantern and the kiwix server started in its own screen ... but I had to go into the AI tile and load the AI by clicking check and load the best which it did"

**1.24.51 did these two lines** (the starter's look for Chrome and Edge; the second import; the dropped count; the decoder left to work and its sentence). Not yet shown on his laptop: nothing of the starter has run on Windows, and the freeze's cause is a reasoning (`agent/QUESTIONS.md`, 0a).

- 2026-12-09: "the start windows bat read that there was no chrome or edge on this computer when both are installed so choose to start the llama server. Lantern started in the firefox browser. The video did load but a long video only plays for a short duration and then all the frames start dropping while playing and the image freezes and stays frozen through starting stopping or scrubbing after that. Not sure if this is a mozilla browser issue since lantern was not opened in chrome or edge" (with the starter's window pasted: 1.24.49 on the E: stick; "The graphics card NVIDIA RTX A5000 Laptop GPU has 16384 MB, room for Qwen3.5-35B-A3B-UD-IQ3_S.gguf, but neither Chrome nor Edge is installed, so the kit's AI server starts."; 63.7 GB memory; the 35B IQ4_XS loaded by the server in 4 min 20 s)
- 2026-12-09, of his try of 1.24.50 (Firefox, the kit's server; a screen recording of 1 h 38 min, 2560x1348, 24.777 fps): ".50 still did not notice that chrome and edge are installed. The note at the bottom of the video player states the video card did not show for 4 seconds so it defaulted to the processor. It did drop a lot of frames and freeze for a time when playing back but then caught up and started again. I assume this was due to memory allocation moving for the task at hand? after I place one video in the timeline it seems that importing another one is not working" (his `reg query` of HKLM ... App Paths\chrome.exe finds Chrome at C:\Program Files\Google\Chrome\Application\chrome.exe; his screenshot shows the status line "...: the graphics card gave no picture for 4 seconds, so its pictures are now decoded by the processor." and "103183 dropped" at 00:01:46:17)

**1.24.49 did the page's side of these two lines** (the card only when the arrangement is wrong; set aside and bring back; the section; the choice of chip). Still owed from them, in the queue: the starter measuring the computer, the AI told in its own lines, a smaller model by itself.

- 2026-12-08: "These different starters start different models in different ways. While the Nvidia GPU loaded AI runs the fastest it takes up all the room to operate the video tile for editing. We probably need an assessment of the system lantern is started on with options depending on what is being asked for? If the AI takes all the resources for the task needed it cannot run that task. That being said this laptop has the nvidia gpu and the intel gpu as well as the ram allocation and regular cpu so there are a lot of options for resource utilization so the focus should be assessing the resources needed dynamically and then prompting the user and or AI to switch models and resources accordingly dependent on the task being done if there are not enough resources available? For instance if I try to load a video and edit it while the nvidia gpu is running the 12gb model it plays for a second and then drops all the frames. If I switch to the 16gb 35b running off the intel and ram the video works better but still drops some frames while trying to play and edit. Of course the AI runs slower on the intel. ... Interestingly the video does not appear in the viewer window at all with the gpu loaded with the 4b to edit it but does appear with the 4b loaded on the intel. I am not sure what the best way is to assign the workloads but ideally Lantern or it's downloaded starter it prompts the user to download would assess the system and help the user make choices. There should also be a popup when a tile is chosen telling the user or AI what system resources are available for whatever function is being asked of it with options to change to a recommended configuration if the way lantern is loaded is not currently ideal"
- 2026-12-08, of the popup in the line above: "show it only when the current arrangement is wrong for that tile as you suggest. Start it now"
