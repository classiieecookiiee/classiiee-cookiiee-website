// One entry per send. Add approved postlaunch entries before the queue runs out.
const prelaunch = [
  ["2027-01-01", "Roots & Royalty is on the way", "There’s a song for showing up, celebrating and thanking God for every step. Come hear what I’ve been working on."],
  ["2027-01-03", "What does home sound like to you?", "Some places stay with us long after we leave. Roots & Royalty carries that feeling into the music."],
  ["2027-01-05", "Put that fit on", "You know the outfit you reach for when you want to feel like yourself? I made music for that walk out the door."],
  ["2027-01-07", "Everybody at the function", "I love a room where everybody can bring their people, catch up and make a new memory. There’s room for you here too."],
  ["2027-01-09", "Watch me work", "The good part of a dream is what you do with it on an ordinary day. Put your hands to the work and keep going."],
  ["2027-01-11", "Rooted right here", "Our people passed down more than stories. They showed us how to keep building. This music is one way I say thank you."],
  ["2027-01-13", "A little Clatchet for your day", "We can carry ourselves with grace and still have a good laugh. You know I had to make room for both."],
  ["2027-01-15", "Homecoming stays with you", "The band, the people, the pride of showing up together. I wanted that kind of joy to have its own place on this album."],
  ["2027-01-17", "A song for your best friend", "Somebody has been cheering you on when nobody else saw the work. Send them a little love today."],
  ["2027-01-19", "Make room for a peaceful life", "Every day doesn’t have to be a race. Take a breath, listen in and let yourself enjoy how far you’ve come."],
  ["2027-01-21", "The countdown is getting real", "Roots & Royalty arrives January 28. Until then, tell me which preview you keep coming back to."],
  ["2027-01-23", "Music for the way we gather", "Put it on while you get ready, call your people or set the table. I made this for life as we actually live it."],
  ["2027-01-25", "Three days until Roots & Royalty", "We’re close now. Thank you for making room for this music and the story behind it."],
  ["2027-01-27", "Tomorrow, we begin", "Roots & Royalty arrives tomorrow. I can’t wait for you to hear the whole story."],
  ["2027-01-28", "Roots & Royalty is here", "Today is the day. Roots & Royalty is here, and I’m grateful you’re part of this beginning."]
];

// These dates cover the first month after launch. Extend with new, distinct copy.
const postlaunch = [
  ["2027-02-02", "Which song found you first?", "Now that Roots & Royalty is out, I want to know: which song met you right where you are?"],
  ["2027-02-04", "A little more of the story", "I made this album with joy, work and gratitude all in the same room. That’s how life sounds to me."],
  ["2027-02-09", "Put it on for the drive", "Got somewhere to be? Pick a song from Roots & Royalty and let the trip feel like yours."],
  ["2027-02-11", "Who would you play this for?", "Music travels farther when we share it. Send a Roots & Royalty track to somebody who would understand the story."],
  ["2027-02-16", "Our people are the story", "The memories we carry deserve more than a footnote. I hope this album brings somebody you love to mind."],
  ["2027-02-18", "Make a little room to celebrate", "You don’t have to wait for a perfect day to enjoy the people around you. Put some music on and call them in."],
  ["2027-02-23", "Tell me what moved you", "Was it the joy, the gratitude or the part that reminded you of home? I’d love to hear what stayed with you."],
  ["2027-02-25", "Thank you for listening", "Every listen is time you chose to spend with my music. I appreciate that. What should we talk about next?"]
];

export const messages = Object.fromEntries([...prelaunch, ...postlaunch].map(([date, subject, body]) => [date, {subject, body}]));
