// A continuous two-metric shot. All times are seconds from the first frame.
// Rows are in screen order. Values can be listed or narrated in any order.
if (new URLSearchParams(location.search).get('scene') === 'metric-switch') {
  window.SCENE = {
    title: '三所高中 · 指标接续',
    width: 1920, height: 1080, fps: 30, duration: 39.933,
    background: 'example/assets/graphite.png',
    metricSwitch: {
      title: '三所高中，两届学生',
      switchAt: 22.008,
      rows: [
        {"id": "sehs", "label": "深圳二高", "at": 6.688},
        {"id": "hongling", "label": "红岭中学", "at": 8.578},
        {"id": "science", "label": "深圳科学高中", "at": 10.243}
      ],
      from: {
        label: "毕业生 · 公安院校录取记录",
        unit: "人次",
        mark: "bar",
        color: "#89dfcf",
        domain: [0, 20],
        ticks: [0, 5, 10, 15, 20],
        context: [{"at": 5.298, "text": "2026 届 · 深圳高中红榜样本"}],
        values: {
          sehs: {"value": 20, "at": 7.618, "note": [{"text": "14 人", "at": 14.918}, {"text": "　广东警官学院", "at": 15.858}]},
          hongling: {"value": 18, "at": 9.398},
          science: {"value": 17, "at": 11.853, "note": [{"text": "6 人", "at": 17.623}, {"text": "　中国人民公安大学", "at": 18.283}]}
        }
      },
      to: {
        label: "新高一 · 中考住宿录取线",
        unit: "分",
        mark: "point",
        color: "#ffd387",
        domain: [570, 586],
        ticks: [570, 574, 578, 582, 586],
        context: [{"at": 24.128, "text": "2026 年"}, {"at": 26.358, "text": " · 满分 630"}, {"at": 28.078, "text": " · AC 类"}],
        values: {
          sehs: {"value": 575, "focusAt": 29.923, "at": 31.113},
          science: {"value": 579, "focusAt": 32.593, "at": 33.233},
          hongling: {"value": 584, "focusAt": 34.473, "at": 35.033}
        }
      }
    },
    cues: {start: 0},
    captions: [
      {"start": 0, "end": 4.368, "text": "再回到中考。如果孩子将来想考警校，可以关注哪些高中", "parts": [{"text": "再回到中考。如果孩子将来想考警校，可以关注哪些高中"}]},
      {"start": 4.528, "end": 6.688, "text": "从整理到的2026年红榜看", "parts": [{"text": "从整理到的"}, {"text": "2026年红榜看", "cue": "start", "delay": 5.298}]},
      {"start": 6.688, "end": 8.578, "text": "深圳二高有20人次", "parts": [{"text": "深圳二高"}, {"text": "有20人次", "cue": "start", "delay": 7.618}]},
      {"start": 8.578, "end": 10.153, "text": "红岭中学有18人次", "parts": [{"text": "红岭中学"}, {"text": "有18人次", "cue": "start", "delay": 9.398}]},
      {"start": 10.243, "end": 12.628, "text": "深圳科学高中有17人次", "parts": [{"text": "深圳科学高中"}, {"text": "有17人次", "cue": "start", "delay": 11.853}]},
      {"start": 12.788, "end": 14.038, "text": "具体看去向", "parts": [{"text": "具体看去向"}]},
      {"start": 14.038, "end": 16.863, "text": "深圳二高有14人进了广东警官学院", "parts": [{"text": "深圳二高"}, {"text": "有14人", "cue": "start", "delay": 14.918}, {"text": "进了广东警官学院", "cue": "start", "delay": 15.858}]},
      {"start": 16.953, "end": 19.878, "text": "科高则有6人进了中国人民公安大学", "parts": [{"text": "科高则"}, {"text": "有6人", "cue": "start", "delay": 17.623}, {"text": "进了中国人民公安大学", "cue": "start", "delay": 18.283}]},
      {"start": 20.038, "end": 23.968, "text": "家长给孩子选高中时，再看这些学校当年的中考入口", "parts": [{"text": "家长给孩子选高中时，再看这些学校当年的中考入口"}]},
      {"start": 24.128, "end": 29.833, "text": "2026年，中考满分630分。按深户等类别的住宿录取线", "parts": [{"text": "2026年，中考满分"}, {"text": "630分。", "cue": "start", "delay": 26.358}, {"text": "按深户等类别的住宿录取线", "cue": "start", "delay": 27.578}]},
      {"start": 29.923, "end": 32.593, "text": "深圳二高是575分", "parts": [{"text": "深圳二高"}, {"text": "是575分", "cue": "start", "delay": 31.113}]},
      {"start": 32.593, "end": 34.473, "text": "科高是579分", "parts": [{"text": "科高"}, {"text": "是579分", "cue": "start", "delay": 33.233}]},
      {"start": 34.473, "end": 35.963, "text": "红岭是584分", "parts": [{"text": "红岭"}, {"text": "是584分", "cue": "start", "delay": 35.033}]},
      {"start": 36.123, "end": 39.768, "text": "如果孩子在这个分段，可以把这些学校放进备选名单", "parts": [{"text": "如果孩子在这个分段，可以把这些学校放进备选名单"}]}
    ]
  };
}
