// types.d.ts - Type declarations for CassavaMD

declare module 'jpeg-js' {
  interface DecodeOptions {
    useTArray?: boolean;
    colorTransform?: boolean;
  }

  interface DecodedImage {
    data: Uint8Array;
    width: number;
    height: number;
  }

  export function decode(data: Buffer | Uint8Array, options?: DecodeOptions): DecodedImage;
  export function encode(image: { data: Uint8Array; width: number; height: number }, options?: { quality?: number }): Buffer;
}