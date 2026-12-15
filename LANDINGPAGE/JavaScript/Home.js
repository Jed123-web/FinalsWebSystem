// Home: rotating hero word (all words share one box, so nothing moves)
const words = $$('#rot span'); let w = 0;
setInterval(() => { words[w].classList.remove('on'); w = (w + 1) % words.length; words[w].classList.add('on'); }, 2800);
