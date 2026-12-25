/*
 * The smallest MP4 file that every browser plays: one H.264 track, a steady
 * number of pictures a second, and the index before the pictures so that it
 * starts while it is still loading.
 */
const text = (s) => [...s].map((c) => c.charCodeAt(0));
const u16 = (n) => [(n >> 8) & 255, n & 255];
const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const join = (parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  parts.forEach((p) => {
    out.set(p, at);
    at += p.length;
  });
  return out;
};
const box = (type, ...parts) => {
  const body = join(parts);
  return join([u32(body.length + 8), text(type), body]);
};
const full = (type, flags, ...parts) => box(type, u32(flags), ...parts);
const MATRIX = [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].flatMap(u32);

/* chunks: [{ data: Uint8Array, key: boolean }], avcc: the decoder description the encoder gives */
export function makeMp4({ chunks, avcc, width, height, fps }) {
  const STEP = 1000;
  const scale = fps * STEP;
  const long = chunks.length * STEP;
  const table = (items) => join([u32(items.length), ...items]);
  const moov = (first) =>
    box(
      'moov',
      full('mvhd', 0, u32(0), u32(0), u32(scale), u32(long), u32(0x10000), u16(0x100), new Uint8Array(10), MATRIX, new Uint8Array(24), u32(2)),
      box(
        'trak',
        full('tkhd', 3, u32(0), u32(0), u32(1), u32(0), u32(long), new Uint8Array(16), MATRIX, u32(width * 65536), u32(height * 65536)),
        box(
          'mdia',
          full('mdhd', 0, u32(0), u32(0), u32(scale), u32(long), u16(0x55c4), u16(0)),
          full('hdlr', 0, u32(0), text('vide'), new Uint8Array(12), text('film'), [0]),
          box(
            'minf',
            full('vmhd', 1, new Uint8Array(8)),
            box('dinf', full('dref', 0, u32(1), full('url ', 1))),
            box(
              'stbl',
              full(
                'stsd',
                0,
                u32(1),
                box('avc1', new Uint8Array(6), u16(1), new Uint8Array(16), u16(width), u16(height), u32(0x480000), u32(0x480000), u32(0), u16(1), new Uint8Array(32), u16(24), u16(0xffff), box('avcC', avcc), box('colr', text('nclx'), u16(1), u16(1), u16(1), [0]))
              ),
              full('stts', 0, u32(1), u32(chunks.length), u32(STEP)),
              full('stss', 0, table(chunks.flatMap(({ key }, i) => (key ? [u32(i + 1)] : [])))),
              full('stsc', 0, u32(1), u32(1), u32(chunks.length), u32(1)),
              full('stsz', 0, u32(0), table(chunks.map(({ data }) => u32(data.length)))),
              full('stco', 0, u32(1), u32(first))
            )
          )
        )
      )
    );
  const head = box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41'));
  const first = head.length + moov(0).length + 8;
  return join([head, moov(first), box('mdat', ...chunks.map(({ data }) => data))]);
}
