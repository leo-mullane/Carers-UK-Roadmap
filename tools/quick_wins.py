#!/usr/bin/env python3
"""quick_wins.py: writes the Quick wins tab into src/.

    python3 tools/quick_wins.py && node build-includes.js && node validate.js

Generates src/quick-wins.html (the tab's overview), src/pages/qw-01.html
onwards (one demo per quick win) and src/includes/qw-links.html (the
navigator and pager sequence). Edit the content here, not in the generated
pages. Behaviour lives in src/js/quickwins.js; styling in components.css
(greyscale) and theme.css (design).
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"

THEMES = [
    ("rec", "Recognising you're a carer"),
    ("search", "Search"),
    ("camp", "Campaigns"),
    ("house", "Joining and housekeeping"),
]


def cmp(today, proposed, stack=False, labels=("Today", "Proposed")):
    cls = "qw-compare stack" if stack else "qw-compare"
    return (f'<div class="{cls}">'
            f'<section class="qw-pane qw-today" aria-label="{labels[0]}"><p class="qw-label">{labels[0]}</p>{today}</section>'
            f'<section class="qw-pane qw-proposed" aria-label="{labels[1]}"><p class="qw-label">{labels[1]}</p>{proposed}</section>'
            '</div>')


def note(n, text, query=False):
    kind = "Open question" if query else "Behaviour"
    cls = "wf-note query" if query else "wf-note"
    return f'<p class="{cls}" data-note="{n}"><span class="wf-note-label">{kind}</span>{text}</p>'


QWS = []


def qw(**k):
    QWS.append(k)


DEFINITION = ("A carer is a person of any age who provides unpaid care and support to a family member, friend or "
              "neighbour who is disabled, has an illness or long-term condition, or who needs extra help as they grow older.")

# --------------------------------------------------------------------------
# Recognising you're a carer
# --------------------------------------------------------------------------
qw(idea=29, theme="rec", nav="Who is a carer?", title="Say who counts as a carer on the homepage",
   line="Put the definition, in plain words, where people first land.",
   try_="Compare where the definition is today with the proposed homepage, then open \"Who is a carer?\".",
   propose="Add a short \"Who is a carer?\" panel under the homepage hero, using the definition Carers UK already has, plus one line that clears up the usual doubts: you don't have to live with them or help every day to count.",
   why="The homepage asks \"Caring for a family member or someone else close to you?\" and links \"Find out more\" to About us › Why we're here. That page is the only place we found the definition of a carer, and it sits under About us, which isn't where someone wondering \"is this me?\" would look.",
   demo=cmp(
       '<div class="qw-site"><div class="wf-placeholder ratio-16-9">Hero: "Caring for a family member or someone else close to you?" … Find out more</div>'
       '<div class="qw-mock"><p class="small muted">Next on the page</p><p>[Carol Service banner]</p><p>[Get help and advice links]</p></div>'
       '<p class="qw-marker">Definition: About us › Why we\'re here</p></div>',
       '<div class="qw-site"><div class="wf-placeholder ratio-16-9">Hero: "Caring for a family member or someone else close to you?"</div>'
       '<div class="qw-mock" data-qw="define"><h3>Who is a carer?</h3>'
       f'<p>{DEFINITION}</p>'
       '<button type="button" class="btn-link" aria-expanded="false" data-define-more>But I\'m just helping out…</button>'
       '<div data-define-text hidden><p>You don\'t have to live with them, help every day or give up work to be a carer. Lots of people don\'t use the word, but if you help someone because of their illness, disability or age, it applies to you.</p></div>'
       '<a class="btn btn-sm" href="#">What it means for you</a></div></div>'),
   notes=[note(1, "The panel is a CMS block, so the same text can sit on Help and advice and on search results for \"carer\".")])

qw(idea=8, theme="rec", nav="You might be a carer", title="A \"you might be a carer\" box on help pages",
   line="A short, dismissible box on key help pages for people who don't yet use the word.",
   try_="Open the list, then close the box.",
   propose="Add a small box at the top of the most visited help pages (Carer's Allowance, carer's assessment, coming out of hospital) that lists everyday things carers do. It can be closed and stays closed for the visit.",
   why="Help pages are written for people who already know they're carers. Someone who arrives from a search for Carer's Allowance or hospital discharge may not think the page is for them.",
   demo=cmp(
       '<div class="qw-site"><h3>Carer\'s Allowance</h3><p>[Page introduction: who can get Carer\'s Allowance, how much it is and how to claim.]</p></div>',
       '<div class="qw-site" data-qw="might"><div class="qw-mock" data-might-box><div class="row between"><b>Not sure this is for you?</b><button type="button" class="btn-link small" data-might-close>Close</button></div>'
       '<p class="small">You might be a carer if you help someone with shopping, lifts, medication, paperwork or checking in, because of their illness, disability or age.</p>'
       '<button type="button" class="btn-link small" aria-expanded="false" data-might-more>See more examples</button>'
       '<ul class="qw-list small" data-might-list hidden><li>Sorting out bills or benefits for them</li><li>Helping them wash or dress</li><li>Being on call at night</li><li>Arranging their paid care</li></ul></div>'
       '<p class="small muted" data-might-closed hidden>Box closed. It stays closed for this visit.</p>'
       '<h3>Carer\'s Allowance</h3><p>[Page introduction, unchanged.]</p></div>'),
   notes=[note(1, "Closing the box is remembered for the session only. Editors choose which pages show it.")])

qw(idea=9, theme="rec", nav="Recognition stories", title="Group the \"I didn't know I was a carer\" stories",
   line="Tag the stories about recognising you're a carer, and show them together.",
   try_="Filter the stories to \"Recognising it\".",
   propose="Tag stories that describe the moment someone realised they were a carer, and add filters to the stories page so they can be found together. They're also reusable on help pages and in the Carers Rights Day page.",
   why="Laura's story (\"I didn't know I was a carer\"), Kausar's, and the Carers Rights Day stories from Anne, Bamidele and Rachel all tell the same story of recognition. On the stories page they sit in one long list with stories on other subjects.",
   demo=cmp(
       '<ul class="qw-results"><li>Rachel\'s story</li><li>Britt\'s story</li><li>Matthew\'s story</li><li>Geoff\'s story</li><li>Adam and Evie</li><li>Mina\'s story</li><li>Olga\'s story</li><li>Norman\'s story</li><li>Laura\'s story: "I didn\'t know I was a carer"</li><li>Kausar\'s story</li><li>… and more, in one list</li></ul>',
       '<div data-qw="stories"><div class="chip-set" data-story-chips><button type="button" class="chip" aria-pressed="true" data-v="all">All stories</button><button type="button" class="chip" aria-pressed="false" data-v="rec">Recognising it</button><button type="button" class="chip" aria-pressed="false" data-v="parent">Caring for a parent</button><button type="button" class="chip" aria-pressed="false" data-v="young">Young carers</button></div>'
       '<p class="result-count" aria-live="polite"><strong data-story-count></strong></p><ul class="qw-results" data-story-list></ul></div>'),
   notes=[note(1, "Tags are set per story in the CMS. Which story is in which group here is our reading of the titles, to confirm.", True)])

qw(idea=30, theme="rec", nav="Tell your GP", title="A letter to tell your GP practice you're a carer",
   line="Fill in three boxes and get a ready-to-send letter.",
   try_="Fill in the three boxes and watch the letter write itself.",
   propose="A small tool on the \"Talking to your GP\" page that writes a short letter or online message asking the practice to record you as a carer, ready to print, copy or email.",
   why="Asking your GP practice to identify you as a carer is one of the rights listed for Carers Rights Day, and the report published for the day found 32% of carers say their GP doesn't know they're a carer. Anne's story shows how much difference being recognised by the surgery made.",
   demo='<div class="qw-compare" data-qw="gp"><section class="qw-pane"><p class="qw-label">Your details</p>'
        '<div class="field"><label for="gp-you">Your name</label><input type="text" id="gp-you" data-gp="you"></div>'
        '<div class="field"><label for="gp-them">Who you look after</label><input type="text" id="gp-them" data-gp="them" placeholder="For example: my mum, Mary Jones"></div>'
        '<div class="field"><label for="gp-prac">Your GP practice</label><input type="text" id="gp-prac" data-gp="prac"></div></section>'
        '<section class="qw-pane qw-proposed"><p class="qw-label">Your letter</p><div class="qw-letter" data-gp-letter></div>'
        '<div class="row"><button type="button" class="btn btn-sm" data-gp-copy>Copy</button><button type="button" class="btn btn-secondary btn-sm" data-gp-print>Print</button></div></section></div>',
   notes=[note(1, "Nothing is stored. The letter also works as the text of an online message through the practice's own system.")])

qw(idea=13, theme="rec", nav="Share the message", title="Share \"Someone you know is a carer\"",
   line="One tap to send a friend the message, with a link to the help.",
   try_="Choose WhatsApp, then Email, and look at the message that would be sent.",
   propose="A share panel on the Carers Rights Day and \"Who is a carer?\" pages with a short, ready-written message and buttons for WhatsApp, text, email and copy. The full message builder is in prototype 3; this is the simple version.",
   why="Carers Rights Day 2026 asked everyone to start the conversation about caring with friends, family and neighbours. The pages share the page address through Facebook, Twitter and email, but give people nothing to say.",
   demo=cmp(
       '<div class="qw-share"><span class="btn btn-secondary btn-sm">Facebook</span><span class="btn btn-secondary btn-sm">Twitter</span><span class="btn btn-secondary btn-sm">Email</span></div><p class="small muted">Shares the page address, with no message.</p>',
       '<div data-qw="sharemsg"><div class="qw-letter" data-share-text>Someone you know might be a carer without realising it. If you help someone because of their illness, disability or age, there\'s support for you: carersuk.org/who-is-a-carer</div>'
       '<div class="qw-share"><button type="button" class="btn btn-sm" data-share-via="WhatsApp">WhatsApp</button><button type="button" class="btn btn-secondary btn-sm" data-share-via="Messages">Text</button><button type="button" class="btn btn-secondary btn-sm" data-share-via="email">Email</button><button type="button" class="btn btn-secondary btn-sm" data-share-via="copy">Copy</button></div></div>'),
   notes=[note(1, "Each button opens the person's own app with the message filled in. The link address is a proposal.")])

# --------------------------------------------------------------------------
# Search
# --------------------------------------------------------------------------
qw(idea=12, theme="search", nav="One result per page", title="Show each page once in search, not once per nation",
   line="One result per page, labelled with the nations it covers.",
   try_="Choose Wales and see which results change.",
   propose="Group the four nation copies of a page into one search result, labelled with where it applies. Visitors who've chosen a nation (the site already asks, in the header) see that nation's version when they click.",
   why="Searching \"looking after my mum\" on the live site lists \"Looking after yourself\", \"Looking after your body\" and \"Looking after someone guide\" four times each, once for UK, Northern Ireland, Scotland and Wales. Twelve of the first twenty results are the same three pages.",
   demo=cmp(
       '<ul class="qw-results"><li>Looking after yourself<small>UK</small></li><li>Looking after your body<small>UK</small></li><li>Looking after someone guide<small>UK</small></li><li>Looking after yourself<small>Northern Ireland</small></li><li>Looking after your body<small>Northern Ireland</small></li><li>Looking after someone guide<small>Northern Ireland</small></li><li>Looking after yourself<small>Scotland</small></li><li>Looking after your body<small>Scotland</small></li><li>Looking after someone guide<small>Scotland</small></li><li>Looking after yourself<small>Wales</small></li><li>Looking after your body<small>Wales</small></li><li>Looking after someone guide<small>Wales</small></li></ul>',
       '<div data-qw="dedupe"><div class="field"><label for="qw-nat">Showing pages for</label><select id="qw-nat" data-dedupe-nation><option>UK</option><option>England</option><option>Northern Ireland</option><option>Scotland</option><option>Wales</option></select></div>'
       '<ul class="qw-results" data-dedupe-list></ul></div>'),
   notes=[note(1, "If a page has a version for the chosen nation, the result links to it; otherwise to the UK page.")])

qw(idea=11, theme="search", nav="Everyday words", title="Search that understands everyday words",
   line="\"Mum\", \"respite\" and \"looking after\" find the right help.",
   try_="Search \"looking after my mum\", then \"respite\".",
   propose="Add a list of synonyms to site search, so the words people use find the pages Carers UK has written: mum and dad find caring for a parent, respite finds taking a break, looking after finds caring. Results say when a synonym was used. This works with the current search, without the rest of prototype 2.",
   why="On the live site, \"looking after my mum\" finds pages with \"looking after\" in the title, such as looking after yourself and your body, but nothing about caring for a parent. Both \"am I a carer\" and \"looking after my mum\" report 3,787 results.",
   demo=cmp(
       '<p class="small"><b>looking after my mum</b>: Found 3787 results</p><ul class="qw-results"><li>Looking after yourself</li><li>Looking after your body</li><li>Looking after someone guide</li><li>Looking after yourself<small>Northern Ireland</small></li><li>…</li></ul>',
       '<div data-qw="synsearch"><form class="ta-wrap" data-syn-form><label for="qw-syn" class="sr-only">Search</label><input type="search" id="qw-syn" value="looking after my mum" data-syn-input><button type="submit" class="btn">Search</button></form>'
       '<div class="chip-set" style="margin-top:.5rem"><button type="button" class="chip" data-syn-try>looking after my mum</button><button type="button" class="chip" data-syn-try>respite</button><button type="button" class="chip" data-syn-try>my husband has dementia</button></div>'
       '<p class="s-notice" data-syn-note hidden></p><ul class="qw-results" data-syn-list></ul></div>'),
   scripts=["search.js"],
   notes=[note(1, "The synonym list is data the web team can edit. Search logs would show which words to add first.", True)])

# --------------------------------------------------------------------------
# Campaigns
# --------------------------------------------------------------------------
qw(idea=17, theme="camp", nav="Campaign status", title="Live, coming up and finished labels on campaigns",
   line="Each campaign says whether it's live, and the page stops talking about past dates as future.",
   try_="Filter to Live, then to Finished.",
   propose="A status label on every campaign (Live, Coming up, Finished), set by dates in the CMS, with a filter on the campaigns page. When a date passes, the wording changes with it.",
   why="The campaigns page doesn't say which campaigns are live. On 2 December it still said Carers Rights Day \"is taking place on Thursday 19 November\", and the protected characteristic page still describes it as part of Vision 2025.",
   demo=cmp(
       '<ul class="qw-results"><li>Working to end carer poverty</li><li>Put unpaid carers at the heart of the NHS</li><li>Carers Rights Day<small>"Carers Rights Day is taking place on Thursday 19 November."</small></li><li>Right to Carer\'s Leave</li><li>The Big Conversation on Care</li><li>Carers Week</li><li>Making caring the 10th protected characteristic</li><li>…</li></ul>',
       '<div data-qw="status"><div class="seg" role="group" aria-label="Status" data-status-seg><button type="button" aria-pressed="true" data-v="all">All</button><button type="button" aria-pressed="false" data-v="live">Live</button><button type="button" aria-pressed="false" data-v="coming">Coming up</button><button type="button" aria-pressed="false" data-v="ended">Finished</button></div>'
       '<ul class="qw-status-list" data-status-list style="margin-top:1rem"></ul></div>'),
   notes=[note(1, "Statuses here are our reading of the live pages. Carers UK would confirm each.", True)])

qw(idea=31, theme="camp", nav="What you can do", title="A \"What you can do\" box on every campaign page",
   line="Every campaign ends with actions anyone can take, not only an email address.",
   try_="Click each action.",
   propose="A standard box near the top of each campaign page with up to three actions: sign up, add your organisation, share your experience, email your MP. The policy team picks which apply.",
   why="The 10th protected characteristic page explains the case well, then ends: \"If you are interested in supporting this or want to know more, please contact policy@carersuk.org\". The carer poverty page is four links with no action.",
   demo=cmp(
       '<div class="qw-mock"><h4>What is Carers UK doing next?</h4><p class="small">[…] We are also asking other organisations to support us and work with us.</p><p class="small">If you are interested in supporting this or want to know more, please contact policy@carersuk.org</p></div>',
       '<div class="qw-mock" data-qw="actions"><h4>What you can do</h4><div class="row"><button type="button" class="btn btn-sm" data-act="Add your organisation">Add your organisation</button><button type="button" class="btn btn-secondary btn-sm" data-act="Share your experience">Share your experience</button><button type="button" class="btn btn-secondary btn-sm" data-act="Get updates">Get updates</button></div><p class="small muted">Questions? policy@carersuk.org</p></div>'),
   notes=[note(1, "Each button opens a short form in place (see QW11 and QW12).")])

qw(idea=20, theme="camp", nav="Email your MP", title="Email your MP from the campaign page",
   line="Postcode, a few words of your own, send.",
   try_="Enter SE1, add a sentence of your own, and send.",
   propose="A small \"email your MP\" tool for campaigns that need MPs' support, with a postcode lookup and a template people can make their own. It can be added to the current Health Bill page without the rest of prototype 4.",
   why="The Health Bill campaign is heading for Report stage, but its page has no action for individual carers. The Carers Rights Day guidance on politicians sends people to writetothem.com to find their MP.",
   demo='<div class="qw-compare" data-qw="mp"><section class="qw-pane"><p class="qw-label">Find your MP</p>'
        '<div class="field"><label for="qmp-pc">Postcode</label><div class="row"><input type="text" id="qmp-pc" data-qmp-pc placeholder="SE1, M1, CF10, EH1…"><button type="button" class="btn btn-sm" data-qmp-find>Find</button></div></div>'
        '<p class="small" data-qmp-seat aria-live="polite"></p>'
        '<div class="field"><label for="qmp-own">In your own words</label><textarea id="qmp-own" rows="3" data-qmp-own></textarea></div>'
        '<button type="button" class="btn" data-qmp-send disabled>Send</button><p class="small" data-qmp-done aria-live="polite"></p></section>'
        '<section class="qw-pane qw-proposed"><p class="qw-label">Your email</p><div class="qw-letter" data-qmp-letter>Enter a postcode to start.</div></section></div>',
   notes=[note(1, "Constituencies are sample data; MP names are placeholders."), note(2, "Which sending service would Carers UK want to use?", True)])

qw(idea=21, theme="camp", nav="Organisation sign-up", title="Organisations sign up on the site, not in a survey tool",
   line="A short form on the campaign page, and the supporters list updates.",
   try_="Add an organisation and see it appear in the list.",
   propose="Replace the SurveyMonkey link with a short form on the page: organisation, type, contact and whether to list the name publicly. The supporters list shows on the page.",
   why="The Health Bill page asks organisations to \"register your support by completing our online sign-up form\", which opens SurveyMonkey. Supporters leave the site, and visitors can't see who has already signed.",
   demo=cmp(
       '<p class="small">How can you support our campaign?</p><p class="small">We are asking organisations to demonstrate their support for these amendments by adding their name to our campaign. You can register your support by completing our <u>online sign-up form</u>.</p><p class="qw-marker">Opens surveymonkey.com</p>',
       '<div data-qw="orgs"><form data-confirm="qorg-done" id="qorg-form"><div class="form-grid"><div class="field"><label for="qorg-name">Organisation <span class="req">*</span></label><input type="text" id="qorg-name" required data-error="Please tell us the organisation."></div><div class="field"><label for="qorg-email">Work email <span class="req">*</span></label><input type="email" id="qorg-email" required data-error="Please enter an email address."></div></div><button type="submit" class="btn btn-sm">Add our name</button></form>'
       '<div class="confirm" id="qorg-done" hidden><p><b data-echo="qorg-name">Your organisation</b> has been added.</p></div>'
       '<h4 style="margin-top:1rem"><span data-qorg-count>214</span> supporters</h4><ul class="qw-list small" data-qorg-list><li>[Local carers\' centre]</li><li>[National health charity]</li><li>[Hospice]</li></ul></div>'),
   notes=[note(1, "Names show once Carers UK has checked them. Counts and names are samples.")])

qw(idea=23, theme="camp", nav="Short sign-up", title="Campaign updates in three fields",
   line="Name, email and an optional postcode, in the page rather than an embedded form.",
   try_="Sign up, leaving the postcode empty.",
   propose="A three-field sign-up built into the campaigns pages, matching the site, with the postcode optional and explained.",
   why="\"Join our mailing list\" on the campaigns page loads an embedded Cognito form in an iframe, which has its own look and loads separately from the page.",
   demo=cmp(
       '<div class="wf-placeholder embed">Embedded third-party form (iframe)</div>',
       '<form data-confirm="qsu-done" id="qsu-form"><div class="form-grid"><div class="field"><label for="qsu-name">First name <span class="req">*</span></label><input type="text" id="qsu-name" required data-error="Please tell us your first name."></div><div class="field"><label for="qsu-email">Email <span class="req">*</span></label><input type="email" id="qsu-email" required data-error="Please enter an email address."></div><div class="field full"><label for="qsu-pc">Postcode</label><input type="text" id="qsu-pc"><span class="field-hint">Optional. So we can tell you when your MP is involved.</span></div></div><button type="submit" class="btn btn-sm">Sign up</button></form>'
       '<div class="confirm" id="qsu-done" hidden><p>Thanks, <b data-echo="qsu-name">there</b>. Check your inbox to confirm.</p></div>'),
   notes=[note(1, "Sends to the same mailing list as today; the form is ours rather than embedded.")])

qw(idea=26, theme="camp", nav="Downloads explained", title="Say what's in each download",
   line="Format, size, nation and language on every resource, with a preview.",
   try_="Open a preview.",
   propose="Turn each \"Download here\" link into a card with a thumbnail, what's in it, the format and size, and which nations and languages it covers.",
   why="The Carers Rights Day resources page has four \"Download here\" links. To find out what's in each, or whether there's a Welsh or Northern Ireland version, you have to download it.",
   demo=cmp(
       '<div class="qw-mock"><h4>Logos and graphics</h4><p class="small">[Description]</p><u>Download here</u></div><div class="qw-mock"><h4>Social media pack</h4><p class="small">[Description]</p><u>Download here</u></div>',
       '<div class="res-grid" data-qw="downloads"><div class="res-card"><div class="wf-placeholder ratio-4-3">Graphics preview</div><div class="res-body"><h3>Social graphics</h3><p class="small">UK · English and Welsh</p><p class="small muted">PNG pack · 4.2 MB</p><button type="button" class="btn-link small" data-dl-preview>Preview</button></div></div>'
       '<div class="res-card"><div class="wf-placeholder ratio-4-3">Social pack preview</div><div class="res-body"><h3>Social media pack</h3><p class="small">UK · English and Welsh</p><p class="small muted">PDF · 1.1 MB</p><button type="button" class="btn-link small" data-dl-preview>Preview</button></div></div></div>'),
   notes=[note(1, "File sizes are samples; the CMS can read the real ones from each file.")])

qw(idea=32, theme="camp", nav="Better sharing", title="Share buttons that share properly",
   line="Add WhatsApp and copy link, and send a title with the link.",
   try_="Click each button to see what would be shared.",
   propose="Add WhatsApp and Copy link to the share options and send the page title with every share, so the post or email says what it is.",
   why="The Twitter button on campaign pages puts the page address in the text of the post, with no title. The email option uses the subject \"Carers UK\" for every page. There's no WhatsApp option, which is how many people share with family.",
   demo=cmp(
       '<div class="qw-share"><span class="btn btn-secondary btn-sm">Facebook</span><span class="btn btn-secondary btn-sm">Twitter</span><span class="btn btn-secondary btn-sm">Email</span></div><p class="small muted">Twitter: text=https://www.carersuk.org/news-and-campaigns/our-campaigns/health-bill/<br>Email subject: Carers UK</p>',
       '<div data-qw="share"><div class="qw-share"><button type="button" class="btn btn-sm" data-sh="WhatsApp">WhatsApp</button><button type="button" class="btn btn-secondary btn-sm" data-sh="Facebook">Facebook</button><button type="button" class="btn btn-secondary btn-sm" data-sh="X">X</button><button type="button" class="btn btn-secondary btn-sm" data-sh="Email">Email</button><button type="button" class="btn btn-secondary btn-sm" data-sh="Copy">Copy link</button></div><p class="qw-letter" data-sh-out aria-live="polite">Choose a button.</p></div>'),
   notes=[note(1, "The title shared is the page's own title, so editors don't have to write anything new.")])

# --------------------------------------------------------------------------
# Joining and housekeeping
# --------------------------------------------------------------------------
qw(idea=33, theme="house", nav="Shorter join", title="Join in four fields, set up the forum later",
   line="Name, email, caring role and nation first. Forum account and address afterwards.",
   try_="Join with four fields, then look at the optional next step.",
   propose="Make the first step of free membership four fields. Forum username, password, postal address and preferences come afterwards, as optional extras, once someone is a member.",
   why="The free membership form has 32 inputs, including a forum username, a password with special-character rules and a full postal address, all before joining. For someone who has just realised they're a carer, it asks a lot.",
   demo=cmp(
       '<div class="qw-form-long"><span>Title</span><span>First name *</span><span>Last name</span><span>Email *</span><span>Telephone</span><span>Forum username *</span><span>Password *</span><span>Address line 1 *</span><span>Address line 2</span><span>Town or city</span><span>County</span><span>Postcode *</span><span>Current caring role *</span><span>Nation *</span><span>Heard from</span><span>Keep in touch *</span><span>Printed magazine</span><span>Four Yes/No preferences</span><span>Terms *</span><span>CAPTCHA *</span></div><p class="qw-marker">32 inputs in all</p>',
       '<div data-qw="join"><form data-confirm="qj-done" id="qj-form"><div class="form-grid"><div class="field"><label for="qj-name">First name <span class="req">*</span></label><input type="text" id="qj-name" required data-error="Please tell us your first name."></div><div class="field"><label for="qj-email">Email <span class="req">*</span></label><input type="email" id="qj-email" required data-error="Please enter an email address."></div>'
       '<div class="field"><label for="qj-role">Are you caring now? <span class="req">*</span></label><select id="qj-role" required data-error="Please choose one."><option value="">Choose…</option><option>I\'m caring now</option><option>I cared in the last 3 years</option><option>I cared more than 3 years ago</option><option>I support the cause</option></select></div>'
       '<div class="field"><label for="qj-nation">Where do you live? <span class="req">*</span></label><select id="qj-nation" required data-error="Please choose one."><option value="">Choose…</option><option>England</option><option>Northern Ireland</option><option>Scotland</option><option>Wales</option><option>Outside the UK</option></select></div></div>'
       '<button type="submit" class="btn btn-sm">Join free</button></form>'
       '<div class="confirm" id="qj-done" hidden><h4>Welcome, <span data-echo="qj-name">friend</span></h4><p class="small">You\'re a member. Next, if you\'d like:</p><ul class="qw-list small"><li><a href="#">Set up your forum name for Carers Connect</a></li><li><a href="#">Get Caring magazine by post</a></li><li><a href="#">Choose what we email you about</a></li></ul></div></div>'),
   notes=[note(1, "Terms are accepted by joining, with a link. The CAPTCHA can be invisible unless the form looks automated."), note(2, "Is the postal address needed for anything other than the printed magazine?", True)])

qw(idea=34, theme="house", nav="Two carer numbers", title="Explain the two numbers for carers",
   line="5.8 million and 11.9 million, side by side, with what each measures.",
   try_="Open \"Why are there two numbers?\".",
   propose="A small, reusable component that shows both figures together and says where each comes from, so visitors and journalists aren't left wondering which is right.",
   why="Why we're here and the Carers Rights Day page say there are 5.8 million carers. The Carers Week page reports Carers UK research estimating 11.9 million people currently providing unpaid care. Both are reasonable, but the site doesn't explain the difference.",
   demo=cmp(
       '<div class="qw-mock"><p class="small"><b>Why we\'re here:</b> "…the 5.8 million carers across the UK."</p><p class="small"><b>Carers Week:</b> "…we estimated there are 11.9 million people currently providing unpaid care in the UK."</p></div>',
       '<div data-qw="numbers"><div class="qw-numbers"><div><b>5.8 million</b><span class="small">[Source to confirm: census figure for people who say they provide unpaid care]</span></div><div><b>11.9 million</b><span class="small">Carers UK research for Carers Week 2025: people currently providing unpaid care</span></div></div>'
       '<button type="button" class="btn-link" aria-expanded="false" data-num-more>Why are there two numbers?</button><p class="small" data-num-text hidden>[Short explanation in Carers UK\'s words: what each survey asked, and why many people who care don\'t describe themselves as carers. That gap is the reason for Carers Rights Day.]</p></div>'),
   notes=[note(1, "Which source and wording should we use for 5.8 million?", True)])

qw(idea=35, theme="house", nav="Tidy-ups", title="Small fixes we spotted",
   line="Typos, a split link, an out-of-date reference and a volunteer link that goes through an email security service.",
   try_="Tick each fix as you check it.",
   propose="A short list of copy and link fixes, each a few minutes' work in the CMS.",
   why="Found while reviewing the site. None is serious alone, but several sit on campaign pages that supporters share.",
   demo='<div data-qw="fixes"><div class="qw-fix"><b>Today</b><b>Fixed</b>'
        '<span class="old">\'Some you know is a carers - but do they know it yet?\' (Carers Rights Day resources)</span><span>"Someone you know is a carer – but do they know it yet?"</span>'
        '<span class="old">"in the the run up" (resources page)</span><span>"in the run-up", or removed once the day has passed</span>'
        '<span class="old">"We highlighed the impact…" (Carers Week page)</span><span>"We highlighted the impact…"</span>'
        '<span class="old">"Read here" on the campaigns page is two separate links, "R" and "ead here"</span><span>One link: "Read about our previous campaigns"</span>'
        '<span class="old">Get involved › Apply to volunteer links to an Outlook Safe Links address</span><span>A direct link to the volunteer application</span>'
        '<span class="old">"This is a core part of our Vision 2025" (protected characteristic page)</span><span>Reference the current strategy</span>'
        '<span class="old">"Found 3787 results foram i a carer" (search)</span><span>"3,787 results for \'am i a carer\'"</span>'
        '<span class="old">The Identifying unpaid carers report page attaches a file named cuk-state-of-caring-2026-web-upload.pdf</span><span>Check it\'s the intended file and give it a clear name</span>'
        '</div><p class="small" style="margin-top:1rem"><label class="check"><input type="checkbox" data-fix-all> Mark all as checked</label></p></div>',
   notes=[note(1, "The Safe Links address contains a staff email address in its query string, so it's worth fixing first.")])


# --------------------------------------------------------------------------
# Writers
# --------------------------------------------------------------------------
PAGE = """<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>QW{n} {title_plain} – Carers UK quick win</title>
  <link rel="stylesheet" href="~/css/base.css">
  <link rel="stylesheet" href="~/css/components.css">
  <link rel="stylesheet" href="~/css/theme.css">
