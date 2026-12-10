/* tour-data.js - generated from the 3D scene geometry. yaw/pitch are the angles (degrees) of each door as seen from the panorama camera. */
window.CR_TOUR = {
 "order": [
  "single",
  "double",
  "triple",
  "washroom",
  "kitchen",
  "dining",
  "laundry",
  "lounge"
 ],
 "spots": {
  "single": {
   "title": "Single room",
   "sub": "Private · attached washroom",
   "desc": "Bed, study desk by the window, wardrobe, split AC and a ceiling fan. The washroom door is on the right.",
   "size": "3.4 × 4.2 m",
   "pano": "panos/single.jpg",
   "thumb": "panos/single-thumb.jpg",
   "yaw": 10,
   "hot": [
    {
     "to": "washroom",
     "label": "Washroom",
     "yaw": 36.2,
     "pitch": -5.6
    },
    {
     "to": "double",
     "label": "Next: Double-sharing room",
     "yaw": -141.1,
     "pitch": -7.2
    }
   ],
   "enquire": "enquiry.html?room=single"
  },
  "double": {
   "title": "Double-sharing room",
   "sub": "Two residents",
   "desc": "Two single beds, a shared study table under the window, two wardrobes and a central rug.",
   "size": "4.0 × 4.6 m",
   "pano": "panos/double.jpg",
   "thumb": "panos/double-thumb.jpg",
   "yaw": 0,
   "hot": [
    {
     "to": "washroom",
     "label": "Washroom",
     "yaw": 148.3,
     "pitch": -7.1
    },
    {
     "to": "triple",
     "label": "Next: Triple-sharing room",
     "yaw": -156.2,
     "pitch": -7.7
    }
   ],
   "enquire": "enquiry.html?room=double"
  },
  "triple": {
   "title": "Triple-sharing room",
   "sub": "Three residents",
   "desc": "Three beds, study tables, three wardrobes and the largest window of the three rooms.",
   "size": "4.8 × 5.2 m",
   "pano": "panos/triple.jpg",
   "thumb": "panos/triple-thumb.jpg",
   "yaw": 0,
   "hot": [
    {
     "to": "washroom",
     "label": "Washroom",
     "yaw": 113.6,
     "pitch": -5.5
    },
    {
     "to": "kitchen",
     "label": "Next: Shared kitchen",
     "yaw": -143.6,
     "pitch": -6.0
    }
   ],
   "enquire": "enquiry.html?room=triple"
  },
  "washroom": {
   "title": "Attached washroom",
   "sub": "In every room",
   "desc": "Tiled washroom with a western toilet, basin with mirror, shower with a glass screen and hot-water geyser.",
   "size": "1.7 × 2.5 m",
   "pano": "panos/washroom.jpg",
   "thumb": "panos/washroom-thumb.jpg",
   "yaw": 0,
   "hot": [
    {
     "to": "back",
     "label": "Back",
     "yaw": 180.0,
     "pitch": -12.8
    }
   ],
   "enquire": "enquiry.html"
  },
  "kitchen": {
   "title": "Shared kitchen",
   "sub": "Open 6 am – 11 pm",
   "desc": "L-shaped counter, four-burner hob with hood, fridge, microwave and kettle. Cooking is only allowed here.",
   "size": "3.6 × 4.6 m",
   "pano": "panos/kitchen.jpg",
   "thumb": "panos/kitchen-thumb.jpg",
   "yaw": 0,
   "hot": [
    {
     "to": "dining",
     "label": "Next: Dining area",
     "yaw": -133.7,
     "pitch": -8.9
    }
   ],
   "enquire": "enquiry.html"
  },
  "dining": {
   "title": "Dining area",
   "sub": "Seats eight",
   "desc": "Long dining table, filtered drinking water and a sideboard. Natural light from the large east window.",
   "size": "4.4 × 4.8 m",
   "pano": "panos/dining.jpg",
   "thumb": "panos/dining-thumb.jpg",
   "yaw": 90,
   "hot": [
    {
     "to": "laundry",
     "label": "Next: Laundry",
     "yaw": -130.6,
     "pitch": -7.7
    }
   ],
   "enquire": "enquiry.html"
  },
  "laundry": {
   "title": "Laundry",
   "sub": "Self-service",
   "desc": "Two washing machines, a dryer, a utility sink, an ironing board and a drying rack.",
   "size": "3.2 × 3.8 m",
   "pano": "panos/laundry.jpg",
   "thumb": "panos/laundry-thumb.jpg",
   "yaw": 0,
   "hot": [
    {
     "to": "lounge",
     "label": "Next: Visiting & study lounge",
     "yaw": 145.3,
     "pitch": -9.0
    }
   ],
   "enquire": "enquiry.html"
  },
  "lounge": {
   "title": "Visiting & study lounge",
   "sub": "Guests welcome 4–8 pm",
   "desc": "Sofas and armchairs for visitors, quiet desks by the window and a bookshelf.",
   "size": "4.8 × 5.4 m",
   "pano": "panos/lounge.jpg",
   "thumb": "panos/lounge-thumb.jpg",
   "yaw": 0,
   "hot": [
    {
     "to": "single",
     "label": "Next: Single room",
     "yaw": 138.0,
     "pitch": -5.3
    }
   ],
   "enquire": "enquiry.html"
  }
 },
 "icons": {
  "RotateCw": "<polyline points=\"23 4 23 10 17 10\"/><path d=\"M20.49 15a9 9 0 1 1-2.12-9.36L23 10\"/>",
  "ZoomIn": "<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" y1=\"21\" x2=\"16.65\" y2=\"16.65\"/><line x1=\"11\" y1=\"8\" x2=\"11\" y2=\"14\"/><line x1=\"8\" y1=\"11\" x2=\"14\" y2=\"11\"/>",
  "ZoomOut": "<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" y1=\"21\" x2=\"16.65\" y2=\"16.65\"/><line x1=\"8\" y1=\"11\" x2=\"14\" y2=\"11\"/>",
  "RefreshCw": "<polyline points=\"23 4 23 10 17 10\"/><polyline points=\"1 20 1 14 7 14\"/><path d=\"M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15\"/>",
  "Maximize": "<path d=\"M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3\"/>",
  "ArrowRight": "<line x1=\"5\" y1=\"12\" x2=\"19\" y2=\"12\"/><polyline points=\"12 5 19 12 12 19\"/>",
  "Move": "<polyline points=\"5 9 2 12 5 15\"/><polyline points=\"9 5 12 2 15 5\"/><polyline points=\"15 19 12 22 9 19\"/><polyline points=\"19 9 22 12 19 15\"/><line x1=\"2\" y1=\"12\" x2=\"22\" y2=\"12\"/><line x1=\"12\" y1=\"2\" x2=\"12\" y2=\"22\"/>"
 }
};
