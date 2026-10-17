/* Original illustrative writing and a separate large-library design sample. */
window.CommonplaceSamples = (() => {
  const link = (id, title) => `<a data-object="${id}" href="#object/${id}">${title}</a>`;
  const research = {
    id:'return-visit',type:'Note',title:'A library you want to return to',
    subtitle:'Working notes on attention, useful context, and the pleasure of finding a thought again.',
    favorite:true,props:{project:'knowledge',status:'Developing',book:'deep-work',person:'alex'},
    updated:Date.UTC(2026,9,16,13),
    content:`<h2>Start with the return visit</h2>
<p>The first time I save an idea, I know exactly why it matters. Two weeks later, the title has to do much more work. A useful library carries a little of that original context forward: the question I was asking, the conversation that started it, and the next place I could take it.</p>
<p>I keep coming back to a simple test. <strong>Can I open a note after a month and find my way into the thought in thirty seconds?</strong> A pleasant page helps, but the page needs to explain itself. That is the difference between collecting material and building something I can think with.</p>
<blockquote>The note should welcome you back into the idea.</blockquote>
<figure><img src="assets/reading-desk.png" alt="Soft afternoon light on an open notebook, books, and a ceramic cup" width="2172" height="724"><figcaption>A place to begin again. The surroundings can be quiet without making the material feel empty.</figcaption></figure>
<h2>Three layers of context</h2>
<p>In a conversation with ${link('alex','Alex Morgan')}, we described three different kinds of context. Treating them as the same thing creates a page full of repeated links. Giving each one a home makes the structure easier to read.</p>
<h3>1. What this thing is</h3>
<p>A note has a project and a state of development. A book has an author and a reading status. Those facts belong near the title, where they explain the object before I enter the writing. They should be specific enough to help me choose the right page, and small enough to leave the writing in charge.</p>
<h3>2. What the thought refers to</h3>
<p>References belong inside the sentence that needs them. When I connect this idea to ${link('deep-work','Deep Work')}, the useful part is the reason for that connection: attention needs a boundary. A list of linked books would lose that explanation. The sentence preserves it.</p>
<h3>3. Where the thought has travelled</h3>
<p>Incoming mentions answer a different question: where else has this idea been useful? They belong after the writing. At that point, I have enough context to follow a new thread. A snippet around the mention helps me decide whether to take that turn.</p>
<h2>Compare the reading experience</h2>
<p>A page needs rhythm as well as whitespace. An uninterrupted column of equal paragraphs is difficult to scan. Different kinds of material should have different shapes, while still belonging to the same document.</p>
<div class="table-wrap" role="region" aria-label="Reading decisions" tabindex="0"><table><caption>Reading decisions to test</caption><thead><tr><th scope="col">Material</th><th scope="col">What the reader needs</th><th scope="col">Design decision</th></tr></thead><tbody><tr><th scope="row">Long prose</th><td>A place to settle into the argument</td><td>Comfortable measure, clear paragraphs, a quiet margin</td></tr><tr><th scope="row">A figure</th><td>A reason to pause and look</td><td>Full column width, meaningful caption, original proportions</td></tr><tr><th scope="row">A comparison</th><td>Stable relationships between values</td><td>Aligned columns, explicit headers, horizontal scroll on small screens</td></tr><tr><th scope="row">A reference</th><td>The reason this source matters</td><td>An inline link in context, with a short source list at the end</td></tr></tbody></table></div>
<p>The table should not force the rest of the page wider. On a small screen it can scroll inside its own boundary. The prose keeps the same comfortable rhythm before and after it.</p>
<h2>A small implementation sketch</h2>
<p>The object model can stay simple. A note knows what kind of thing it is, and a relationship points to another object rather than a folder path. The same book can inform several projects.</p>
<pre><code>// A connection keeps the reason close to the writing.
const note = {
  type: "Note",
  title: "A library you want to return to",
  project: "Personal knowledge",
  references: ["Deep Work", "Alex Morgan"]
};

library.connect(note, {
  to: "Deep Work",
  reason: "A boundary for attention"
});</code></pre>
<p>That sketch is deliberately small. A real editor would need a stronger document model, dependable undo, and careful handling of pasted material. For this design, the question is whether the code is readable without changing the personality of the whole page. Inline details such as <code>references</code> should sit comfortably inside a sentence.</p>
<h2>What to try this week</h2>
<p>I want to use the library under ordinary conditions: a quick thought between meetings, a longer reading session, and a return to something I no longer remember clearly. Each situation asks something different of the page.</p>
<ul class="checklist"><li><input type="checkbox" contenteditable="false" aria-label="Return to an older note without searching for its exact title"><span>Return to an older note without searching for its exact title.</span></li><li><input type="checkbox" contenteditable="false" aria-label="Write one longer note with a figure and a comparison"><span>Write one longer note with a figure and a comparison.</span></li><li><input type="checkbox" contenteditable="false" aria-label="Follow an incoming mention and check whether the snippet is useful"><span>Follow an incoming mention and check whether the snippet is useful.</span></li></ul>
<p>The most revealing moment will be returning to ${link('quiet','A quieter workspace')}. If the structure is doing its job, I should find the next useful thought quickly. If I spend the first minute managing panels, the page still needs work.</p>
<h2>Keep the question open</h2>
<p>A library changes as its owner does. The structure that feels right for twenty objects may feel heavy at two hundred. I want the visual language to accommodate that growth: a generous card when I am browsing, a compact list when I know roughly what I need, and search that understands the words inside a note.</p>
<p>The goal is a place where ideas stay available. Some will turn into projects. Some will remain questions. The design succeeds when both feel worth returning to.</p>
<hr><h3>References &amp; next reading</h3><ol><li>${link('deep-work','Deep Work')} — personal reading notes on making attention a regular practice.</li><li>${link('reading','Reading as a conversation')} — a small ritual for writing a response to what I read.</li><li>${link('unfinished','A place for unfinished ideas')} — leave enough room for a question to develop.</li></ol>`
  };
  const subjects = ['Attention and everyday rituals','Designing a personal library','Architecture of a quiet room','The art of asking better questions','Observations from a morning walk','What makes an idea worth keeping','A conversation about creative practice','Notes from the reading group','How projects find their shape','Collecting without losing the thread','The difference between a bookmark and a thought','Returning to an unfinished essay','A long title about making thoughtful software that still feels welcoming after the library has grown','A place for drafts, fragments, and questions without answers','Objects, people, and the relationships between them','Writing after a week away','A small experiment in focused work','The value of a second reading','Making room for an unexpected connection','A field guide to noticing'];
  const questions = ['What is the smallest useful next step?','Which part of this idea would I explain to a friend?','What changed when I returned to it?','Where does this connect to something I already know?','What is still missing from this argument?'];
  function expanded() {
    return Array.from({length:180},(_,i) => {
      const round=Math.floor(i/subjects.length)+1,subject=subjects[i%subjects.length],id=`sample-note-${i+1}`;
      return {id,type:'Note',title:subject+(round>1?` · ${['working draft','field journal','reading response','conversation','revisited','research notes','weekend observations','next steps'][round-2]||'collected notes'}`:''),subtitle:questions[i%questions.length],favorite:i%47===0,updated:Date.UTC(2026,9,16,12)-i*1000*60*240,props:{project:i%3?'knowledge':'field-notes',status:['Developing','Evergreen','Archived'][i%3],...(i%4===0?{book:'deep-work'}:{}),person:i%2?'alex':'maya'},content:`<h2>${subject}</h2><p>${questions[i%questions.length]} This entry collects a ${i%2?'conversation':'reading response'} about ${subject.toLowerCase()}. I want to preserve the question as well as the conclusion, so that the next visit has somewhere to begin.</p><p>One useful thread leads to ${link(i%2?'return-visit':'quiet',i%2?'A library you want to return to':'A quieter workspace')}. The connection is a reminder to keep the reason close to the writing.</p><h2>Something to return to</h2><p>Leave a little room for the next observation. The most useful version of this thought may arrive later.</p>`};
    });
  }
  return {research,expanded};
})();
