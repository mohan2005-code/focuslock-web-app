export const QUOTES = [
  { text: 'The successful warrior is the average man, with laser-like focus.', by: 'Bruce Lee' },
  { text: 'Concentrate all your thoughts upon the work at hand.', by: 'Alexander Graham Bell' },
  { text: 'It is not that we have a short time to live, but that we waste a lot of it.', by: 'Seneca' },
  { text: 'Where focus goes, energy flows.', by: 'Tony Robbins' },
  { text: 'You can do anything, but not everything.', by: 'David Allen' },
  { text: 'Starve your distractions, feed your focus.', by: 'Unknown' },
  { text: 'The shorter way to do many things is to do only one thing at a time.', by: 'Mozart' },
  { text: 'Lost time is never found again.', by: 'Benjamin Franklin' },
  { text: 'Discipline is choosing between what you want now and what you want most.', by: 'Abraham Lincoln (attr.)' },
  { text: 'Action is the foundational key to all success.', by: 'Pablo Picasso' },
  { text: 'Focus on being productive instead of busy.', by: 'Tim Ferriss' },
  { text: 'One reason so few of us achieve what we truly want is that we never direct our focus.', by: 'Tony Robbins' },
]

export const randomQuote = (except) => {
  const pool = QUOTES.filter((q) => q !== except)
  return pool[Math.floor(Math.random() * pool.length)]
}
