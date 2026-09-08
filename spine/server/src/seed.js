import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import Book from "./models/Book.js";
import Review from "./models/Review.js";
import Order from "./models/Order.js";

dotenv.config();

const DEMO_EMAIL = "demo@spine.dev";
const DEMO_PASSWORD = "spine1234";
const DEMO_NAME = "Demo Reader";

// A real catalog — genuine titles, authors, and ISBN-13s. Cover art is
// fetched live at render time from Open Library by ISBN (see the Book
// model's coverUrl virtual), so nothing here is a placeholder image.
const BOOKS = [
  // Fiction
  { title: "1984", author: "George Orwell", genre: "Fiction", isbn: "9780451524935", price: 11.99, publishedYear: 1949, pages: 328, featured: true, description: "A dystopian vision of a totalitarian future where independent thought is the ultimate crime." },
  { title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Fiction", isbn: "9780061120084", price: 12.99, publishedYear: 1960, pages: 336, description: "A child's view of racial injustice in a small Southern town, seen through her lawyer father's eyes." },
  { title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction", isbn: "9780743273565", price: 10.99, publishedYear: 1925, pages: 180, featured: true, description: "A mysterious millionaire's obsession with a lost love, set against the excess of the Jazz Age." },
  { title: "Pride and Prejudice", author: "Jane Austen", genre: "Fiction", isbn: "9780141439518", price: 9.99, publishedYear: 1813, pages: 432, description: "Wit, class, and misjudged first impressions drive this sharp comedy of manners and romance." },
  { title: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Fiction", isbn: "9780316769488", price: 11.49, publishedYear: 1951, pages: 277, description: "A restless teenager wanders New York City, unraveling his own idea of what's real and phony." },
  { title: "Moby-Dick", author: "Herman Melville", genre: "Fiction", isbn: "9781503280786", price: 13.99, publishedYear: 1851, pages: 635, description: "A whaling voyage becomes a meditation on obsession as Captain Ahab hunts the white whale." },
  { title: "Crime and Punishment", author: "Fyodor Dostoevsky", genre: "Fiction", isbn: "9780143058144", price: 14.99, publishedYear: 1866, pages: 671, description: "A poor ex-student's murder spirals into a psychological reckoning with guilt and redemption." },
  { title: "One Hundred Years of Solitude", author: "Gabriel García Márquez", genre: "Fiction", isbn: "9780060883287", price: 15.99, publishedYear: 1967, pages: 417, featured: true, description: "Seven generations of one family blur myth and history in the town of Macondo." },

  // Sci-Fi
  { title: "Dune", author: "Frank Herbert", genre: "Sci-Fi", isbn: "9780441172719", price: 16.99, publishedYear: 1965, pages: 688, featured: true, description: "A desert planet, a rare spice, and a young heir caught in a struggle for interstellar power." },
  { title: "Foundation", author: "Isaac Asimov", genre: "Sci-Fi", isbn: "9780553293357", price: 13.99, publishedYear: 1951, pages: 255, description: "A mathematician's science of predicting the future sets out to shorten a coming galactic dark age." },
  { title: "Neuromancer", author: "William Gibson", genre: "Sci-Fi", isbn: "9780441569595", price: 12.99, publishedYear: 1984, pages: 271, description: "A washed-up hacker is pulled into one final job that defined the cyberpunk genre." },
  { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", genre: "Sci-Fi", isbn: "9780441478125", price: 14.49, publishedYear: 1969, pages: 304, description: "An envoy on a frozen alien world confronts a society with no fixed gender." },
  { title: "Ender's Game", author: "Orson Scott Card", genre: "Sci-Fi", isbn: "9780812550702", price: 12.49, publishedYear: 1985, pages: 324, description: "A gifted child is trained through war games to command humanity's fleet against an alien threat." },
  { title: "Fahrenheit 451", author: "Ray Bradbury", genre: "Sci-Fi", isbn: "9781451673319", price: 11.99, publishedYear: 1953, pages: 194, featured: true, description: "In a future where books are outlawed, a fireman whose job is to burn them starts to question why." },
  { title: "Brave New World", author: "Aldous Huxley", genre: "Sci-Fi", isbn: "9780060850524", price: 13.49, publishedYear: 1932, pages: 311, description: "A genetically engineered, pleasure-controlled society leaves little room for real freedom." },
  { title: "The Martian", author: "Andy Weir", genre: "Sci-Fi", isbn: "9780553418026", price: 14.99, publishedYear: 2011, pages: 369, description: "An astronaut stranded alone on Mars has to science his way through survival, one problem at a time." },

  // Fantasy
  { title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy", isbn: "9780547928227", price: 13.99, publishedYear: 1937, pages: 310, featured: true, description: "A reluctant burglar joins thirteen dwarves on a journey to reclaim a mountain from a dragon." },
  { title: "The Fellowship of the Ring", author: "J.R.R. Tolkien", genre: "Fantasy", isbn: "9780618640157", price: 16.99, publishedYear: 1954, pages: 423, description: "A hobbit sets out to destroy a ring of terrible power before it falls into the wrong hands." },
  { title: "A Game of Thrones", author: "George R.R. Martin", genre: "Fantasy", isbn: "9780553593716", price: 17.99, publishedYear: 1996, pages: 694, description: "Noble houses scheme for the Iron Throne while an ancient threat gathers beyond the Wall." },
  { title: "Harry Potter and the Sorcerer's Stone", author: "J.K. Rowling", genre: "Fantasy", isbn: "9780590353427", price: 12.99, publishedYear: 1997, pages: 309, featured: true, description: "An orphaned boy discovers he's a wizard and enrolls at a school hiding a dangerous secret." },
  { title: "The Name of the Wind", author: "Patrick Rothfuss", genre: "Fantasy", isbn: "9780756404079", price: 15.99, publishedYear: 2007, pages: 662, description: "A legendary figure recounts his own rise from orphan to arcanist in his own restless words." },
  { title: "American Gods", author: "Neil Gaiman", genre: "Fantasy", isbn: "9780380973651", price: 14.99, publishedYear: 2001, pages: 465, description: "Old gods and new powers wage a quiet war for belief across the backroads of America." },
  { title: "The Way of Kings", author: "Brandon Sanderson", genre: "Fantasy", isbn: "9780765326355", price: 18.99, publishedYear: 2010, pages: 1007, description: "Storm-battered kingdoms and ancient warrior orders collide on the eve of a returning apocalypse." },
  { title: "Circe", author: "Madeline Miller", genre: "Fantasy", isbn: "9780316556347", price: 13.99, publishedYear: 2018, pages: 393, description: "The witch of Greek myth gets her own telling, from outcast nymph to formidable power." },

  // Mystery
  { title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson", genre: "Mystery", isbn: "9780307454546", price: 13.99, publishedYear: 2005, pages: 465, featured: true, description: "A disgraced journalist and a fierce hacker dig into a decades-old disappearance." },
  { title: "Gone Girl", author: "Gillian Flynn", genre: "Mystery", isbn: "9780307588364", price: 12.99, publishedYear: 2012, pages: 432, description: "A wife vanishes on her anniversary, and her husband's story starts to unravel under scrutiny." },
  { title: "The Da Vinci Code", author: "Dan Brown", genre: "Mystery", isbn: "9780307474278", price: 11.99, publishedYear: 2003, pages: 489, description: "A symbologist races through Europe chasing a trail of clues hidden in art and history." },
  { title: "And Then There Were None", author: "Agatha Christie", genre: "Mystery", isbn: "9780062073488", price: 10.99, publishedYear: 1939, pages: 264, description: "Ten strangers are lured to an island, and one by one, they start to disappear." },
  { title: "The Big Sleep", author: "Raymond Chandler", genre: "Mystery", isbn: "9780394758282", price: 11.49, publishedYear: 1939, pages: 231, description: "Private eye Philip Marlowe wades into blackmail, murder, and Los Angeles at its seediest." },
  { title: "The Hound of the Baskervilles", author: "Arthur Conan Doyle", genre: "Mystery", isbn: "9780451528018", price: 9.99, publishedYear: 1902, pages: 256, description: "Sherlock Holmes investigates a family curse and a spectral hound on the moors." },
  { title: "In the Woods", author: "Tana French", genre: "Mystery", isbn: "9780143113253", price: 12.99, publishedYear: 2007, pages: 429, description: "A detective returns to the woods where two childhood friends vanished, and he alone survived." },
  { title: "The Silent Patient", author: "Alex Michaelides", genre: "Mystery", isbn: "9781250301697", price: 13.49, publishedYear: 2019, pages: 336, description: "A woman stops speaking the night she's accused of murdering her husband, and stays silent for years." },

  // Romance
  { title: "Outlander", author: "Diana Gabaldon", genre: "Romance", isbn: "9780440212560", price: 14.99, publishedYear: 1991, pages: 850, description: "A World War II nurse is swept through standing stones into eighteenth-century Scotland." },
  { title: "The Notebook", author: "Nicholas Sparks", genre: "Romance", isbn: "9780446605236", price: 10.99, publishedYear: 1996, pages: 214, description: "A man reads a decades-old love story aloud to the woman who lived it, hoping she'll remember." },
  { title: "Me Before You", author: "Jojo Moyes", genre: "Romance", isbn: "9780143124542", price: 12.49, publishedYear: 2012, pages: 369, description: "An unlikely caregiver and the man she's hired to look after change each other's outlook on living." },
  { title: "Persuasion", author: "Jane Austen", genre: "Romance", isbn: "9780141439686", price: 9.49, publishedYear: 1817, pages: 249, description: "A second chance at love arrives years after a young woman was persuaded to let it go." },
  { title: "Jane Eyre", author: "Charlotte Brontë", genre: "Romance", isbn: "9780142437209", price: 10.49, publishedYear: 1847, pages: 532, featured: true, description: "An orphaned governess finds independence, and a complicated love, in a house full of secrets." },
  { title: "Beach Read", author: "Emily Henry", genre: "Romance", isbn: "9781984806734", price: 13.99, publishedYear: 2020, pages: 361, description: "Two rival writers swap genres for a summer and end up rewriting their own stories, too." },
  { title: "The Hating Game", author: "Sally Thorne", genre: "Romance", isbn: "9780062439598", price: 12.99, publishedYear: 2016, pages: 384, description: "Two co-workers locked in constant one-upmanship discover their rivalry might be something else." },
  { title: "Red, White & Royal Blue", author: "Casey McQuiston", genre: "Romance", isbn: "9781250316776", price: 13.49, publishedYear: 2019, pages: 421, description: "The First Son of the United States falls for a British prince, and it becomes very public, fast." },

  // Horror
  { title: "The Shining", author: "Stephen King", genre: "Horror", isbn: "9780307743657", price: 12.99, publishedYear: 1977, pages: 447, featured: true, description: "A family's winter stay as caretakers of an isolated hotel turns into a fight for their lives." },
  { title: "Dracula", author: "Bram Stoker", genre: "Horror", isbn: "9780141439846", price: 10.99, publishedYear: 1897, pages: 418, description: "Letters and diary entries piece together an ancient count's arrival in England, and the horror that follows." },
  { title: "Frankenstein", author: "Mary Shelley", genre: "Horror", isbn: "9780141439471", price: 9.99, publishedYear: 1818, pages: 280, description: "A scientist's creation asks for the one thing its maker refuses to give: companionship." },
  { title: "It", author: "Stephen King", genre: "Horror", isbn: "9781501142970", price: 15.99, publishedYear: 1986, pages: 1138, description: "A group of childhood friends reunite decades later to face the evil that hunted their town." },
  { title: "The Haunting of Hill House", author: "Shirley Jackson", genre: "Horror", isbn: "9780143039983", price: 11.49, publishedYear: 1959, pages: 246, description: "Four strangers stay in a notoriously unsettled house, and the house seems to notice them back." },
  { title: "House of Leaves", author: "Mark Z. Danielewski", genre: "Horror", isbn: "9780375703768", price: 16.99, publishedYear: 2000, pages: 709, description: "A film about a house that's bigger on the inside spirals into a maze of footnotes and dread." },
  { title: "Bird Box", author: "Josh Malerman", genre: "Horror", isbn: "9780062259653", price: 12.49, publishedYear: 2014, pages: 262, description: "Something outside can't be looked at and survived, and a mother has to travel blindfolded to safety." },
  { title: "The Exorcist", author: "William Peter Blatty", genre: "Horror", isbn: "9780061007224", price: 11.99, publishedYear: 1971, pages: 340, description: "A mother seeks help from the Church as her daughter's condition defies every medical explanation." },

  // Biography
  { title: "Steve Jobs", author: "Walter Isaacson", genre: "Biography", isbn: "9781451648539", price: 17.99, publishedYear: 2011, pages: 656, featured: true, description: "Built from over forty interviews with Jobs himself, this traces Apple's rise through his contradictions." },
  { title: "Educated", author: "Tara Westover", genre: "Biography", isbn: "9780399590504", price: 15.99, publishedYear: 2018, pages: 334, description: "A woman raised off-grid in rural Idaho describes clawing her way to a Cambridge PhD." },
  { title: "The Diary of a Young Girl", author: "Anne Frank", genre: "Biography", isbn: "9780553296983", price: 8.99, publishedYear: 1947, pages: 283, description: "A teenager's diary, written in hiding during the Nazi occupation, remains one of history's most read accounts." },
  { title: "Long Walk to Freedom", author: "Nelson Mandela", genre: "Biography", isbn: "9780316548182", price: 16.49, publishedYear: 1994, pages: 656, description: "Mandela's own account of his path from rural childhood to prisoner to president." },
  { title: "Becoming", author: "Michelle Obama", genre: "Biography", isbn: "9781524763138", price: 17.49, publishedYear: 2018, pages: 448, description: "The former First Lady traces her path from Chicago's South Side to the White House." },
  { title: "Alexander Hamilton", author: "Ron Chernow", genre: "Biography", isbn: "9780143034759", price: 19.99, publishedYear: 2004, pages: 818, description: "The definitive biography behind the Broadway musical, tracing an immigrant's rise to founding father." },
  { title: "Born a Crime", author: "Trevor Noah", genre: "Biography", isbn: "9780399588174", price: 14.99, publishedYear: 2016, pages: 304, description: "Growing up mixed-race under apartheid, where his very existence was against the law." },
  { title: "The Wright Brothers", author: "David McCullough", genre: "Biography", isbn: "9781476728759", price: 16.99, publishedYear: 2015, pages: 320, description: "Two bicycle mechanics from Ohio quietly solve the problem of powered flight." },

  // History
  { title: "Sapiens", author: "Yuval Noah Harari", genre: "History", isbn: "9780062316097", price: 16.99, publishedYear: 2011, pages: 443, featured: true, description: "A sweeping account of how Homo sapiens came to dominate the planet, from myth-making to money." },
  { title: "Guns, Germs, and Steel", author: "Jared Diamond", genre: "History", isbn: "9780393317558", price: 15.99, publishedYear: 1997, pages: 480, description: "Why some societies conquered others, argued through geography rather than biology." },
  { title: "A People's History of the United States", author: "Howard Zinn", genre: "History", isbn: "9780062397348", price: 15.49, publishedYear: 1980, pages: 729, description: "American history retold from the perspective of workers, the enslaved, and the excluded." },
  { title: "The Guns of August", author: "Barbara Tuchman", genre: "History", isbn: "9780345476091", price: 14.49, publishedYear: 1962, pages: 511, description: "The tangled alliances and miscalculations that dragged Europe into the first month of World War I." },
  { title: "1776", author: "David McCullough", genre: "History", isbn: "9780743226721", price: 15.99, publishedYear: 2005, pages: 386, description: "The year the American Revolution nearly failed, told through Washington's army in the field." },
  { title: "The Silk Roads", author: "Peter Frankopan", genre: "History", isbn: "9781101912379", price: 16.49, publishedYear: 2015, pages: 636, description: "A history of the world retold with Central Asia, not Europe, at its center." },
  { title: "SPQR", author: "Mary Beard", genre: "History", isbn: "9781631492228", price: 17.99, publishedYear: 2015, pages: 606, description: "A fresh history of ancient Rome, from its founding myths to the edge of empire." },
  { title: "Team of Rivals", author: "Doris Kearns Goodwin", genre: "History", isbn: "9780743270755", price: 18.49, publishedYear: 2005, pages: 916, description: "Lincoln built his cabinet from the men who ran against him. This is why that worked." },

  // Self-Help
  { title: "Atomic Habits", author: "James Clear", genre: "Self-Help", isbn: "9780735211292", price: 14.99, publishedYear: 2018, pages: 320, featured: true, description: "A practical framework for building good habits and breaking bad ones, one percent at a time." },
  { title: "The 7 Habits of Highly Effective People", author: "Stephen R. Covey", genre: "Self-Help", isbn: "9781982137274", price: 15.99, publishedYear: 1989, pages: 432, description: "A principle-centered approach to personal and professional effectiveness that's shaped decades of readers." },
  { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", genre: "Self-Help", isbn: "9780374533557", price: 16.99, publishedYear: 2011, pages: 499, description: "A Nobel laureate maps the two systems, fast and slow, behind how we actually decide things." },
  { title: "Man's Search for Meaning", author: "Viktor E. Frankl", genre: "Self-Help", isbn: "9780807014295", price: 10.99, publishedYear: 1946, pages: 165, description: "A psychiatrist and Holocaust survivor argues that meaning, not pleasure, is what gets people through." },
  { title: "The Power of Now", author: "Eckhart Tolle", genre: "Self-Help", isbn: "9781577314806", price: 13.49, publishedYear: 1997, pages: 236, description: "A guide to stepping out of anxious thought and into direct presence." },
  { title: "Mindset", author: "Carol S. Dweck", genre: "Self-Help", isbn: "9780345472328", price: 13.99, publishedYear: 2006, pages: 276, description: "The difference between believing your abilities are fixed or can grow, and why it matters so much." },
  { title: "Deep Work", author: "Cal Newport", genre: "Self-Help", isbn: "9781455586691", price: 14.49, publishedYear: 2016, pages: 296, description: "A case for focused, distraction-free work as a rare and valuable skill worth training." },
  { title: "The Subtle Art of Not Giving a F*ck", author: "Mark Manson", genre: "Self-Help", isbn: "9780062457714", price: 13.99, publishedYear: 2016, pages: 224, description: "A counterintuitive argument that a good life comes from caring about fewer, better things." },

  // Poetry
  { title: "Leaves of Grass", author: "Walt Whitman", genre: "Poetry", isbn: "9781420954246", price: 9.99, publishedYear: 1855, pages: 384, description: "An expansive, self-made American voice celebrating the body, democracy, and the ordinary." },
  { title: "The Complete Poems of Emily Dickinson", author: "Emily Dickinson", genre: "Poetry", isbn: "9780316184137", price: 14.99, publishedYear: 1955, pages: 770, description: "Nearly eighteen hundred poems from a poet who wrote in near-total private, and changed the form anyway." },
  { title: "Milk and Honey", author: "Rupi Kaur", genre: "Poetry", isbn: "9781449474256", price: 11.99, publishedYear: 2014, pages: 204, featured: true, description: "Short, unadorned poems moving through hurting, loving, breaking, and healing." },
  { title: "The Sun and Her Flowers", author: "Rupi Kaur", genre: "Poetry", isbn: "9781449486792", price: 12.49, publishedYear: 2017, pages: 256, description: "A collection tracing wilting, falling, rooting, rising, and blooming, in five parts." },
  { title: "The Waste Land and Other Poems", author: "T.S. Eliot", genre: "Poetry", isbn: "9780156948767", price: 10.49, publishedYear: 1922, pages: 96, description: "Fragmented, allusive, and endlessly analyzed, this poem reshaped what modern poetry could sound like." },
  { title: "Twenty Love Poems and a Song of Despair", author: "Pablo Neruda", genre: "Poetry", isbn: "9780140186460", price: 10.99, publishedYear: 1924, pages: 96, description: "Early, sensuous love poems from a young Neruda that made him famous across the Spanish-speaking world." },
  { title: "Devotions", author: "Mary Oliver", genre: "Poetry", isbn: "9780399563249", price: 15.99, publishedYear: 2017, pages: 480, description: "A career-spanning collection built around noticing the natural world closely, and often." },
  { title: "A Light in the Attic", author: "Shel Silverstein", genre: "Poetry", isbn: "9780064462013", price: 10.99, publishedYear: 1981, pages: 176, description: "Playful, illustrated poems for kids and the adults who never quite stopped being one." },

  // Young Adult
  { title: "The Fault in Our Stars", author: "John Green", genre: "Young Adult", isbn: "9780525478812", price: 11.99, publishedYear: 2012, pages: 313, featured: true, description: "Two teenagers who meet at a cancer support group fall in love on their own terms." },
  { title: "The Hunger Games", author: "Suzanne Collins", genre: "Young Adult", isbn: "9780439023528", price: 12.99, publishedYear: 2008, pages: 374, description: "A girl volunteers to fight to the death in a televised game to save her sister." },
  { title: "Divergent", author: "Veronica Roth", genre: "Young Adult", isbn: "9780062024022", price: 11.49, publishedYear: 2011, pages: 487, description: "In a society split into rigid factions, one girl doesn't fit neatly into any of them." },
  { title: "The Perks of Being a Wallflower", author: "Stephen Chbosky", genre: "Young Adult", isbn: "9781451696196", price: 10.99, publishedYear: 1999, pages: 213, description: "A shy freshman writes anonymous letters about first loves, first losses, and finding his people." },
  { title: "Six of Crows", author: "Leigh Bardugo", genre: "Young Adult", isbn: "9781627792127", price: 12.99, publishedYear: 2015, pages: 465, description: "Six dangerous outcasts pull off an impossible heist through a frozen, fantastical city." },
  { title: "Eleanor & Park", author: "Rainbow Rowell", genre: "Young Adult", isbn: "9781250012579", price: 10.49, publishedYear: 2013, pages: 328, description: "Two misfit teens fall for each other over comic books and a shared bus seat." },
  { title: "The Book Thief", author: "Markus Zusak", genre: "Young Adult", isbn: "9780375842207", price: 12.49, publishedYear: 2005, pages: 552, description: "Narrated by Death itself, a girl in Nazi Germany finds comfort in stolen books." },
  { title: "Speak", author: "Laurie Halse Anderson", genre: "Young Adult", isbn: "9780312674397", price: 9.99, publishedYear: 1999, pages: 198, description: "A freshman goes silent after a party, and slowly finds her voice again through art class." },

  // Non-Fiction
  { title: "Outliers", author: "Malcolm Gladwell", genre: "Non-Fiction", isbn: "9780316017930", price: 13.99, publishedYear: 2008, pages: 309, featured: true, description: "Why success often has less to do with talent and more to do with timing, culture, and luck." },
  { title: "The Immortal Life of Henrietta Lacks", author: "Rebecca Skloot", genre: "Non-Fiction", isbn: "9781400052189", price: 14.49, publishedYear: 2010, pages: 381, description: "The woman behind the HeLa cell line that transformed medicine, and the family who never knew." },
  { title: "Silent Spring", author: "Rachel Carson", genre: "Non-Fiction", isbn: "9780618249060", price: 12.99, publishedYear: 1962, pages: 378, description: "The book widely credited with launching the modern environmental movement." },
  { title: "The Omnivore's Dilemma", author: "Michael Pollan", genre: "Non-Fiction", isbn: "9780143038580", price: 13.49, publishedYear: 2006, pages: 464, description: "Tracing four meals back to their sources, from industrial corn to a hunted, foraged dinner." },
  { title: "Freakonomics", author: "Steven D. Levitt", genre: "Non-Fiction", isbn: "9780060731335", price: 12.49, publishedYear: 2005, pages: 320, description: "An economist turns his tools on sumo wrestlers, drug dealers, and schoolteachers." },
  { title: "Into the Wild", author: "Jon Krakauer", genre: "Non-Fiction", isbn: "9780385486804", price: 11.99, publishedYear: 1996, pages: 224, description: "A young man gives away his savings and walks into the Alaskan wilderness alone." },
  { title: "The Emperor of All Maladies", author: "Siddhartha Mukherjee", genre: "Non-Fiction", isbn: "9781439170915", price: 16.99, publishedYear: 2010, pages: 571, description: "A biography of cancer, from ancient descriptions to the modern fight against it." },
  { title: "Quiet", author: "Susan Cain", genre: "Non-Fiction", isbn: "9780307352156", price: 13.99, publishedYear: 2012, pages: 333, description: "A case for the underestimated strengths of introverts in a world built for extroverts." },
];

const REVIEW_COMMENTS = [
  "Couldn't put this down, finished it in a weekend.",
  "Took me a while to get into it, but the ending made it worth it.",
  "Recommended by a friend and it did not disappoint.",
  "Beautifully written, I'll be thinking about this one for a while.",
  "A solid read, though not quite what I expected going in.",
  "This is a re-read for me and it holds up every time.",
  "Slow start but the second half completely pulled me in.",
  "Exactly the kind of book I needed right now.",
  "Good, not great — glad I read it though.",
  "One of the best things I've read this year.",
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set. Copy .env.example to .env and fill it in first.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB.");

  // Demo account
  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = await User.create({ name: DEMO_NAME, email: DEMO_EMAIL, password: DEMO_PASSWORD });
    console.log(`Created a demo account: ${DEMO_EMAIL}`);
  } else {
    console.log(`Reusing existing demo account: ${DEMO_EMAIL}`);
  }

  // Reset catalog + related data so this script is safe to re-run
  await Promise.all([
    Book.deleteMany({}),
    Review.deleteMany({}),
    Order.deleteMany({ user: user._id }),
  ]);
  user.cart = [];
  user.wishlist = [];

  const books = await Book.insertMany(BOOKS);
  console.log(`Inserted ${books.length} books.`);

  // Sample reviews, spread randomly across ~70% of the catalog
  const reviewDocs = [];
  for (const book of books) {
    if (Math.random() > 0.7) continue;
    const reviewCount = 1 + Math.floor(Math.random() * 4);
    for (let i = 0; i < reviewCount; i++) {
      reviewDocs.push({
        book: book._id,
        user: user._id,
        name: randomFrom(["Alex R.", "Jamie K.", "Sam T.", "Priya N.", "Chris M.", "Morgan L."]),
        rating: 3 + Math.floor(Math.random() * 3), // 3-5 stars
        comment: randomFrom(REVIEW_COMMENTS),
      });
    }
  }
  await Review.insertMany(reviewDocs);
  console.log(`Inserted ${reviewDocs.length} reviews.`);

  // Roll reviews into each book's running rating average
  const byBook = new Map();
  for (const r of reviewDocs) {
    const key = r.book.toString();
    if (!byBook.has(key)) byBook.set(key, []);
    byBook.get(key).push(r.rating);
  }
  const bulkOps = [...byBook.entries()].map(([bookId, ratings]) => ({
    updateOne: {
      filter: { _id: bookId },
      update: {
        rating: Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10,
        ratingCount: ratings.length,
      },
    },
  }));
  if (bulkOps.length) await Book.bulkWrite(bulkOps);

  // A couple of sample past orders so Profile isn't empty on first login
  const sample = books.sort(() => Math.random() - 0.5).slice(0, 5);
  const order1Items = sample.slice(0, 2).map((b) => ({
    book: b._id, title: b.title, author: b.author, isbn: b.isbn, price: b.price, quantity: 1,
  }));
  const order2Items = sample.slice(2, 5).map((b) => ({
    book: b._id, title: b.title, author: b.author, isbn: b.isbn, price: b.price, quantity: 1,
  }));
  await Order.insertMany([
    { user: user._id, items: order1Items, total: order1Items.reduce((s, i) => s + i.price, 0) },
    { user: user._id, items: order2Items, total: order2Items.reduce((s, i) => s + i.price, 0) },
  ]);
  console.log("Inserted 2 sample past orders.");

  // A few wishlist picks too
  user.wishlist = books.sort(() => Math.random() - 0.5).slice(0, 4).map((b) => b._id);
  await user.save();

  console.log("\nLog in with:");
  console.log(`  email:    ${DEMO_EMAIL}`);
  console.log(`  password: ${DEMO_PASSWORD}`);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
