export interface AudioCue {
  id: string;
  start: number;
  end: number;
  speaker: string;
  isSong?: boolean;
  songId?: string;
}

export interface AudioTrack {
  src: string;
  duration: number;
  cues: AudioCue[];
}

export interface AudioManifest {
  pages: Record<number, AudioTrack>;
  songs: Record<string, AudioTrack>;
}

export const AUDIO_MANIFEST: AudioManifest = {
  "pages": {
    "1": {
      "src": "audio/page-1.mp3",
      "duration": 4.64,
      "cues": [
        {
          "id": "p1-0",
          "start": 0.15,
          "end": 1.289,
          "speaker": "narrator"
        },
        {
          "id": "p1-1",
          "start": 1.789,
          "end": 4.395,
          "speaker": "narrator"
        }
      ]
    },
    "2": {
      "src": "audio/page-2.mp3",
      "duration": 29.06,
      "cues": [
        {
          "id": "p2-0",
          "start": 0.15,
          "end": 3.659,
          "speaker": "narrator"
        },
        {
          "id": "p2-1",
          "start": 4.109,
          "end": 7.444,
          "speaker": "narrator"
        },
        {
          "id": "p2-2",
          "start": 8.044,
          "end": 10.292,
          "speaker": "grandpa"
        },
        {
          "id": "p2-3",
          "start": 10.892,
          "end": 28.813,
          "speaker": "narrator"
        }
      ]
    },
    "3": {
      "src": "audio/page-3.mp3",
      "duration": 17.72,
      "cues": [
        {
          "id": "p3-0",
          "start": 0.15,
          "end": 17.467,
          "speaker": "narrator"
        }
      ]
    },
    "4": {
      "src": "audio/page-4.mp3",
      "duration": 34.75,
      "cues": [
        {
          "id": "p4-0",
          "start": 0.15,
          "end": 5.717,
          "speaker": "narrator"
        },
        {
          "id": "p4-1",
          "start": 6.317,
          "end": 8.669,
          "speaker": "hare"
        },
        {
          "id": "p4-2",
          "start": 9.269,
          "end": 11.26,
          "speaker": "kolobok"
        },
        {
          "id": "p4-3",
          "start": 11.26,
          "end": 13.251,
          "speaker": "kolobok"
        },
        {
          "id": "hare-song-0",
          "start": 13.651,
          "end": 15.599,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "hare-song"
        },
        {
          "id": "hare-song-1",
          "start": 15.599,
          "end": 17.548,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "hare-song"
        },
        {
          "id": "hare-song-2",
          "start": 17.548,
          "end": 19.497,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "hare-song"
        },
        {
          "id": "hare-song-3",
          "start": 19.497,
          "end": 21.445,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "hare-song"
        },
        {
          "id": "hare-song-4",
          "start": 21.445,
          "end": 23.393,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "hare-song"
        },
        {
          "id": "hare-song-5",
          "start": 23.393,
          "end": 25.342,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "hare-song"
        },
        {
          "id": "hare-song-6",
          "start": 25.342,
          "end": 27.291,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "hare-song"
        },
        {
          "id": "hare-song-7",
          "start": 27.291,
          "end": 29.239,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "hare-song"
        },
        {
          "id": "p4-4",
          "start": 29.839,
          "end": 34.496,
          "speaker": "narrator"
        }
      ]
    },
    "5": {
      "src": "audio/page-5.mp3",
      "duration": 43.62,
      "cues": [
        {
          "id": "p5-0",
          "start": 0.15,
          "end": 7.995,
          "speaker": "narrator"
        },
        {
          "id": "p5-1",
          "start": 8.445,
          "end": 13.804,
          "speaker": "narrator"
        },
        {
          "id": "wolf-song-0",
          "start": 14.404,
          "end": 16.148,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "wolf-song"
        },
        {
          "id": "wolf-song-1",
          "start": 16.148,
          "end": 17.891,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "wolf-song"
        },
        {
          "id": "wolf-song-2",
          "start": 17.891,
          "end": 19.635,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "wolf-song"
        },
        {
          "id": "wolf-song-3",
          "start": 19.635,
          "end": 21.379,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "wolf-song"
        },
        {
          "id": "wolf-song-4",
          "start": 21.379,
          "end": 23.122,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "wolf-song"
        },
        {
          "id": "wolf-song-5",
          "start": 23.122,
          "end": 24.866,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "wolf-song"
        },
        {
          "id": "wolf-song-6",
          "start": 24.866,
          "end": 26.609,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "wolf-song"
        },
        {
          "id": "wolf-song-7",
          "start": 26.609,
          "end": 28.353,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "wolf-song"
        },
        {
          "id": "bear-song-0",
          "start": 28.853,
          "end": 30.668,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "bear-song"
        },
        {
          "id": "bear-song-1",
          "start": 30.668,
          "end": 32.483,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "bear-song"
        },
        {
          "id": "bear-song-2",
          "start": 32.483,
          "end": 34.298,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "bear-song"
        },
        {
          "id": "bear-song-3",
          "start": 34.298,
          "end": 36.112,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "bear-song"
        },
        {
          "id": "bear-song-4",
          "start": 36.112,
          "end": 37.927,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "bear-song"
        },
        {
          "id": "bear-song-5",
          "start": 37.927,
          "end": 39.742,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "bear-song"
        },
        {
          "id": "bear-song-6",
          "start": 39.742,
          "end": 41.557,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "bear-song"
        },
        {
          "id": "bear-song-7",
          "start": 41.557,
          "end": 43.372,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "bear-song"
        }
      ]
    },
    "6": {
      "src": "audio/page-6.mp3",
      "duration": 46.42,
      "cues": [
        {
          "id": "p6-0",
          "start": 0.15,
          "end": 5.229,
          "speaker": "narrator"
        },
        {
          "id": "p6-1",
          "start": 5.829,
          "end": 8.21,
          "speaker": "fox"
        },
        {
          "id": "p6-2",
          "start": 8.21,
          "end": 12.095,
          "speaker": "fox"
        },
        {
          "id": "p6-3",
          "start": 12.695,
          "end": 17.931,
          "speaker": "narrator"
        },
        {
          "id": "fox-song-0",
          "start": 18.531,
          "end": 20.351,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "fox-song"
        },
        {
          "id": "fox-song-1",
          "start": 20.351,
          "end": 22.171,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "fox-song"
        },
        {
          "id": "fox-song-2",
          "start": 22.171,
          "end": 23.991,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "fox-song"
        },
        {
          "id": "fox-song-3",
          "start": 23.991,
          "end": 25.811,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "fox-song"
        },
        {
          "id": "fox-song-4",
          "start": 25.811,
          "end": 27.63,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "fox-song"
        },
        {
          "id": "fox-song-5",
          "start": 27.63,
          "end": 29.45,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "fox-song"
        },
        {
          "id": "fox-song-6",
          "start": 29.45,
          "end": 31.27,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "fox-song"
        },
        {
          "id": "fox-song-7",
          "start": 31.27,
          "end": 33.09,
          "speaker": "kolobok",
          "isSong": true,
          "songId": "fox-song"
        },
        {
          "id": "p6-4",
          "start": 33.69,
          "end": 36.074,
          "speaker": "narrator"
        },
        {
          "id": "p6-5",
          "start": 36.674,
          "end": 40.663,
          "speaker": "fox"
        },
        {
          "id": "p6-6",
          "start": 40.663,
          "end": 46.171,
          "speaker": "fox"
        }
      ]
    },
    "7": {
      "src": "audio/page-7.mp3",
      "duration": 6.32,
      "cues": [
        {
          "id": "p7-0",
          "start": 0.15,
          "end": 6.072,
          "speaker": "narrator"
        }
      ]
    },
    "8": {
      "src": "audio/page-8.mp3",
      "duration": 13.07,
      "cues": [
        {
          "id": "p8-0",
          "start": 0.15,
          "end": 1.003,
          "speaker": "narrator"
        },
        {
          "id": "p8-1",
          "start": 1.503,
          "end": 3.76,
          "speaker": "narrator"
        },
        {
          "id": "p8-2",
          "start": 4.26,
          "end": 6.339,
          "speaker": "narrator"
        },
        {
          "id": "p8-3",
          "start": 6.839,
          "end": 8.455,
          "speaker": "narrator"
        },
        {
          "id": "p8-4",
          "start": 9.055,
          "end": 12.819,
          "speaker": "proverb"
        }
      ]
    }
  },
  "songs": {
    "hare-song": {
      "src": "audio/song-hare.mp3",
      "duration": 15.588,
      "cues": [
        {
          "id": "hare-song-0",
          "start": 0.08,
          "end": 2.0,
          "speaker": "kolobok"
        },
        {
          "id": "hare-song-1",
          "start": 2.0,
          "end": 3.919,
          "speaker": "kolobok"
        },
        {
          "id": "hare-song-2",
          "start": 3.919,
          "end": 5.839,
          "speaker": "kolobok"
        },
        {
          "id": "hare-song-3",
          "start": 5.839,
          "end": 7.759,
          "speaker": "kolobok"
        },
        {
          "id": "hare-song-4",
          "start": 7.759,
          "end": 9.679,
          "speaker": "kolobok"
        },
        {
          "id": "hare-song-5",
          "start": 9.679,
          "end": 11.598,
          "speaker": "kolobok"
        },
        {
          "id": "hare-song-6",
          "start": 11.598,
          "end": 13.518,
          "speaker": "kolobok"
        },
        {
          "id": "hare-song-7",
          "start": 13.518,
          "end": 15.438,
          "speaker": "kolobok"
        }
      ]
    },
    "wolf-song": {
      "src": "audio/song-wolf.mp3",
      "duration": 14.35,
      "cues": [
        {
          "id": "wolf-song-0",
          "start": 0.15,
          "end": 1.894,
          "speaker": "kolobok"
        },
        {
          "id": "wolf-song-1",
          "start": 1.894,
          "end": 3.637,
          "speaker": "kolobok"
        },
        {
          "id": "wolf-song-2",
          "start": 3.637,
          "end": 5.381,
          "speaker": "kolobok"
        },
        {
          "id": "wolf-song-3",
          "start": 5.381,
          "end": 7.125,
          "speaker": "kolobok"
        },
        {
          "id": "wolf-song-4",
          "start": 7.125,
          "end": 8.868,
          "speaker": "kolobok"
        },
        {
          "id": "wolf-song-5",
          "start": 8.868,
          "end": 10.612,
          "speaker": "kolobok"
        },
        {
          "id": "wolf-song-6",
          "start": 10.612,
          "end": 12.355,
          "speaker": "kolobok"
        },
        {
          "id": "wolf-song-7",
          "start": 12.355,
          "end": 14.099,
          "speaker": "kolobok"
        }
      ]
    },
    "bear-song": {
      "src": "audio/song-bear.mp3",
      "duration": 14.92,
      "cues": [
        {
          "id": "bear-song-0",
          "start": 0.15,
          "end": 1.965,
          "speaker": "kolobok"
        },
        {
          "id": "bear-song-1",
          "start": 1.965,
          "end": 3.78,
          "speaker": "kolobok"
        },
        {
          "id": "bear-song-2",
          "start": 3.78,
          "end": 5.595,
          "speaker": "kolobok"
        },
        {
          "id": "bear-song-3",
          "start": 5.595,
          "end": 7.41,
          "speaker": "kolobok"
        },
        {
          "id": "bear-song-4",
          "start": 7.41,
          "end": 9.224,
          "speaker": "kolobok"
        },
        {
          "id": "bear-song-5",
          "start": 9.224,
          "end": 11.039,
          "speaker": "kolobok"
        },
        {
          "id": "bear-song-6",
          "start": 11.039,
          "end": 12.854,
          "speaker": "kolobok"
        },
        {
          "id": "bear-song-7",
          "start": 12.854,
          "end": 14.669,
          "speaker": "kolobok"
        }
      ]
    },
    "fox-song": {
      "src": "audio/song-fox.mp3",
      "duration": 14.96,
      "cues": [
        {
          "id": "fox-song-0",
          "start": 0.15,
          "end": 1.97,
          "speaker": "kolobok"
        },
        {
          "id": "fox-song-1",
          "start": 1.97,
          "end": 3.79,
          "speaker": "kolobok"
        },
        {
          "id": "fox-song-2",
          "start": 3.79,
          "end": 5.61,
          "speaker": "kolobok"
        },
        {
          "id": "fox-song-3",
          "start": 5.61,
          "end": 7.429,
          "speaker": "kolobok"
        },
        {
          "id": "fox-song-4",
          "start": 7.429,
          "end": 9.249,
          "speaker": "kolobok"
        },
        {
          "id": "fox-song-5",
          "start": 9.249,
          "end": 11.069,
          "speaker": "kolobok"
        },
        {
          "id": "fox-song-6",
          "start": 11.069,
          "end": 12.889,
          "speaker": "kolobok"
        },
        {
          "id": "fox-song-7",
          "start": 12.889,
          "end": 14.709,
          "speaker": "kolobok"
        }
      ]
    }
  }
};
