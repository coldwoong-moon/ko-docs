<!-- 원문: https://docs.python.org/3.15/library/zipfile.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `zipfile` — ZIP 아카이브 작업

**소스 코드:** [Lib/zipfile/](https://github.com/python/cpython/tree/3.15/Lib/zipfile/)

---

ZIP 파일 형식은 흔히 쓰이는 아카이브와 압축 표준입니다. 이 모듈은 ZIP 파일을 만들고, 읽고, 쓰고, 추가하고, 나열하는 도구를 제공합니다. 이 모듈의 고급 사용을 위해서는 [PKZIP Application Note](https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT)에 정의된 형식의 이해가 필요합니다.

이 모듈은 다중 파트 ZIP 파일을 처리하지 않습니다. ZIP64 확장을 사용하는 ZIP 파일(즉, 크기가 4 GiB보다 큰 ZIP 파일)을 처리할 수 있습니다. ZIP 아카이브에 있는 암호화된 파일의 복호화를 지원하지만, 암호화된 파일을 만들 수는 없습니다. 복호화는 C가 아닌 순수 파이썬으로 구현되어 있어서 매우 느립니다.

압축된 아카이브를 처리하려면 [`zlib`](zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip."), [`bz2`](bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression."), [`lzma`](lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library."), [`compression.zstd`](compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library.")와 같은 [선택적 모듈](../glossary.md#term-optional-module)이 필요합니다. 이 중 하나라도 여러분의 CPython에 없다면, 배포자(즉, 여러분에게 파이썬을 제공한 주체)가 제공하는 문서를 찾아보세요. 여러분이 배포자라면, [선택적 모듈의 요구 사항](../using/configure.md#optional-module-requirements)를 참조하세요.

이 모듈은 다음 항목을 정의합니다:

**exception zipfile.BadZipFile**
  잘못된 ZIP 파일로 인해 발생하는 에러.

  버전 3.2에 추가.

**exception zipfile.BadZipfile**
  이전 파이썬 버전과의 호환성을 위한, [`BadZipFile`](#zipfile.BadZipFile "zipfile.BadZipFile")의 별칭.

  버전 3.2부터 폐지됨.

**exception zipfile.LargeZipFile**
  ZIP 파일에 ZIP64 기능이 필요하지만 활성화되지 않았을 때 발생하는 에러.

**class zipfile.ZipFile**
  ZIP 파일을 읽고 쓰는 클래스. 생성자 세부 사항은 [ZipFile 객체](#zipfile-objects) 섹션을 참조하십시오.

**class zipfile.Path**
  전체 [`importlib.resources.abc.Traversable`](importlib.resources.abc.md#importlib.resources.abc.Traversable "importlib.resources.abc.Traversable") 인터페이스를 포함해서, [`pathlib.Path`](pathlib.md#pathlib.Path "pathlib.Path")가 제공하는 인터페이스의 일부를 구현하는 클래스.

  버전 3.8에 추가.

**class zipfile.PyZipFile**
  파이썬 라이브러리를 포함하는 ZIP 아카이브를 만들기 위한 클래스.

**class zipfile.ZipInfo(*filename='NoName'*, *date_time=(1980, 1, 1, 0, 0, 0)*)**
  아카이브 멤버에 대한 정보를 나타내는 데 사용되는 클래스. 이 클래스의 인스턴스는 [`ZipFile`](#zipfile.ZipFile "zipfile.ZipFile") 객체의 [`getinfo()`](#zipfile.ZipFile.getinfo "zipfile.ZipFile.getinfo")와 [`infolist()`](#zipfile.ZipFile.infolist "zipfile.ZipFile.infolist") 메서드가 반환합니다. `zipfile` 모듈의 사용자 대부분은 직접 만들 필요 없이, 이 모듈이 만든 것을 사용하기만 하면 됩니다. *filename*은 아카이브 멤버의 전체 이름이어야 하고, *date_time*은 파일을 마지막으로 수정한 시간을 기술하는 여섯 개의 필드를 포함하는 튜플이어야 합니다. 필드는 [ZipInfo 객체](#zipinfo-objects) 섹션에서 설명합니다.

  버전 3.13에서 변경: 이전에 보호되었던 `_compresslevel`을 노출하기 위해 공개 `compress_level` 어트리뷰트가 추가되었습니다. 이전의 보호된 이름은 이전 버전과의 호환성을 위해 프로퍼티로 계속 동작합니다.

  **_for_archive(*archive*)**
    date_time, 압축 어트리뷰트, 외부 어트리뷰트를 [`ZipFile.writestr()`](#zipfile.ZipFile.writestr "zipfile.ZipFile.writestr")이 사용하는 적절한 기본값으로 결정합니다.

    메서드 체이닝을 위해 self를 반환합니다.

    버전 3.14에 추가.

**zipfile.is_zipfile(*filename*)**
  *filename*이 매직 번호에 기반하여 유효한 ZIP 파일이면 `True`를, 그렇지 않으면 `False`를 반환합니다. *filename*은 파일이거나 파일류 객체일 수도 있습니다.

  버전 3.1에서 변경: 파일과 파일류 객체를 지원합니다.

**zipfile.ZIP_STORED**
  압축되지 않은 아카이브 멤버를 위한 숫자 상수.

**zipfile.ZIP_DEFLATED**
  일반적인 ZIP 압축 방법을 위한 숫자 상수. [`zlib`](zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip.") 모듈이 필요합니다.

**zipfile.ZIP_BZIP2**
  BZIP2 압축 방법을 위한 숫자 상수. [`bz2`](bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression.") 모듈이 필요합니다.

  버전 3.3에 추가.

**zipfile.ZIP_LZMA**
  LZMA 압축 방법을 위한 숫자 상수. [`lzma`](lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library.") 모듈이 필요합니다.

  버전 3.3에 추가.

**zipfile.ZIP_ZSTANDARD**
  Zstandard 압축을 위한 숫자 상수. [`compression.zstd`](compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library.") 모듈이 필요합니다.

  참고

  APPNOTE 6.3.7에서 메서드 ID `20`이 Zstandard 압축에 할당되었습니다. 충돌을 피하기 위해 APPNOTE 6.3.8에서 메서드 ID `93`으로 변경되었고, 메서드 ID `20`은 폐지되었습니다. 호환성을 위해, `zipfile` 모듈은 두 메서드 ID를 모두 읽지만 메서드 ID `93`으로만 데이터를 씁니다.

  버전 3.14에 추가.

참고

ZIP 파일 형식 명세는 2001년부터 bzip2 압축을, 2006년부터 LZMA 압축을, 2020년부터 Zstandard 압축을 지원했습니다. 하지만 일부 도구(이전 파이썬 배포를 포함합니다)는 이 압축 방법을 지원하지 않아서, ZIP 파일의 처리를 아예 거부하거나 개별 파일을 추출하지 못할 수 있습니다.

더 보기

**[PKZIP Application Note](https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT)**
  사용된 형식과 알고리즘의 저자인 Phil Katz의 ZIP 파일 형식에 대한 설명서.

**[Info-ZIP 홈페이지](https://infozip.sourceforge.net/)**
  Info-ZIP 프로젝트의 ZIP 아카이브 프로그램과 개발 라이브러리에 관한 정보.

## ZipFile 객체

**class zipfile.ZipFile(*file*, *mode='r'*, *compression=ZIP_STORED*, *allowZip64=True*, *compresslevel=None*, *, *strict_timestamps=True*, *metadata_encoding=None*)**
  ZIP 파일을 엽니다, 여기서 *file*은 파일에 대한 경로 (문자열), 파일류 객체 또는 [경로류 객체](../glossary.md#term-path-like-object)일 수 있습니다.

  *mode* 매개 변수는 기존 파일을 읽으려면 `'r'`, 새 파일을 자르고 쓰려면 `'w'`, 기존 파일에 추가하려면 `'a'`, 새 파일을 독점적으로 작성하고 쓰려면 `'x'` 이어야 합니다. *mode*가 `'x'`이고 *file*이 기존 파일을 참조하면, [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError") 가 발생합니다. *mode*가 `'a'`이고 *file*이 기존 ZIP 파일을 참조하면, 추가 파일이 이곳으로 추가됩니다. *file*이 ZIP 파일을 참조하지 않으면, 새 ZIP 아카이브를 파일에 덧붙입니다(append). 이는 ZIP 아카이브를 다른 파일(가령 `python.exe`)에 추가하기 위한 것입니다. *mode*가 `'a'`이고 파일이 아예 존재하지 않으면, 파일이 만들어집니다. *mode*가 `'r'`이나 `'a'`이면, 파일은 탐색 가능(seekable)해야 합니다.

  *compression*은 아카이브를 쓸 때 사용할 ZIP 압축 방법이고, [`ZIP_STORED`](#zipfile.ZIP_STORED "zipfile.ZIP_STORED"), [`ZIP_DEFLATED`](#zipfile.ZIP_DEFLATED "zipfile.ZIP_DEFLATED"), [`ZIP_BZIP2`](#zipfile.ZIP_BZIP2 "zipfile.ZIP_BZIP2"), [`ZIP_LZMA`](#zipfile.ZIP_LZMA "zipfile.ZIP_LZMA"), [`ZIP_ZSTANDARD`](#zipfile.ZIP_ZSTANDARD "zipfile.ZIP_ZSTANDARD") 중 하나여야 합니다. 인식할 수 없는 값은 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다. `ZIP_DEFLATED`, `ZIP_BZIP2`, `ZIP_LZMA`, `ZIP_ZSTANDARD`가 지정되었지만 해당 모듈([`zlib`](zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip."), [`bz2`](bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression."), [`lzma`](lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library."), [`compression.zstd`](compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library."))을 사용할 수 없으면, [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다. 기본값은 `ZIP_STORED`입니다.

  *allowZip64*가 `True`(기본값)이면, zipfile은 zip 파일이 4 GiB보다 클 때 ZIP64 확장을 사용하는 ZIP 파일을 만듭니다. `false`이면, ZIP 파일에 ZIP64 확장이 필요할 때 `zipfile`은 예외를 발생시킵니다.

  *compresslevel* 매개변수는 아카이브에 파일을 쓸 때 사용할 압축 수준을 제어합니다. [`ZIP_STORED`](#zipfile.ZIP_STORED "zipfile.ZIP_STORED")나 [`ZIP_LZMA`](#zipfile.ZIP_LZMA "zipfile.ZIP_LZMA")를 사용할 때는 효과가 없습니다. [`ZIP_DEFLATED`](#zipfile.ZIP_DEFLATED "zipfile.ZIP_DEFLATED")를 사용할 때는 정수 `0`에서 `9`까지 허용됩니다 (자세한 내용은 [`zlib`](zlib.md#zlib.compressobj "zlib.compressobj")를 참조하세요). [`ZIP_BZIP2`](#zipfile.ZIP_BZIP2 "zipfile.ZIP_BZIP2")를 사용할 때는 정수 `1`에서 `9`까지 허용됩니다 (자세한 내용은 [`bz2`](bz2.md#bz2.BZ2File "bz2.BZ2File")를 참조하세요). [`ZIP_ZSTANDARD`](#zipfile.ZIP_ZSTANDARD "zipfile.ZIP_ZSTANDARD")를 사용할 때는 일반적으로 정수 `-131072`에서 `22`까지 허용됩니다 (유효한 값과 그 의미를 조회하는 방법에 대한 자세한 내용은 [`CompressionParameter.compression_level`](compression.zstd.md#compression.zstd.CompressionParameter.compression_level "compression.zstd.CompressionParameter.compression_level")을 참조하세요).

  *strict_timestamps* 인자를 `False`로 설정하면, 1980-01-01 이전의 zip 파일을 허용하는 대신 타임 스탬프를 1980-01-01로 설정합니다. 2107-12-31 이후의 파일에 대해서도 비슷한 동작이 발생하며, 타임 스탬프는 역시 한곗값으로 설정됩니다.

  mode가 `'r'`일 때, *metadata_encoding*은 멤버 이름과 ZIP 주석 같은 메타데이터를 디코딩하는 데 사용될 코덱의 이름으로 설정할 수 있습니다.

  파일이 `'w'`, `'x'` 또는 `'a'` 모드로 만들어졌고 아카이브에 아무런 파일도 추가하지 않고 [`닫히면`](#zipfile.ZipFile.close "zipfile.ZipFile.close"), 비어있는 아카이브에 적합한 ZIP 구조가 파일에 기록됩니다.

  ZipFile은 또한 컨텍스트 관리자이므로 [`with`](../reference/compound_stmts.md#with) 문을 지원합니다. 이 예에서, *myzip*은 `with` 문 스위트가 완료된 후에 닫힙니다 – 예외가 발생할 때조차 그렇습니다:

  ```python
  with ZipFile('spam.zip', 'w') as myzip:
      myzip.write('eggs.txt')
  ```

  참고

  *metadata_encoding*은 ZipFile의 인스턴스 전체에 적용되는 설정입니다. 멤버별로 설정할 수는 없습니다.

  이 어트리뷰트는 (주로 윈도우에서) 현재 로케일 인코딩이나 코드 페이지로 된 이름을 가진 아카이브를 생성하는 레거시 구현을 위한 우회책입니다. .ZIP 표준에 따르면, 메타데이터의 인코딩은 아카이브 헤더의 플래그로 IBM 코드 페이지(기본값)나 UTF-8 중 하나로 지정할 수 있습니다. 이 플래그는 파이썬 특정 확장인 *metadata_encoding*에 우선합니다.

  버전 3.2에서 변경: [`ZipFile`](#zipfile.ZipFile "zipfile.ZipFile")을 컨텍스트 관리자로 사용하는 기능이 추가되었습니다.

  버전 3.3에서 변경: [`bzip2`](bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression.")와 [`lzma`](lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library.") 압축에 대한 지원이 추가되었습니다.

  버전 3.4에서 변경: ZIP64 확장은 기본적으로 활성화됩니다.

  버전 3.5에서 변경: 탐색할 수 없는(unseekable) 스트림으로의 쓰기 지원을 추가했습니다. `'x'` 모드에 대한 지원이 추가되었습니다.

  버전 3.6에서 변경: 이전에는, 인식할 수 없는 compression 값에 대해 평범한 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생했습니다.

  버전 3.6.2에서 변경: *file* 매개 변수는 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.7에서 변경: *compresslevel* 매개 변수를 추가했습니다.

  버전 3.8에서 변경: *strict_timestamps* 키워드 전용 매개 변수

  버전 3.11에서 변경: zip 파일의 디렉터리와 파일 헤더에 있는 메타데이터를 읽을 때 멤버 이름 인코딩을 지정하는 지원이 추가되었습니다.

**ZipFile.close()**
  아카이브 파일을 닫습니다. 프로그램을 종료하기 전에 [`close()`](#zipfile.ZipFile.close "zipfile.ZipFile.close")를 호출해야 합니다. 그렇지 않으면 필수 레코드가 기록되지 않습니다.

**ZipFile.getinfo(*name*)**
  아카이브 멤버 *name*에 관한 정보가 있는 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 객체를 반환합니다. 현재 아카이브에 포함되지 않은 이름에 대해 [`getinfo()`](#zipfile.ZipFile.getinfo "zipfile.ZipFile.getinfo")를 호출하면 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError")가 발생합니다.

**ZipFile.infolist()**
  아카이브의 각 멤버에 대한 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 객체를 포함하는 리스트를 반환합니다. 기존 아카이브가 열린 경우 객체는 디스크의 실제 ZIP 파일에 있는 항목과 순서가 같습니다.

**ZipFile.namelist()**
  아카이브 멤버의 리스트를 이름으로 반환합니다.

**ZipFile.open(*name*, *mode='r'*, *pwd=None*, *, *force_zip64=False*)**
  아카이브 멤버를 바이너리 파일류 객체로 액세스합니다. *name*은 아카이브 내의 파일 이름이거나 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 객체일 수 있습니다. 포함될 때 *mode* 매개 변수는 `'r'`(기본값)이거나 `'w'` 이어야 합니다. *pwd*는 암호화된 ZIP 파일을 해독하는 데 사용되는 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체인 비밀번호입니다.

  [`open()`](#zipfile.ZipFile.open "zipfile.ZipFile.open")은 컨텍스트 관리자이기도 하므로 [`with`](../reference/compound_stmts.md#with) 문을 지원합니다:

  ```python
  with ZipFile('spam.zip') as myzip:
      with myzip.open('eggs.txt') as myfile:
          print(myfile.read())
  ```

  *mode* `'r'`에서 파일류 객체(`ZipExtFile`)는 읽기 전용이며 다음 메서드를 제공합니다: [`read()`](io.md#io.BufferedIOBase.read "io.BufferedIOBase.read"), [`readline()`](io.md#io.IOBase.readline "io.IOBase.readline"), [`readlines()`](io.md#io.IOBase.readlines "io.IOBase.readlines"), [`seek()`](io.md#io.IOBase.seek "io.IOBase.seek"), [`tell()`](io.md#io.IOBase.tell "io.IOBase.tell"), [`__iter__()`](../builtins/stdtypes.md#container.__iter__ "container.__iter__"), [`__next__()`](../builtins/stdtypes.md#iterator.__next__ "iterator.__next__"). 이러한 객체는 ZipFile과 독립적으로 작동할 수 있습니다.

  `mode='w'`에서, [`write()`](io.md#io.BufferedIOBase.write "io.BufferedIOBase.write") 메서드를 지원하는 쓰기 가능한 파일 핸들이 반환됩니다. 쓰기 가능한 파일 핸들이 열려있는 동안, ZIP 파일에서 다른 파일을 읽거나 쓰려고 시도하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  두 경우 모두, 파일류 객체는 아카이브 내의 파일 이름과 동등한 `name` 어트리뷰트와, 입력 모드에 따라 `'rb'`나 `'wb'`인 `mode` 어트리뷰트도 갖습니다.

  파일을 기록할 때, 파일 크기를 미리 알 수 없지만 2GiB를 초과할 수 있으면, 헤더 형식이 큰 파일을 지원할 수 있도록 `force_zip64=True`를 전달하십시오. 파일 크기가 미리 알려졌으면, [`file_size`](#zipfile.ZipInfo.file_size "zipfile.ZipInfo.file_size")가 설정된 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 객체를 구성하고, 이를 *name* 매개 변수로 사용하십시오.

  참고

  [`open()`](#zipfile.ZipFile.open "zipfile.ZipFile.open"), [`read()`](#zipfile.ZipFile.read "zipfile.ZipFile.read") 및 [`extract()`](#zipfile.ZipFile.extract "zipfile.ZipFile.extract") 메서드는 파일명이나 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 객체를 취할 수 있습니다. 중복 이름을 가진 멤버가 포함된 ZIP 파일을 읽으려고 할 때 이 점에 감사할 것입니다.

  버전 3.6에서 변경: `mode='U'` 지원이 제거되었습니다. [유니버설 줄 넘김](../glossary.md#term-universal-newlines) 모드로 압축된 텍스트 파일을 읽으려면 [`io.TextIOWrapper`](io.md#io.TextIOWrapper "io.TextIOWrapper")를 사용하십시오.

  버전 3.6에서 변경: 이제 [`ZipFile.open()`](#zipfile.ZipFile.open "zipfile.ZipFile.open")은 이제 `mode='w'` 옵션으로 파일을 아카이브에 기록하는 데 사용될 수 있습니다.

  버전 3.6에서 변경: 닫힌 ZipFile에 [`open()`](#zipfile.ZipFile.open "zipfile.ZipFile.open")을 호출하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 이전에는, [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생했습니다.

  버전 3.13에서 변경: 쓰기 가능한 파일류 객체에 `name`과 `mode` 어트리뷰트가 추가되었습니다. 읽기 가능한 파일류 객체의 `mode` 어트리뷰트 값이 `'r'`에서 `'rb'`로 변경되었습니다.

**ZipFile.extract(*member*, *path=None*, *pwd=None*)**
  아카이브에서 현재 작업 디렉터리로 멤버를 추출합니다. *member*는 전체 이름이거나 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 객체여야 합니다. 파일 정보는 최대한 정확하게 추출됩니다. *path*는 추출할 다른 디렉터리를 지정합니다. *member*는 파일 이름이나 `ZipInfo` 객체일 수 있습니다. *pwd*는 암호화된 파일에 사용되는 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체인 비밀번호입니다.

  만들어진 정규화된 경로(디렉터리나 새 파일)를 반환합니다.

  참고

  멤버 파일명이 절대 경로이면, 드라이브/UNC 공유 지점(sharepoint)과 선행 (역) 슬래시가 제거됩니다, 예를 들어: `///foo/bar`는 유닉스에서 `foo/bar`가 되고, 윈도우에서 `C:\foo\bar`는 `foo\bar`가 됩니다. 그리고 멤버 파일명의 모든 `".."` 구성 요소가 제거됩니다, 예를 들어: `../../foo../../ba..r`은 `foo../ba..r`이 됩니다. 윈도우에서 잘못된 문자(`:`, `<`, `>`, `|`, `"`, `?` 및 `*`)는 밑줄(`_`)로 대체됩니다.

  버전 3.6에서 변경: 닫힌 ZipFile에서 [`extract()`](#zipfile.ZipFile.extract "zipfile.ZipFile.extract")를 호출하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 이전에는 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생했습니다.

  버전 3.6.2에서 변경: *path* 매개 변수는 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**ZipFile.extractall(*path=None*, *members=None*, *pwd=None*)**
  아카이브에서 현재 작업 디렉터리로 모든 멤버를 추출합니다. *path*는 추출할 다른 디렉터리를 지정합니다. *members*는 선택적이며 [`namelist()`](#zipfile.ZipFile.namelist "zipfile.ZipFile.namelist")가 반환한 리스트의 부분 집합이어야 합니다. *pwd*는 암호화된 파일에 사용되는 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체인 비밀번호입니다.

  경고

  사전 검사 없이 신뢰할 수 없는 출처의 아카이브를 절대로 추출하지 마세요. *path* 밖에 파일이 만들어질 수 있습니다. 예를 들어, 절대 파일 이름이나 “..” 구성 요소가 있는 파일 이름을 가진 멤버가 그렇습니다. 이 모듈은 이를 막으려고 시도합니다. [`extract()`](#zipfile.ZipFile.extract "zipfile.ZipFile.extract")의 참고 사항을 보세요.

  버전 3.6에서 변경: 닫힌 ZipFile에서 [`extractall()`](#zipfile.ZipFile.extractall "zipfile.ZipFile.extractall")을 호출하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 이전에는 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생했습니다.

  버전 3.6.2에서 변경: *path* 매개 변수는 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**ZipFile.printdir()**
  아카이브의 목차를 `sys.stdout`으로 인쇄합니다.

**ZipFile.setpassword(*pwd*)**
  암호화된 파일을 추출하기 위해 *pwd*([`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체)를 기본 비밀번호로 설정합니다.

**ZipFile.read(*name*, *pwd=None*)**
  아카이브에 있는 파일 *name*의 바이트열을 반환합니다. *name*은 아카이브에 있는 파일의 이름이거나 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 객체입니다. 아카이브는 읽기나 추가 용도로 열려 있어야 합니다. *pwd*는 암호화된 파일에 사용되는 비밀번호로 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체이고, 지정되면 [`setpassword()`](#zipfile.ZipFile.setpassword "zipfile.ZipFile.setpassword")로 설정한 기본 비밀번호에 우선합니다. [`ZIP_STORED`](#zipfile.ZIP_STORED "zipfile.ZIP_STORED"), [`ZIP_DEFLATED`](#zipfile.ZIP_DEFLATED "zipfile.ZIP_DEFLATED"), [`ZIP_BZIP2`](#zipfile.ZIP_BZIP2 "zipfile.ZIP_BZIP2"), [`ZIP_LZMA`](#zipfile.ZIP_LZMA "zipfile.ZIP_LZMA"), [`ZIP_ZSTANDARD`](#zipfile.ZIP_ZSTANDARD "zipfile.ZIP_ZSTANDARD") 이외의 압축 방법을 사용하는 ZipFile에 [`read()`](#zipfile.ZipFile.read "zipfile.ZipFile.read")를 호출하면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생합니다. 해당 압축 모듈을 사용할 수 없을 때도 에러가 발생합니다.

  버전 3.6에서 변경: 닫힌 ZipFile에서 [`read()`](#zipfile.ZipFile.read "zipfile.ZipFile.read")를 호출하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 이전에는 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생했습니다.

**ZipFile.testzip()**
  아카이브의 모든 파일을 읽고 CRC와 파일 헤더를 확인합니다. 첫 번째 불량 파일의 이름을 반환하거나, `None`을 반환합니다.

  버전 3.6에서 변경: 닫힌 ZipFile에서 [`testzip()`](#zipfile.ZipFile.testzip "zipfile.ZipFile.testzip")을 호출하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 이전에는 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생했습니다.

**ZipFile.write(*filename*, *arcname=None*, *compress_type=None*, *compresslevel=None*)**
  *filename*이라는 파일을 아카이브에 기록하고, 아카이브 이름으로 *arcname*을 지정합니다 (기본적으로, *filename*과 같지만, 드라이브 문자가 없고 선행 경로 구분 기호가 제거됩니다). 주어지면, *compress_type*은 새 항목에 대해 생성자의 *compression* 매개 변수에 제공된 값을 대체합니다. 마찬가지로, *compresslevel*은 주어지면 생성자를 대체합니다. 아카이브는 `'w'`, `'x'` 또는 `'a'` 모드로 열려 있어야 합니다.

  참고

  ZIP 파일 표준은 역사적으로 메타데이터 인코딩을 지정하지 않았지만, 상호 운용성을 위해 CP437(원래의 IBM PC 인코딩)을 강력히 권장했습니다. 최근 버전은 UTF-8(만)의 사용을 허용합니다. 이 모듈에서는, 멤버 이름에 ASCII가 아닌 문자가 포함되어 있으면 자동으로 UTF-8을 사용해서 씁니다. ASCII나 UTF-8 이외의 인코딩으로 멤버 이름을 쓸 수는 없습니다.

  참고

  아카이브 이름은 아카이브 루트에 상대적이어야 합니다. 즉, 경로 구분 기호로 시작해서는 안 됩니다.

  참고

  `arcname`(또는 `arcname`이 제공되지 않으면 `filename`)에 널 바이트가 포함되어 있으면, 아카이브의 파일 이름이 널 바이트에서 잘립니다.

  참고

  파일 이름이 슬래시로 시작하면 윈도우 시스템의 일부 zip 프로그램에서 아카이브를 열 수 없게 될 수 있습니다.

  버전 3.6에서 변경: `'r'` 모드로 만들어진 ZipFile이나 닫힌 ZipFile에서 [`write()`](#zipfile.ZipFile.write "zipfile.ZipFile.write")를 호출하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 이전에는 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생했습니다.

**ZipFile.writestr(*zinfo_or_arcname*, *data*, *compress_type=None*, *compresslevel=None*)**
  파일을 아카이브에 기록합니다. 내용은 *data*이며, [`str`](../builtins/stdtypes.md#str "str")이나 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 인스턴스일 수 있습니다; `str`이면 먼저 UTF-8로 인코딩됩니다. *zinfo_or_arcname*은 아카이브에 제공될 파일 이름이거나 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 인스턴스입니다. 인스턴스이면 최소한 파일명, 날짜 및 시간을 지정해야 합니다. 이름이면, 날짜와 시간이 현재 날짜와 시간으로 설정됩니다. 아카이브는 `'w'`, `'x'` 또는 `'a'` 모드로 열려 있어야 합니다.

  주어지면, *compress_type*은 새 항목에 대해 생성자의 *compression* 매개 변수에 제공되거나 *zinfo_or_arcname*([`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 인스턴스인 경우)의 값을 대체합니다. 마찬가지로, *compresslevel*은 주어지면 생성자를 대체합니다.

  참고

  [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 인스턴스를 *zinfo_or_arcname* 매개 변수로 전달할 때, 사용되는 압축 방법은 주어진 `ZipInfo` 인스턴스의 *compress_type* 멤버에 지정된 압축 방법입니다. 기본적으로, `ZipInfo` 생성자는 이 멤버를 [`ZIP_STORED`](#zipfile.ZIP_STORED "zipfile.ZIP_STORED")로 설정합니다.

  버전 3.2에서 변경: *compress_type* 인자.

  버전 3.6에서 변경: `'r'` 모드로 만들어진 ZipFile이나 닫힌 ZipFile에서 [`writestr()`](#zipfile.ZipFile.writestr "zipfile.ZipFile.writestr")을 호출하면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 이전에는 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생했습니다.

  버전 3.14에서 변경: 이제 `SOURCE_DATE_EPOCH` 환경 변수를 존중합니다. 설정되어 있으면, ZIP 아카이브에 기록되는 파일의 수정 타임스탬프로 현재 시간 대신 이 값을 사용합니다.

**ZipFile.mkdir(*zinfo_or_directory*, *mode=511*)**
  아카이브 안에 디렉터리를 만듭니다. *zinfo_or_directory*가 문자열이면, *mode* 인자에 지정된 모드로 아카이브 안에 디렉터리가 만들어집니다. 하지만 *zinfo_or_directory*가 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 인스턴스이면 *mode* 인자는 무시됩니다.

  아카이브는 모드 `'w'`, `'x'`, `'a'` 중 하나로 열려 있어야 합니다.

  버전 3.11에 추가.

다음과 같은 데이터 어트리뷰트도 사용할 수 있습니다:

**ZipFile.filename**
  ZIP 파일의 이름.

**ZipFile.debug**
  사용할 디버그 출력 수준. 이것은 `0`(기본값, 출력 없음)에서 `3`(가장 많은 출력)으로 설정될 수 있습니다. 디버깅 정보는 `sys.stdout`에 기록됩니다.

**ZipFile.comment**
  ZIP 파일에 연관되는 주석은 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체입니다. `'w'`, `'x'` 또는 `'a'` 모드로 만들어진 [`ZipFile`](#zipfile.ZipFile "zipfile.ZipFile") 인스턴스에 주석을 대입하면, 65535바이트를 넘지 않아야 합니다. 이보다 긴 주석은 잘립니다.

## Path 객체

**class zipfile.Path(*root*, *at=''*)**
  `root` zip 파일([`ZipFile`](#zipfile.ZipFile "zipfile.ZipFile") 생성자에 전달하기에 적합한 `ZipFile` 인스턴스나 `file`일 수 있습니다)에서 Path 객체를 생성합니다.

  `at`은 zip 파일 내에서 이 Path의 위치를 지정합니다, 예를 들어 ‘dir/file.txt’, ‘dir/’ 또는 ‘’. 기본값은 빈 문자열이며, 루트를 나타냅니다.

  참고

  [`Path`](#zipfile.Path "zipfile.Path") 클래스는 ZIP 아카이브 안의 파일 이름을 정제하지 않습니다. [`ZipFile.extract()`](#zipfile.ZipFile.extract "zipfile.ZipFile.extract")와 [`ZipFile.extractall()`](#zipfile.ZipFile.extractall "zipfile.ZipFile.extractall") 메서드와 달리, 경로 탐색 취약점(예를 들어, 절대 경로나 “..” 구성 요소가 있는 경로)을 막기 위해 파일 이름을 검증하거나 정제하는 것은 호출자의 책임입니다. 신뢰할 수 없는 아카이브를 처리할 때는, [`os.path.abspath()`](os.path.md#os.path.abspath "os.path.abspath")를 사용해서 파일 이름을 결정하고 [`os.path.commonpath()`](os.path.md#os.path.commonpath "os.path.commonpath")로 대상 디렉터리와 비교해서 확인하는 것을 고려하세요.

Path 객체는 [`pathlib.Path`](pathlib.md#pathlib.Path "pathlib.Path") 객체의 다음 기능을 노출합니다:

`/` 연산자나 `joinpath`를 사용하여 Path 객체를 순회할 수 있습니다.

**Path.name**
  최종 경로 구성 요소.

**Path.open(*mode='r'*, *, *pwd*, )**
  현재 경로에서 [`ZipFile.open()`](#zipfile.ZipFile.open "zipfile.ZipFile.open")을 호출합니다. 지원되는 모드를 통해 읽기 또는 쓰기, 텍스트 또는 바이너리로 여는 것을 허락합니다: ‘r’, ‘w’, ‘rb’, ‘wb’. 위치와 키워드 인자는 텍스트로 열 때 [`io.TextIOWrapper`](io.md#io.TextIOWrapper "io.TextIOWrapper")로 전달되고 그렇지 않으면 무시됩니다. `pwd`는 `ZipFile.open()`에 대한 `pwd` 매개 변수입니다.

  버전 3.9에서 변경: open에 텍스트와 바이너리 모드에 대한 지원이 추가되었습니다. 기본 모드는 이제 텍스트입니다.

  버전 3.11.2에서 변경: `encoding` 매개변수를 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 일으키지 않고 위치 인자로 제공할 수 있습니다. 3.9에서 가능했던 것과 같습니다. 패치되지 않은 3.10과 3.11 버전과 호환되어야 하는 코드는 `encoding`을 포함한 모든 [`io.TextIOWrapper`](io.md#io.TextIOWrapper "io.TextIOWrapper") 인자를 키워드로 전달해야 합니다.

**Path.iterdir()**
  현재 디렉터리의 자식을 열거합니다.

**Path.is_dir()**
  현재 컨텍스트가 디렉터리를 참조하면 `True`를 반환합니다.

**Path.is_file()**
  현재 컨텍스트가 파일을 참조하면 `True`를 반환합니다.

**Path.is_symlink()**
  현재 컨텍스트가 심볼릭 링크를 참조하면 `True`를 반환합니다.

  버전 3.12에 추가.

  버전 3.13에서 변경: 이전에는 `is_symlink`가 무조건 `False`를 반환했습니다.

**Path.exists()**
  현재 컨텍스트가 zip 파일에 있는 파일이나 디렉터리를 참조하면 `True`를 반환합니다.

**Path.suffix**
  마지막 구성 요소의 점으로 구분된 마지막 부분(있다면). 흔히 파일 확장자라고 부릅니다.

  버전 3.11에 추가: [`Path.suffix`](#zipfile.Path.suffix "zipfile.Path.suffix") 프로퍼티가 추가되었습니다.

**Path.stem**
  접미사(suffix)가 없는 최종 경로 구성 요소.

  버전 3.11에 추가: [`Path.stem`](#zipfile.Path.stem "zipfile.Path.stem") 프로퍼티가 추가되었습니다.

**Path.suffixes**
  경로의 접미사 리스트. 흔히 파일 확장자라고 부릅니다.

  버전 3.11에 추가: [`Path.suffixes`](#zipfile.Path.suffixes "zipfile.Path.suffixes") 프로퍼티가 추가되었습니다.

**Path.read_text(*, )**
  현재 파일을 유니코드 텍스트로 읽습니다. 위치와 키워드 인자는 [`io.TextIOWrapper`](io.md#io.TextIOWrapper "io.TextIOWrapper")로 전달됩니다 (컨텍스트에 의해 암시되는 `buffer` 제외).

  버전 3.11.2에서 변경: `encoding` 매개변수를 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 일으키지 않고 위치 인자로 제공할 수 있습니다. 3.9에서 가능했던 것과 같습니다. 패치되지 않은 3.10과 3.11 버전과 호환되어야 하는 코드는 `encoding`을 포함한 모든 [`io.TextIOWrapper`](io.md#io.TextIOWrapper "io.TextIOWrapper") 인자를 키워드로 전달해야 합니다.

**Path.read_bytes()**
  현재 파일을 바이트열로 읽습니다.

**Path.joinpath(other*)**
  *other* 인자들을 각각 이어 붙인 새 Path 객체를 반환합니다. 다음은 모두 동등합니다:

  ```python
  >>> Path(...).joinpath('child').joinpath('grandchild')
  >>> Path(...).joinpath('child', 'grandchild')
  >>> Path(...) / 'child' / 'grandchild'
  ```

  버전 3.10에서 변경: 3.10 이전에는, `joinpath`가 문서로 만들어지지 않았고 정확히 하나의 매개변수를 받아들였습니다.

[zipp](https://pypi.org/project/zipp/) 프로젝트는 최신 path 객체 기능의 이전 파이썬용 역이식을 제공합니다. 변경 사항을 미리 사용해 보려면 `zipfile.Path` 대신 `zipp.Path`를 사용하세요.

## PyZipFile 객체

[`PyZipFile`](#zipfile.PyZipFile "zipfile.PyZipFile") 생성자는 [`ZipFile`](#zipfile.ZipFile "zipfile.ZipFile") 생성자와 같은 매개 변수와 하나의 추가 매개 변수 *optimize*를 취합니다.

**class zipfile.PyZipFile(*file*, *mode='r'*, *compression=ZIP_STORED*, *allowZip64=True*, *optimize=-1*)**
  버전 3.2에서 변경: *optimize* 매개 변수를 추가했습니다.

  버전 3.4에서 변경: ZIP64 확장은 기본적으로 활성화됩니다.

  인스턴스에는 [`ZipFile`](#zipfile.ZipFile "zipfile.ZipFile") 객체의 메서드들 외에 한 가지 추가 메서드가 있습니다:

  **writepy(*pathname*, *basename=''*, *filterfunc=None*)**
    파일 `*.py`를 검색하고 해당 파일을 아카이브에 추가합니다.

    [`PyZipFile`](#zipfile.PyZipFile "zipfile.PyZipFile")에 대한 *optimize* 매개 변수가 제공되지 않았거나 `-1`이면, 해당 파일은 `*.pyc` 파일이며, 필요하면 컴파일합니다.

    [`PyZipFile`](#zipfile.PyZipFile "zipfile.PyZipFile")에 대한 *optimize* 매개 변수가 `0`, `1` 또는 `2`이면, 해당 최적화 수준([`compile()`](../builtins/functions.md#compile "compile")을 참조하십시오)의 파일 만 아카이브에 추가되며, 필요하면 컴파일합니다.

    *pathname*이 파일이면, 파일 이름은 `.py`로 끝나야하며, 단지 그 (해당 `*.pyc`) 파일 만 최상위 수준에 추가됩니다 (경로 정보 없음). *pathname*이 `.py`로 끝나지 않는 파일이면, [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다. 디렉터리이고, 디렉터리가 패키지 디렉터리가 아니면, 모든 파일 `*.pyc`가 최상위 수준에 추가됩니다. 디렉터리가 패키지 디렉터리이면, 모든 `*.pyc`가 패키지 이름의 파일 경로 아래에 추가되고, 서브 디렉터리가 패키지 디렉터리이면, 이들 모두도 재귀적으로 정렬된 순서로 추가됩니다.

    *basename*은 내부 전용입니다.

    *filterfunc*가 주어지면, 단일 문자열 인자를 취하는 함수여야 합니다. 아카이브에 추가되기 전에 각 경로(개별 전체 파일 경로를 포함합니다)를 전달합니다. *filterfunc*가 거짓 값을 반환하면, 경로가 추가되지 않으며, 디렉터리이면 내용이 무시됩니다. 예를 들어, 테스트 파일이 모두 `test` 디렉터리에 있거나 문자열 `test_`로 시작하면, *filterfunc*를 사용하여 해당 파일들을 제외할 수 있습니다:

    ```python
    >>> zf = PyZipFile('myprog.zip', 'w')
    >>> def notests(s):
    ...     fn = os.path.basename(s)
    ...     return (not (fn == 'test' or fn.startswith('test_')))
    ...
    >>> zf.writepy('myprog', filterfunc=notests)
    ```

    [`writepy()`](#zipfile.PyZipFile.writepy "zipfile.PyZipFile.writepy") 메서드는 다음과 같은 파일 이름으로 아카이브를 만듭니다:

    ```python
    string.pyc                   # 최상위 이름
    test/__init__.pyc            # 패키지 디렉터리
    test/testall.pyc             # 모듈 test.testall
    test/bogus/__init__.pyc      # 서브 패키지 디렉터리
    test/bogus/myfile.pyc        # 서브 모듈 test.bogus.myfile
    ```

    버전 3.4에서 변경: *filterfunc* 매개 변수를 추가했습니다.

    버전 3.6.2에서 변경: *pathname* 매개 변수는 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

    버전 3.7에서 변경: 재귀는 디렉터리 항목을 정렬합니다.

## ZipInfo 객체

[`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 클래스의 인스턴스는 [`ZipFile`](#zipfile.ZipFile "zipfile.ZipFile") 객체의 [`getinfo()`](#zipfile.ZipFile.getinfo "zipfile.ZipFile.getinfo")와 [`infolist()`](#zipfile.ZipFile.infolist "zipfile.ZipFile.infolist") 메서드가 반환합니다. 각 객체는 ZIP 아카이브의 단일 멤버에 대한 정보를 저장합니다.

파일 시스템 파일의 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 인스턴스를 만드는 클래스 메서드가 하나 있습니다:

**classmethod ZipInfo.from_file(*filename*, *arcname=None*, *, *strict_timestamps=True*)**
  zip 파일에 파일을 추가할 수 있도록, 파일 시스템의 파일에 대한 [`ZipInfo`](#zipfile.ZipInfo "zipfile.ZipInfo") 인스턴스를 생성합니다.

  *filename*은 파일 시스템에서 파일이나 디렉터리의 경로여야 합니다.

  *arcname*이 지정되면, 아카이브 내에서의 이름으로 사용됩니다. *arcname*을 지정하지 않으면, 이름은 *filename*과 같지만, 드라이브 문자와 선행 경로 구분 기호가 제거됩니다.

  *strict_timestamps* 인자를 `False`로 설정하면, 1980-01-01 이전의 zip 파일을 허용하는 대신 타임 스탬프를 1980-01-01로 설정합니다. 2107-12-31 이후의 파일에 대해서도 비슷한 동작이 발생하며, 타임 스탬프는 역시 한곗값으로 설정됩니다.

  버전 3.6에 추가.

  버전 3.6.2에서 변경: *filename* 매개 변수는 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.8에서 변경: *strict_timestamps* 키워드 전용 매개 변수를 추가했습니다.

인스턴스에는 다음과 같은 메서드와 어트리뷰트가 있습니다:

**ZipInfo.is_dir()**
  이 아카이브 멤버가 디렉터리이면 `True`를 반환합니다.

  이것은 항목 이름을 사용합니다: 디렉터리는 항상 `/`로 끝나야 합니다.

  버전 3.6에 추가.

**ZipInfo.filename**
  아카이브에서의 파일의 이름.

**ZipInfo.date_time**
  아카이브 멤버를 마지막으로 수정한 시간과 날짜. ZIP 파일의 중앙 디렉터리에 있는 “마지막 [수정] 파일 시간”과 “마지막 [수정] 파일 날짜” 필드를 나타내는 여섯 개의 값으로 구성된 튜플입니다.

  튜플은 다음을 포함합니다:

  | 인덱스 | 값 |
  | --- | --- |
  | `0` | 연도 (>= 1980) |
  | `1` | 월 (1에서 시작) |
  | `2` | 월 중 일 (1에서 시작) |
  | `3` | 시간 (0에서 시작) |
  | `4` | 분 (0에서 시작) |
  | `5` | 초 (0에서 시작) |

  참고

  ZIP 형식은 서로 다른 위치(중앙 디렉터리, NTFS/UNIX 시스템용 추가 필드 등)에서 여러 타임스탬프 필드를 지원합니다. 이 어트리뷰트는 구체적으로 중앙 디렉터리의 타임스탬프를 반환합니다. ZIP 파일의 중앙 디렉터리 타임스탬프 형식은 1980년 이전의 타임스탬프를 지원하지 않습니다. 일부 추가 필드 형식(UNIX 타임스탬프 같은)은 더 이른 날짜를 표현할 수 있지만, 이 어트리뷰트는 중앙 디렉터리 타임스탬프만 반환합니다.

  다른 zip 도구의 동작과 일치하도록, 중앙 디렉터리 타임스탬프는 UTC 시간이 아니라 현지 시간을 나타내는 것으로 해석됩니다.

**ZipInfo.compress_type**
  아카이브 멤버의 압축 유형.

**ZipInfo.comment**
  [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체로 제공되는 개별 아카이브 멤버에 대한 주석.

**ZipInfo.extra**
  확장 필드 데이터. [PKZIP Application Note](https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT)는 이 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체에 포함된 데이터의 내부 구조에 대한 주석을 포함합니다.

**ZipInfo.create_system**
  ZIP 아카이브를 만든 시스템.

**ZipInfo.create_version**
  ZIP 아카이브를 만든 PKZIP 버전.

**ZipInfo.extract_version**
  아카이브를 추출하기 위해 필요한 PKZIP 버전.

**ZipInfo.reserved**
  반드시 0이어야 합니다.

**ZipInfo.flag_bits**
  ZIP 플래그 비트.

**ZipInfo.volume**
  파일 헤더의 볼륨 번호.

**ZipInfo.internal_attr**
  내부 어트리뷰트.

**ZipInfo.external_attr**
  외부 파일 어트리뷰트.

**ZipInfo.header_offset**
  파일 헤더의 바이트 오프셋.

**ZipInfo.CRC**
  압축되지 않은 파일의 CRC-32.

**ZipInfo.compress_size**
  압축된 데이터의 크기.

**ZipInfo.file_size**
  압축되지 않은 파일의 크기.

## 명령 줄 인터페이스

`zipfile` 모듈은 ZIP 아카이브와 상호 작용하는 간단한 명령줄 인터페이스를 제공합니다.

새 ZIP 아카이브를 만들려면 [`-c`](#cmdoption-zipfile-c) 옵션 뒤에 이름을 지정한 다음 포함해야 할 파일 이름을 나열하십시오:

```shell-session
$ python -m zipfile -c monty.zip spam.txt eggs.txt
```

디렉터리 전달도 허용됩니다:

```shell-session
$ python -m zipfile -c monty.zip life-of-brian_1979/
```

ZIP 아카이브를 지정된 디렉터리로 추출하려면, [`-e`](#cmdoption-zipfile-e) 옵션을 사용하십시오:

```shell-session
$ python -m zipfile -e monty.zip target-dir/
```

ZIP 아카이브에 있는 파일 목록을 보려면, [`-l`](#cmdoption-zipfile-l) 옵션을 사용하십시오:

```shell-session
$ python -m zipfile -l monty.zip
```

### 명령 줄 옵션

**-l <zipfile>**

**--list <zipfile>**
  zip 파일에 있는 파일을 나열합니다.

**-c <zipfile> <source1> ... <sourceN>**

**--create <zipfile> <source1> ... <sourceN>**
  소스 파일로 zip 파일을 만듭니다.

**-e <zipfile> <output_dir>**

**--extract <zipfile> <output_dir>**
  zip 파일을 대상 디렉터리로 추출합니다.

**-t <zipfile>**

**--test <zipfile>**
  zip 파일이 유효한지 테스트합니다.

**--metadata-encoding <encoding>**
  [`-l`](#cmdoption-zipfile-l), [`-e`](#cmdoption-zipfile-e), [`-t`](#cmdoption-zipfile-t)에서 사용할 멤버 이름의 인코딩을 지정합니다.

  버전 3.11에 추가.

## 압축 해제 함정

아래 나열된 일부 함정으로 인해 zipfile 모듈에서의 추출이 실패할 수 있습니다.

### 파일 자체에서

잘못된 암호 / CRC 체크섬 / ZIP 형식 또는 지원되지 않는 압축 방법 / 암호 해독으로 인해 압축 해제에 실패할 수 있습니다.

### 파일 시스템 제약

다른 파일 시스템의 제한을 초과하면 압축 해제에 실패할 수 있습니다. 가령 디렉터리 항목에 허용되는 문자, 파일 이름 길이, 경로명 길이, 단일 파일 크기 및 파일 수 등.

### 자원 제한

메모리나 디스크 볼륨이 부족하면 압축 해제에 실패합니다. 예를 들어, 압축 해제 폭탄(일명 [ZIP bomb](https://en.wikipedia.org/wiki/Zip_bomb))을 zipfile 라이브러리에 적용하면 디스크 볼륨이 소진될 수 있습니다.

### 중단

Ctrl-C 누르기나 압축 해제 프로세스를 죽이는 것과 같은 압축 해제 중 중단으로 인해 아카이브 압축 해제가 불완전할 수 있습니다.

### 추출의 기본 동작

기본 추출 동작을 모르면 예기치 않은 압축 해제 결과가 발생할 수 있습니다. 예를 들어, 같은 아카이브를 두 번 추출하면, 묻지 않고 파일을 덮어씁니다.
