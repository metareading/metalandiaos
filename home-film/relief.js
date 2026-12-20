// Contours traced in a 240 × 220 coordinate system. R = figure, G = nearer detail.
// Feathered edges allow very small changes of viewpoint without stretching the oil.
const contours = {
 director: [
 'M17 214 Q39 164 57 123 Q60 108 90 98 L100 84 Q75 37 108 24 Q151 13 158 45 L157 74 L144 89 L168 105 Q206 117 197 169 L181 218 Z',
 'M48 166 Q58 146 110 147 L120 132 L114 124 Q123 111 150 126 L157 137 L142 137 Q152 153 139 176 Q116 208 59 194 Z'],
 man: ['M98 211 L103 160 L77 113 L88 96 L113 89 L119 77 L102 63 Q130 35 159 56 L154 89 Q201 101 224 151 L206 215 Z','M29 100 Q35 88 64 96 L94 107 L111 147 L78 160 L65 126 Z'],
 woman: ['M60 220 L74 172 L50 154 L12 134 L10 102 L49 132 L61 103 L54 92 L75 97 L92 67 L82 60 L99 50 Q107 23 144 37 Q193 42 160 80 L177 127 L172 220 Z','M14 103 L54 137 L88 148 L100 128 L120 126 L109 166 L76 173 L47 155 L10 130 Z'],
 writer: ['M126 220 L144 191 L145 148 L157 116 L145 105 Q147 89 175 91 L192 104 L186 118 L202 146 L210 220 Z','M146 119 L165 117 L186 121 L200 150 L188 168 L149 159 L139 139 Z'],
 teen: ['M0 220 L0 120 L62 105 L84 95 L80 60 Q58 14 112 8 Q159 0 165 51 L183 96 Q226 106 233 150 L239 220 Z','M46 205 L58 177 L95 162 L118 152 L144 159 L121 177 L99 179 L91 211 Z'],
 reader: ['M81 93 L119 103 L141 109 L136 92 Q124 69 151 73 Q174 70 179 110 L211 145 L220 213 L120 217 L133 154 L147 134 L104 111 Z','M111 145 L154 133 L183 142 L164 159 L134 150 L108 152 Z']
};
export function silhouette(id) {
 const cv = document.createElement('canvas');
 cv.width = 480; cv.height = 440;
 const ctx = cv.getContext('2d');
 ctx.fillStyle = 'black'; ctx.fillRect(0,0,480,440);
 ctx.scale(2,2);
 contours[id]?.forEach((path,i) => {
   ctx.filter = 'blur(4px)';
   ctx.fillStyle = i ? '#ffff00' : '#ff0000';
   ctx.fill(new Path2D(path));
 });
 return cv;
}
