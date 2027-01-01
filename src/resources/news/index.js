import news0 from './0.js';
import news1 from './1.js';
import news2 from './2.js';
import news3 from './3.js';
import news4 from './4.js';
import news5 from './5.js';
import news6 from './6.js';
import news7 from './7.js';
import news8 from './8.js';
import news9 from './9.js';
import news10 from './10.js';
import news11 from './11.js';
import news12 from './12.js';
import news13 from './13.js';
import news14 from './14.js';
import news15 from './15.js';
import news16 from './16.js';
import news17 from './17.js';
import news18 from './18.js';
import news19 from './19.js';
import news20 from './20.js';
import news21 from './21.js';
import news22 from './22.js';

const news = [
  news0,
  news1,
  news2,
  news3,
  news4,
  news5,
  news6,
  news7,
  news8,
  news9,
  news10,
  news11,
  news12,
  news13,
  news14,
  news15,
  news16,
  news17,
  news18,
  news19,
  news20,
  news21,
  news22
];

const returnNews = news.map((n, i) => {
  return {...n, ["id"]: i};
});

export default returnNews;
