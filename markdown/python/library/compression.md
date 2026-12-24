<!-- 원문: https://docs.python.org/3.15/library/compression.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `compression` 패키지

버전 3.14에 추가.

`compression` 패키지는 여러 가지 압축 알고리즘에 대한 인터페이스를 포함하는 규범적인(canonical) 압축 모듈들을 담고 있습니다. 이 모듈 중 일부는 역사적으로 별도의 모듈로 제공되었습니다. 이들은 호환성을 위해 원래 이름으로 계속 제공되며, 폐지 주기 없이 제거되지 않습니다. 가능하다면 `compression`의 모듈을 사용하는 것이 권장됩니다.

- `compression.bz2`: [`bz2`](bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression.")를 다시 내보냅니다
- `compression.gzip`: [`gzip`](gzip.md#module-gzip "gzip: Interfaces for gzip compression and decompression using file objects.")을 다시 내보냅니다
- `compression.lzma`: [`lzma`](lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library.")를 다시 내보냅니다
- `compression.zlib`: [`zlib`](zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip.")를 다시 내보냅니다
- [`compression.zstd`](compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library."): Zstandard 압축 라이브러리의 래퍼