</head>
<body class="qw-page">
  <!-- @@include header.html -->

  <main id="main">
    <aside class="proposal" aria-label="About this quick win">
      <div class="container">
        <p class="proposal-eyebrow">Quick win {n} of {total} · {title}</p>
        <div class="proposal-grid">
          <div><h2>What we're proposing</h2><p>{propose}</p></div>
          <div><h2>Why</h2><p>{why}</p></div>
        </div>
      </div>
    </aside>

    <div class="container">
      <!-- QW{n}, idea {idea} -->
      <div class="page-head qw-head"><span class="eyebrow">Quick win {n}</span><h1>{title}</h1><p>{line}</p></div>
      <p class="qw-try"><strong>Try:</strong> {try_}</p>
      {demo}
      {notes}
    </div>
  </main>

  <!-- @@include footer.html -->
  <script src="~/js/data.js"></script>
  <script src="~/js/wireframe.js"></script>{extra}
  <script src="~/js/quickwins.js"></script>
  <script src="~/js/photos.js"></script>
</body>
</html>
"""


def main():
    import re
    total = len(QWS)
    links = []
    for i, q in enumerate(QWS, 1):
        q["n"] = i
        f = f"qw-{i:02d}"
        q["file"] = f
        extra = "".join(f'\n  <script src="~/js/{s}"></script>' for s in q.get("scripts", []))
        html = PAGE.format(
            n=i, total=total, title=q["title"], title_plain=re.sub(r'["]', '', q["title"]), idea=q["idea"], line=q["line"], try_=q["try_"],
            propose=q["propose"], why=q["why"], demo=q["demo"], notes="\n      ".join(q.get("notes", [])), extra=extra)
        (SRC / "pages" / f"{f}.html").write_text(html, encoding="utf-8")
        links.append(f'          <li><a href="~/pages/{f}.html" data-proto="{f}">QW{i} {q["nav"]}</a></li>')
    (SRC / "includes" / "qw-links.html").write_text("\n".join(links) + "\n", encoding="utf-8")

    groups = []
    for key, label in THEMES:
        cards = []
        for q in [x for x in QWS if x["theme"] == key]:
            cards.append(
                f'<li class="qw-card"><span class="qw-num">QW{q["n"]}</span>'
                f'<h3><a href="~/pages/{q["file"]}.html">{q["title"]}</a></h3><p>{q["line"]}</p>'
                f'<p class="proto-try"><strong>Try:</strong> {q["try_"]}</p>'
                f'<a class="btn btn-secondary btn-sm" href="~/pages/{q["file"]}.html">Open</a></li>')
        groups.append(f'<section class="qw-theme" aria-labelledby="t-{key}"><h2 class="hub-h2" id="t-{key}">{label}</h2><ol class="qw-cards">{"".join(cards)}</ol></section>')
    overview = f"""<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Carers UK prototypes – quick wins</title>
  <link rel="stylesheet" href="~/css/base.css">
  <link rel="stylesheet" href="~/css/components.css">
  <link rel="stylesheet" href="~/css/theme.css">
