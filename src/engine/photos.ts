// Dhoni photos from Wikimedia Commons, all under free licences that allow reuse with credit.
// Credits are shown on screen with the photo and listed on /credits.

export interface Photo { file: string; title: string; author: string; license: string; source: string }

export const PHOTOS: Photo[] = [
  {"file": "dhoni-01", "title": "Dhoni behind Stumps.jpg", "author": "Pulkitsinha", "license": "CC BY-SA 2.0", "source": "https://commons.wikimedia.org/wiki/File:Dhoni_behind_Stumps.jpg"},
  {"file": "dhoni-02", "title": "Hayden and Dhoni.jpg", "author": "Matt Dawson", "license": "CC BY 2.0", "source": "https://commons.wikimedia.org/wiki/File:Hayden_and_Dhoni.jpg"},
  {"file": "dhoni-03", "title": "Mahendra Singh Dhoni batting.JPG", "author": "Dee03", "license": "CC BY-SA 3.0", "source": "https://commons.wikimedia.org/wiki/File:Mahendra_Singh_Dhoni_batting.JPG"},
  {"file": "dhoni-04", "title": "Mahendra Singh Dhoni January 2016.jpg", "author": "Bollywood Hungama", "license": "CC BY 3.0", "source": "https://commons.wikimedia.org/wiki/File:Mahendra_Singh_Dhoni_January_2016.jpg"},
  {"file": "dhoni-05", "title": "MS Dhoni (late 2010s).jpg", "author": "B A Raju / Times Of India", "license": "CC BY 3.0", "source": "https://commons.wikimedia.org/wiki/File:MS_Dhoni_(late_2010s).jpg"},
  {"file": "dhoni-06", "title": "MS Dhoni (Prabhav '23 - RiGI 2023).jpg", "author": "RIGI", "license": "CC BY 3.0", "source": "https://commons.wikimedia.org/wiki/File:MS_Dhoni_(Prabhav_%2723_-_RiGI_2023).jpg"},
  {"file": "dhoni-07", "title": "MS Dhoni 2.jpg", "author": "Blnguyen", "license": "CC BY-SA 3.0", "source": "https://commons.wikimedia.org/wiki/File:MS_Dhoni_2.jpg"},
  {"file": "dhoni-08", "title": "MS Dhoni 3.jpg", "author": "Blnguyen", "license": "CC BY-SA 3.0", "source": "https://commons.wikimedia.org/wiki/File:MS_Dhoni_3.jpg"},
  {"file": "dhoni-09", "title": "MS Dhoni bowling.jpg", "author": "Blnguyen", "license": "CC BY-SA 3.0", "source": "https://commons.wikimedia.org/wiki/File:MS_Dhoni_bowling.jpg"},
  {"file": "dhoni-10", "title": "MS Dhoni fielding.jpg", "author": "Blnguyen", "license": "CC BY-SA 3.0", "source": "https://commons.wikimedia.org/wiki/File:MS_Dhoni_fielding.jpg"},
  {"file": "dhoni-11", "title": "Dhoni at Reebok event.jpg", "author": "Bollywood Hungama", "license": "CC BY 3.0", "source": "https://commons.wikimedia.org/wiki/File:Dhoni_at_Reebok_event.jpg"},
];

export const photoCredit = (p: Photo) => `Photo: ${p.author}, ${p.license}, via Wikimedia Commons`;