</head>
<body class="hub">
  <!-- @@include header.html -->

  <!-- Quick wins overview (R08) -->
  <div class="hub-hero">
    <div class="container">
      <div class="hub-brand"><span class="hub-logo"><span class="proto-logo" aria-hidden="true"></span>carers<b>uk</b></span></div>
      <h1>{total} quick wins for the Carers UK website</h1>
      <p class="lead">Smaller changes that can each be made on their own, without any of the five big improvements. Each has its own page showing just that change, with today's version beside the proposed one where a comparison helps.</p>
    </div>
  </div>

  <main id="main">
    <div class="container">
      {"".join(groups)}
      <section class="hub-notes" aria-labelledby="review-title">
        <div>
          <h2 class="hub-h2" id="review-title">How to review</h2>
          <ul>
            <li>"Today" is rebuilt from what we saw on the live site; "Proposed" is the change. Everything else is kept the same, so the difference is the change itself.</li>
            <li>Use <strong>Quick win</strong> in the bar at the top to jump to any of them, or the previous and next links at the foot of each page.</li>
            <li>Switch <strong>Notes on</strong> to see what each quick win proposes and why, with notes on behaviour (yellow) and open questions for Carers UK (red).</li>
            <li>Several quick wins also appear inside the five <a href="~/index.html">big improvements</a>. Here each one stands alone, so they can be chosen separately.</li>
          </ul>
        </div>
      </section>
    </div>
  </main>

  <!-- @@include footer.html -->
  <script src="~/js/data.js"></script>
  <script src="~/js/wireframe.js"></script>
  <script src="~/js/photos.js"></script>
</body>
</html>
"""
    (SRC / "quick-wins.html").write_text(overview, encoding="utf-8")
    print(f"Wrote {total} quick wins")


if __name__ == "__main__":
    main()
