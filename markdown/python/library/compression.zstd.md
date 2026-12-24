<!-- 원문: https://docs.python.org/3.15/library/compression.zstd.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `compression.zstd` — Zstandard 형식과 호환되는 압축

버전 3.14에 추가.

**소스 코드:** [Lib/compression/zstd/__init__.py](https://github.com/python/cpython/tree/3.15/Lib/compression/zstd/__init__.py)

---

이 모듈은 Zstandard(또는 *zstd*) 압축 알고리즘을 사용하여 데이터를 압축하고 압축을 푸는 클래스와 함수를 제공합니다. [zstd 매뉴얼](https://facebook.github.io/zstd/doc/api_manual_latest.html)은 Zstandard를 “zlib 수준의 실시간 압축 시나리오와 더 나은 압축률을 목표로 하는 빠른 무손실 압축 알고리즘”으로 설명합니다. 또한 **zstd** 유틸리티가 만든 `.zst` 파일의 내용과 원시 zstd 압축 스트림을 읽고 쓰는 것을 지원하는 파일 인터페이스도 포함되어 있습니다.

`compression.zstd` 모듈에는 다음이 포함됩니다:

- 압축된 파일을 읽고 쓰기 위한 [`open()`](#compression.zstd.open "compression.zstd.open") 함수와 [`ZstdFile`](#compression.zstd.ZstdFile "compression.zstd.ZstdFile") 클래스.
- 증분 압축(해제)을 위한 [`ZstdCompressor`](#compression.zstd.ZstdCompressor "compression.zstd.ZstdCompressor")와 [`ZstdDecompressor`](#compression.zstd.ZstdDecompressor "compression.zstd.ZstdDecompressor") 클래스.
- 일괄 압축(해제)을 위한 [`compress()`](#compression.zstd.compress "compression.zstd.compress")와 [`decompress()`](#compression.zstd.decompress "compression.zstd.decompress") 함수.
- Zstandard 딕셔너리를 훈련하고 관리하기 위한 [`train_dict()`](#compression.zstd.train_dict "compression.zstd.train_dict")와 [`finalize_dict()`](#compression.zstd.finalize_dict "compression.zstd.finalize_dict") 함수 및 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict") 클래스.
- 고급 압축(해제) 매개변수를 설정하기 위한 [`CompressionParameter`](#compression.zstd.CompressionParameter "compression.zstd.CompressionParameter"), [`DecompressionParameter`](#compression.zstd.DecompressionParameter "compression.zstd.DecompressionParameter"), [`Strategy`](#compression.zstd.Strategy "compression.zstd.Strategy") 클래스.

이것은 [선택적 모듈](../glossary.md#term-optional-module)입니다. CPython 사본에 이 모듈이 없으면, 배포자(즉, 여러분에게 파이썬을 제공한 주체)의 설명서를 찾아보세요. 여러분이 배포자라면, [선택적 모듈의 요구 사항](../using/configure.md#optional-module-requirements)를 참조하세요.

## 예외

**exception compression.zstd.ZstdError**
  이 예외는 압축이나 압축 해제 중에, 또는 압축기(해제기) 상태를 초기화하는 동안 에러가 발생하면 발생합니다.

## 압축 파일 읽기와 쓰기

**compression.zstd.open(*file*, */*, *mode='rb'*, *, *level=None*, *options=None*, *zstd_dict=None*, *encoding=None*, *errors=None*, *newline=None*)**
  Zstandard로 압축된 파일을 바이너리나 텍스트 모드로 열고, [파일 객체](../glossary.md#term-file-object)를 반환합니다.

  *file* 인자는 파일 이름([`str`](../builtins/stdtypes.md#str "str"), [`bytes`](../builtins/stdtypes.md#bytes "bytes") 또는 [경로류](../glossary.md#term-path-like-object) 객체로 지정)일 수 있으며 이 경우 명명된 파일이 열리고, 또는 읽거나 쓸 기존 파일 객체일 수 있습니다.

  mode 인자는 읽기 위한 `'rb'`(기본값), 덮어쓰기 위한 `'wb'`, 덧붙이기 위한 `'ab'` 또는 배타적 생성을 위한 `'xb'`일 수 있습니다. 각각 `'r'`, `'w'`, `'a'`, `'x'`로 동등하게 지정할 수 있습니다. `'rt'`, `'wt'`, `'at'`, `'xt'`를 사용하여 각각 텍스트 모드로 열 수도 있습니다.

  읽을 때, *options* 인자는 고급 압축 해제 매개변수를 제공하는 딕셔너리일 수 있습니다. 지원되는 매개변수에 대한 자세한 정보는 [`DecompressionParameter`](#compression.zstd.DecompressionParameter "compression.zstd.DecompressionParameter")를 참조하세요. *zstd_dict* 인자는 압축 해제 중에 사용할 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict") 인스턴스입니다. 읽을 때, *level* 인자가 None이 아니면 `TypeError`가 발생합니다.

  쓸 때, *options* 인자는 고급 압축 매개변수를 제공하는 딕셔너리일 수 있습니다. 지원되는 매개변수에 대한 자세한 정보는 [`CompressionParameter`](#compression.zstd.CompressionParameter "compression.zstd.CompressionParameter")를 참조하세요. *level* 인자는 압축된 데이터를 쓸 때 사용할 압축 수준입니다. *level*이나 *options* 중 하나만 None이 아닐 수 있습니다. *zstd_dict* 인자는 압축 중에 사용할 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict") 인스턴스입니다.

  바이너리 모드에서, 이 함수는 [`ZstdFile`](#compression.zstd.ZstdFile "compression.zstd.ZstdFile") 생성자와 동등합니다: `ZstdFile(file, mode, ...)`. 이 경우, *encoding*, *errors*, *newline* 매개변수를 제공해서는 안 됩니다.

  텍스트 모드에서, [`ZstdFile`](#compression.zstd.ZstdFile "compression.zstd.ZstdFile") 객체가 만들어지고, 지정된 인코딩, 에러 처리 동작, 줄 끝을 사용하는 [`io.TextIOWrapper`](io.md#io.TextIOWrapper "io.TextIOWrapper") 인스턴스로 감싸집니다.

**class compression.zstd.ZstdFile(*file*, */*, *mode='rb'*, *, *level=None*, *options=None*, *zstd_dict=None*)**
  Zstandard로 압축된 파일을 바이너리 모드로 엽니다.

  [`ZstdFile`](#compression.zstd.ZstdFile "compression.zstd.ZstdFile")은 이미 열려 있는 [파일 객체](../glossary.md#term-file-object)를 감싸거나, 명명된 파일에 직접 작용할 수 있습니다. *file* 인자는 감쌀 파일 객체나 열 파일의 이름([`str`](../builtins/stdtypes.md#str "str"), [`bytes`](../builtins/stdtypes.md#bytes "bytes") 또는 [경로류](../glossary.md#term-path-like-object) 객체)을 지정합니다. 기존 파일 객체를 감싸는 경우, 감싸진 파일은 `ZstdFile`이 닫힐 때 닫히지 않습니다.

  *mode* 인자는 읽기 위한 `'rb'`(기본값), 덮어쓰기 위한 `'wb'`, 배타적 생성을 위한 `'xb'` 또는 덧붙이기 위한 `'ab'`일 수 있습니다. 각각 `'r'`, `'w'`, `'x'`, `'a'`로 동등하게 지정할 수 있습니다.

  *file*이 (실제 파일 이름이 아니라) 파일 객체이면, `'w'` 모드는 파일을 자르지 않으며, 대신 `'a'`와 동등합니다.

  읽을 때, *options* 인자는 고급 압축 해제 매개변수를 제공하는 딕셔너리일 수 있습니다. 지원되는 매개변수에 대한 자세한 정보는 [`DecompressionParameter`](#compression.zstd.DecompressionParameter "compression.zstd.DecompressionParameter")를 참조하세요. *zstd_dict* 인자는 압축 해제 중에 사용할 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict") 인스턴스입니다. 읽을 때, *level* 인자가 None이 아니면 `TypeError`가 발생합니다.

  쓸 때, *options* 인자는 고급 압축 매개변수를 제공하는 딕셔너리일 수 있습니다. 지원되는 매개변수에 대한 자세한 정보는 [`CompressionParameter`](#compression.zstd.CompressionParameter "compression.zstd.CompressionParameter")를 참조하세요. *level* 인자는 압축된 데이터를 쓸 때 사용할 압축 수준입니다. *level*이나 *options* 중 하나만 전달할 수 있습니다. *zstd_dict* 인자는 압축 중에 사용할 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict") 인스턴스입니다.

  `ZstdFile`은 [`detach()`](io.md#io.BufferedIOBase.detach "io.BufferedIOBase.detach")와 [`truncate()`](io.md#io.IOBase.truncate "io.IOBase.truncate")를 제외하고 [`io.BufferedIOBase`](io.md#io.BufferedIOBase "io.BufferedIOBase")가 지정하는 모든 멤버를 지원합니다. 이터레이션과 [`with`](../reference/compound_stmts.md#with) 문이 지원됩니다.

  다음과 같은 메서드와 어트리뷰트도 제공됩니다:

  **peek(*size=-1*)**
    파일 위치를 진행하지 않고 버퍼링 된 데이터를 반환합니다. EOF에 도달하지 않았으면, 최소 1바이트의 데이터가 반환됩니다. 반환되는 정확한 바이트 수는 지정되지 않습니다 (*size* 인자는 무시됩니다).

    참고

    [`peek()`](#compression.zstd.ZstdFile.peek "compression.zstd.ZstdFile.peek")를 호출해도 [`ZstdFile`](#compression.zstd.ZstdFile "compression.zstd.ZstdFile")의 파일 위치는 변경되지 않지만, 하부 파일 객체의 위치는 변경될 수 있습니다 (예를 들어, *file*에 파일 객체를 전달하여 `ZstdFile`을 생성한 경우).

  **mode**
    읽기는 `'rb'`, 쓰기는 `'wb'`.

  **name**
    Zstandard 파일의 이름. 하부 [파일 객체](../glossary.md#term-file-object)의 [`name`](io.md#io.FileIO.name "io.FileIO.name") 어트리뷰트와 동등합니다.

## 메모리에서의 데이터 압축과 압축 해제

**compression.zstd.compress(*data*, *level=None*, *options=None*, *zstd_dict=None*)**
  *data*([바이트열류 객체](../glossary.md#term-bytes-like-object))를 압축하고, 압축된 데이터를 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체로 반환합니다.

  *level* 인자는 압축 수준을 제어하는 정수입니다. *level*은 *options*에서 [`CompressionParameter.compression_level`](#compression.zstd.CompressionParameter.compression_level "compression.zstd.CompressionParameter.compression_level")을 설정하는 것의 대안입니다. *level*에 전달할 수 있는 값을 얻으려면 `compression_level`에 [`bounds()`](#compression.zstd.CompressionParameter.bounds "compression.zstd.CompressionParameter.bounds")를 사용하세요. 고급 압축 옵션이 필요하면, *level* 인자를 생략하고 *options* 딕셔너리에 `CompressionParameter.compression_level` 매개변수를 설정해야 합니다.

  *options* 인자는 고급 압축 매개변수가 담긴 파이썬 딕셔너리입니다. 압축 매개변수에 유효한 키와 값은 [`CompressionParameter`](#compression.zstd.CompressionParameter "compression.zstd.CompressionParameter") 설명서의 일부로 문서화되어 있습니다.

  *zstd_dict* 인자는 압축 효율을 높이기 위한 훈련된 데이터가 담긴 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict")의 인스턴스입니다. 함수 [`train_dict()`](#compression.zstd.train_dict "compression.zstd.train_dict")를 사용하여 Zstandard 딕셔너리를 생성할 수 있습니다.

**compression.zstd.decompress(*data*, *zstd_dict=None*, *options=None*)**
  *data*([바이트열류 객체](../glossary.md#term-bytes-like-object))의 압축을 풀고, 압축이 풀린 데이터를 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체로 반환합니다.

  *options* 인자는 고급 압축 해제 매개변수가 담긴 파이썬 딕셔너리입니다. 압축 매개변수에 유효한 키와 값은 [`DecompressionParameter`](#compression.zstd.DecompressionParameter "compression.zstd.DecompressionParameter") 설명서의 일부로 문서화되어 있습니다.

  *zstd_dict* 인자는 압축 중에 사용된 훈련된 데이터가 담긴 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict")의 인스턴스입니다. 압축 중에 사용된 것과 같은 Zstandard 딕셔너리여야 합니다.

  *data*가 서로 구별되는 여러 압축 프레임을 이어 붙인 것이면, 이 프레임들을 모두 압축 해제하고 결과를 이어 붙인 것을 반환합니다.

**class compression.zstd.ZstdCompressor(*level=None*, *options=None*, *zstd_dict=None*)**
  데이터를 증분 압축하는 데 사용할 수 있는 압축기 객체를 만듭니다.

  단일 데이터 청크를 압축하는 더 편리한 방법은 모듈 수준 함수 [`compress()`](#compression.zstd.compress "compression.zstd.compress")를 참조하세요.

  *level* 인자는 압축 수준을 제어하는 정수입니다. *level*은 *options*에서 [`CompressionParameter.compression_level`](#compression.zstd.CompressionParameter.compression_level "compression.zstd.CompressionParameter.compression_level")을 설정하는 것의 대안입니다. *level*에 전달할 수 있는 값을 얻으려면 `compression_level`에 [`bounds()`](#compression.zstd.CompressionParameter.bounds "compression.zstd.CompressionParameter.bounds")를 사용하세요. 고급 압축 옵션이 필요하면, *level* 인자를 생략하고 *options* 딕셔너리에 `CompressionParameter.compression_level` 매개변수를 설정해야 합니다.

  *options* 인자는 고급 압축 매개변수가 담긴 파이썬 딕셔너리입니다. 압축 매개변수에 유효한 키와 값은 [`CompressionParameter`](#compression.zstd.CompressionParameter "compression.zstd.CompressionParameter") 설명서의 일부로 문서화되어 있습니다.

  *zstd_dict* 인자는 압축 효율을 높이기 위한 훈련된 데이터가 담긴 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict")의 선택적 인스턴스입니다. 함수 [`train_dict()`](#compression.zstd.train_dict "compression.zstd.train_dict")를 사용하여 Zstandard 딕셔너리를 생성할 수 있습니다.

  **compress(*data*, *mode=ZstdCompressor.CONTINUE*)**
    *data*([바이트열류 객체](../glossary.md#term-bytes-like-object))를 압축하고, 가능하면 압축된 데이터가 담긴 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 반환하고, 그렇지 않으면 빈 `bytes` 객체를 반환합니다. *data*의 일부는 이후의 `compress()`와 [`flush()`](#compression.zstd.ZstdCompressor.flush "compression.zstd.ZstdCompressor.flush") 호출에서 사용하기 위해 내부에 버퍼링 될 수 있습니다. 반환된 데이터는 이전의 모든 [`compress()`](#compression.zstd.ZstdCompressor.compress "compression.zstd.ZstdCompressor.compress") 호출의 출력과 이어 붙여야 합니다.

    *mode* 인자는 [`ZstdCompressor`](#compression.zstd.ZstdCompressor "compression.zstd.ZstdCompressor") 어트리뷰트로, [`CONTINUE`](#compression.zstd.ZstdCompressor.CONTINUE "compression.zstd.ZstdCompressor.CONTINUE"), [`FLUSH_BLOCK`](#compression.zstd.ZstdCompressor.FLUSH_BLOCK "compression.zstd.ZstdCompressor.FLUSH_BLOCK") 또는 [`FLUSH_FRAME`](#compression.zstd.ZstdCompressor.FLUSH_FRAME "compression.zstd.ZstdCompressor.FLUSH_FRAME")입니다.

    모든 데이터를 압축기에 제공했으면, [`flush()`](#compression.zstd.ZstdCompressor.flush "compression.zstd.ZstdCompressor.flush") 메서드를 호출하여 압축 과정을 마치세요. *mode*를 [`FLUSH_FRAME`](#compression.zstd.ZstdCompressor.FLUSH_FRAME "compression.zstd.ZstdCompressor.FLUSH_FRAME")으로 설정하여 [`compress()`](#compression.zstd.ZstdCompressor.compress "compression.zstd.ZstdCompressor.compress")를 호출했으면, 새로운 빈 프레임을 써낼 것이므로 `flush()`를 호출해서는 안 됩니다.

  **flush(*mode=ZstdCompressor.FLUSH_FRAME*)**
    압축 과정을 마치고, 압축기의 내부 버퍼에 저장된 모든 데이터가 포함된 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 반환합니다.

    *mode* 인자는 [`ZstdCompressor`](#compression.zstd.ZstdCompressor "compression.zstd.ZstdCompressor") 어트리뷰트로, [`FLUSH_BLOCK`](#compression.zstd.ZstdCompressor.FLUSH_BLOCK "compression.zstd.ZstdCompressor.FLUSH_BLOCK") 또는 [`FLUSH_FRAME`](#compression.zstd.ZstdCompressor.FLUSH_FRAME "compression.zstd.ZstdCompressor.FLUSH_FRAME")입니다.

  **set_pledged_input_size(*size*)**
    다음 프레임에 제공될 압축되지 않은 데이터의 양 *size*를 지정합니다. [`CompressionParameter.content_size_flag`](#compression.zstd.CompressionParameter.content_size_flag "compression.zstd.CompressionParameter.content_size_flag")가 `False`나 `0`이 아닌 한 *size*는 다음 프레임의 프레임 헤더에 기록됩니다. 크기가 `0`이면 프레임이 비어 있음을 뜻합니다. *size*가 `None`이면, 프레임 헤더에서 프레임 크기가 생략됩니다. 압축되지 않은 데이터 크기를 포함하는 프레임은, 특히 높은 압축 수준에서, 압축 해제에 필요한 메모리가 더 적습니다.

    [`last_mode`](#compression.zstd.ZstdCompressor.last_mode "compression.zstd.ZstdCompressor.last_mode")가 [`FLUSH_FRAME`](#compression.zstd.ZstdCompressor.FLUSH_FRAME "compression.zstd.ZstdCompressor.FLUSH_FRAME")이 아니면, 압축기가 프레임의 시작에 있지 않으므로 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 약속된 크기가 [`compress()`](#compression.zstd.ZstdCompressor.compress "compression.zstd.ZstdCompressor.compress")에 제공된 데이터의 실제 크기와 일치하지 않으면, 이후의 `compress()`나 [`flush()`](#compression.zstd.ZstdCompressor.flush "compression.zstd.ZstdCompressor.flush") 호출이 [`ZstdError`](#compression.zstd.ZstdError "compression.zstd.ZstdError")를 발생시킬 수 있고 마지막 데이터 청크가 손실될 수 있습니다.

    [`flush()`](#compression.zstd.ZstdCompressor.flush "compression.zstd.ZstdCompressor.flush")나 [`compress()`](#compression.zstd.ZstdCompressor.compress "compression.zstd.ZstdCompressor.compress")가 모드 [`FLUSH_FRAME`](#compression.zstd.ZstdCompressor.FLUSH_FRAME "compression.zstd.ZstdCompressor.FLUSH_FRAME")으로 호출된 후에는, `set_pledged_input_size()`를 다시 호출하지 않는 한 다음 프레임은 헤더에 프레임 크기를 포함하지 않습니다.

  **CONTINUE**
    압축할 데이터를 더 수집합니다. 즉시 출력을 생성할 수도 있고 그렇지 않을 수도 있습니다. 이 모드는 블록과 프레임당 데이터의 양을 최대화하여 압축률을 최적화합니다.

  **FLUSH_BLOCK**
    블록을 완료하고 데이터 스트림에 씁니다. 지금까지 반환된 데이터는 즉시 압축을 풀 수 있습니다. 지난 데이터는 이후의 [`compress()`](#compression.zstd.ZstdCompressor.compress "compression.zstd.ZstdCompressor.compress") 호출로 생성되는 블록에서 여전히 참조될 수 있어 압축을 개선합니다.

  **FLUSH_FRAME**
    프레임을 완료하고 써냅니다. 이후 [`compress()`](#compression.zstd.ZstdCompressor.compress "compression.zstd.ZstdCompressor.compress")에 제공되는 데이터는 새 프레임에 기록되며 지난 데이터를 참조할 수 *없습니다*.

  **last_mode**
    [`compress()`](#compression.zstd.ZstdCompressor.compress "compression.zstd.ZstdCompressor.compress")나 [`flush()`](#compression.zstd.ZstdCompressor.flush "compression.zstd.ZstdCompressor.flush")에 마지막으로 전달된 모드. 값은 [`CONTINUE`](#compression.zstd.ZstdCompressor.CONTINUE "compression.zstd.ZstdCompressor.CONTINUE"), [`FLUSH_BLOCK`](#compression.zstd.ZstdCompressor.FLUSH_BLOCK "compression.zstd.ZstdCompressor.FLUSH_BLOCK") 또는 [`FLUSH_FRAME`](#compression.zstd.ZstdCompressor.FLUSH_FRAME "compression.zstd.ZstdCompressor.FLUSH_FRAME") 중 하나일 수 있습니다. 초깃값은 `FLUSH_FRAME`으로, 압축기가 새 프레임의 시작에 있음을 나타냅니다.

**class compression.zstd.ZstdDecompressor(*zstd_dict=None*, *options=None*)**
  데이터를 점진적으로 압축 해제하는 데 사용할 수 있는 압축 해제기 객체를 만듭니다.

  전체 압축 스트림의 압축을 한 번에 푸는 더 편리한 방법은 모듈 수준 함수 [`decompress()`](#compression.zstd.decompress "compression.zstd.decompress")를 참조하세요.

  *options* 인자는 고급 압축 해제 매개변수가 담긴 파이썬 딕셔너리입니다. 압축 매개변수에 유효한 키와 값은 [`DecompressionParameter`](#compression.zstd.DecompressionParameter "compression.zstd.DecompressionParameter") 설명서의 일부로 문서화되어 있습니다.

  *zstd_dict* 인자는 압축 중에 사용된 훈련된 데이터가 담긴 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict")의 인스턴스입니다. 압축 중에 사용된 것과 같은 Zstandard 딕셔너리여야 합니다.

  참고

  이 클래스는 [`decompress()`](#compression.zstd.decompress "compression.zstd.decompress") 함수나 [`ZstdFile`](#compression.zstd.ZstdFile "compression.zstd.ZstdFile") 클래스와 달리, 여러 압축 프레임이 담긴 입력을 투명하게 처리하지 않습니다. 다중 프레임 입력의 압축을 풀려면, `decompress()`를 사용하거나, [파일 객체](../glossary.md#term-file-object)로 작업한다면 `ZstdFile`을 사용하거나, 여러 개의 `ZstdDecompressor` 인스턴스를 사용해야 합니다.

  **decompress(*data*, *max_length=-1*)**
    *data*([바이트열류 객체](../glossary.md#term-bytes-like-object))의 압축을 풀고, 압축이 풀린 데이터를 바이트열로 반환합니다. *data*의 일부는 이후의 `decompress()` 호출에서 사용하기 위해 내부에 버퍼링 될 수 있습니다. 반환된 데이터는 이전의 모든 `decompress()` 호출의 출력과 이어 붙여야 합니다.

    *max_length*가 음수가 아니면, 이 메서드는 최대 *max_length* 바이트의 압축 해제된 데이터를 반환합니다. 이 제한에 도달했고 추가 출력이 생성될 수 있으면 (또는 EOF에 도달하면), [`needs_input`](#compression.zstd.ZstdDecompressor.needs_input "compression.zstd.ZstdDecompressor.needs_input") 어트리뷰트가 `False`로 설정됩니다. 이 경우, 다음 [`decompress()`](#compression.zstd.ZstdDecompressor.decompress "compression.zstd.ZstdDecompressor.decompress") 호출은 출력을 더 얻기 위해 *data*를 `b''`로 제공할 수 있습니다. 따라서 전체 내용을 다음과 같이 읽을 수 있습니다:

    ```python
    process_output(d.decompress(data, max_length))
    while not d.eof and not d.needs_input:
        process_output(d.decompress(b"", max_length))
    ```

    모든 입력 데이터가 압축 해제되어 반환되면 (이것이 *max_length* 바이트 미만이거나 *max_length*가 음수이기 때문에), [`needs_input`](#compression.zstd.ZstdDecompressor.needs_input "compression.zstd.ZstdDecompressor.needs_input") 어트리뷰트는 `True`로 설정됩니다.

    프레임의 끝 이후에 데이터를 압축 해제하려고 하면 [`EOFError`](../builtins/exceptions.md#EOFError "EOFError")가 발생합니다. 프레임의 끝 뒤에서 발견된 데이터는 무시되고 [`unused_data`](#compression.zstd.ZstdDecompressor.unused_data "compression.zstd.ZstdDecompressor.unused_data") 어트리뷰트에 저장됩니다.

  **eof**
    스트림 끝 마커에 도달하면 `True`.

  **unused_data**
    압축된 스트림이 끝난 후 발견된 데이터.

    스트림의 끝에 도달하기 전에는, 이것은 `b''`입니다.

  **needs_input**
    [`decompress()`](#compression.zstd.ZstdDecompressor.decompress "compression.zstd.ZstdDecompressor.decompress") 메서드가 새로운 압축된 입력을 요구하기 전에 압축 해제된 데이터를 더 제공할 수 있으면 `False`.

## Zstandard 딕셔너리

**compression.zstd.train_dict(*samples*, *dict_size*)**
  Zstandard 딕셔너리를 훈련하고, [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict") 인스턴스를 반환합니다. Zstandard 딕셔너리는 반복이 적어 전통적으로 압축하기 어려운 작은 크기의 데이터를 더 효율적으로 압축할 수 있게 합니다. 비슷한 데이터 그룹(비슷한 파일 등)을 여러 개 압축한다면, Zstandard 딕셔너리는 압축률과 속도를 크게 개선할 수 있습니다.

  *samples* 인자([`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체의 이터러블)는 Zstandard 딕셔너리를 훈련하는 데 사용되는 샘플의 모집단입니다.

  정수인 *dict_size* 인자는 Zstandard 딕셔너리의 최대 크기(바이트 단위)입니다. Zstandard 설명서는 절대 최댓값으로 100 KB 이하를 제안하지만, 데이터에 따라 최댓값은 종종 더 작을 수 있습니다. 더 큰 딕셔너리는 일반적으로 압축을 느리게 하지만 압축률을 개선합니다. 더 작은 딕셔너리는 더 빠른 압축으로 이어지지만 압축률을 낮춥니다.

**compression.zstd.finalize_dict(*zstd_dict*, */*, *samples*, *dict_size*, *level*)**
  “원시 내용(raw content)” Zstandard 딕셔너리를 일반 Zstandard 딕셔너리로 변환하기 위한 고급 함수. “원시 내용” 딕셔너리는 일반 Zstandard 딕셔너리의 구조를 따를 필요가 없는 바이트의 시퀀스입니다.

  *zstd_dict* 인자는 [`dict_content`](#compression.zstd.ZstdDict.dict_content "compression.zstd.ZstdDict.dict_content")에 원시 딕셔너리 내용이 담긴 [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict") 인스턴스입니다.

  *samples* 인자([`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체의 이터러블)는 Zstandard 딕셔너리를 생성하기 위한 샘플 데이터를 담습니다.

  정수인 *dict_size* 인자는 Zstandard 딕셔너리의 최대 크기(바이트 단위)입니다. 최대 딕셔너리 크기에 대한 제안은 [`train_dict()`](#compression.zstd.train_dict "compression.zstd.train_dict")를 참조하세요.

  *level* 인자(정수)는 이 딕셔너리를 사용하는 압축기에 전달될 것으로 예상되는 압축 수준입니다. 딕셔너리 정보는 압축 수준마다 다르므로, 적절한 압축 수준에 맞게 조정하면 압축이 더 효율적일 수 있습니다.

**class compression.zstd.ZstdDict(*dict_content*, */*, *, *is_raw=False*)**
  Zstandard 딕셔너리를 감싸는 래퍼. 딕셔너리는 많은 작은 데이터 청크의 압축을 개선하는 데 사용할 수 있습니다. 샘플 데이터로 새 딕셔너리를 훈련해야 하면 [`train_dict()`](#compression.zstd.train_dict "compression.zstd.train_dict")를 사용하세요.

  *dict_content* 인자([바이트열류 객체](../glossary.md#term-bytes-like-object))는 이미 훈련된 딕셔너리 정보입니다.

  불리언인 *is_raw* 인자는 *dict_content*의 의미를 제어하는 고급 매개변수입니다. `True`는 *dict_content*가 형식 제한이 전혀 없는 “원시 내용” 딕셔너리임을 뜻합니다. `False`는 *dict_content*가 Zstandard 함수, 예를 들어 [`train_dict()`](#compression.zstd.train_dict "compression.zstd.train_dict")나 외부 **zstd** CLI로 만들어진 일반 Zstandard 딕셔너리임을 뜻합니다.

  `ZstdDict`를 함수에 전달할 때, `as_digested_dict`와 `as_undigested_dict` 어트리뷰트를 `zstd_dict` 인자로 전달하여 딕셔너리가 로드되는 방식을 제어할 수 있습니다. 예를 들면 `compress(data, zstd_dict=zd.as_digested_dict)`와 같습니다. 딕셔너리 다이제스트는 Zstandard 딕셔너리를 로드할 때 발생하는 비용이 큰 연산입니다. 압축이나 압축 해제를 여러 번 호출할 때, 다이제스트된 딕셔너리를 전달하면 딕셔너리를 로드하는 오버헤드가 줄어듭니다.

  > 압축에서의 차이
  >
  >
  >
  >
  >
  > |  | 다이제스트된 딕셔너리 | 다이제스트되지 않은 딕셔너리 |
  > | --- | --- | --- |
  > | 딕셔너리의 매개변수로 재정의될 수 있는 압축기의 고급 매개변수 | `window_log`, `hash_log`, `chain_log`, `search_log`, `min_match`, `target_length`, `strategy`, `enable_long_distance_matching`, `ldm_hash_log`, `ldm_min_match`, `ldm_bucket_size_log`, `ldm_hash_rate_log`와 일부 비공개 매개변수. | None |
  > | `ZstdDict`가 내부적으로 딕셔너리를 캐시함 | 예. 같은 압축 수준으로 다이제스트된 딕셔너리를 다시 로드할 때 더 빠릅니다. | 아니요. 다이제스트되지 않은 딕셔너리를 여러 번 로드하려면, 압축기 객체를 재사용하는 것을 고려하세요. |

  어트리뷰트 없이 `ZstdDict`를 전달하면, 압축할 때는 기본적으로 다이제스트되지 않은 딕셔너리가 전달되고, 압축을 풀 때는 필요하면 다이제스트된 딕셔너리가 생성되어 기본적으로 전달됩니다.

  > **dict_content**
  >   Zstandard 딕셔너리의 내용으로, `bytes` 객체입니다. `__init__` 메서드의 *dict_content* 인자와 같습니다. `zstd` CLI 프로그램과 같은 다른 프로그램에서 사용할 수 있습니다.
  >
  > **dict_id**
  >   Zstandard 딕셔너리의 식별자로, 음수가 아닌 int 값입니다.
  >
  >   0이 아니면 Zstandard 함수가 만들고 Zstandard 형식을 따르는 일반 딕셔너리임을 뜻합니다.
  >
  >   `0`은 형식 제한이 전혀 없으며 고급 사용자가 사용하는 “원시 내용” 딕셔너리를 뜻합니다.
  >
  >   참고
  >
  >   `ZstdDict.dict_id`의 `0`의 의미는 [`get_frame_info()`](#compression.zstd.get_frame_info "compression.zstd.get_frame_info") 함수의 `dictionary_id` 어트리뷰트와 다릅니다.
  >
  > **as_digested_dict**
  >   다이제스트된 딕셔너리로 로드합니다.
  >
  > **as_undigested_dict**
  >   다이제스트되지 않은 딕셔너리로 로드합니다.

## 고급 매개변수 제어

**class compression.zstd.CompressionParameter**
  데이터를 압축할 때 사용할 수 있는 고급 압축 매개변수 키가 담긴 [`IntEnum`](enum.md#enum.IntEnum "enum.IntEnum").

  [`bounds()`](#compression.zstd.CompressionParameter.bounds "compression.zstd.CompressionParameter.bounds") 메서드는 모든 어트리뷰트에 사용하여 그 매개변수에 유효한 값을 얻을 수 있습니다.

  매개변수는 선택적입니다. 생략된 매개변수의 값은 자동으로 선택됩니다.

  [`compression_level`](#compression.zstd.CompressionParameter.compression_level "compression.zstd.CompressionParameter.compression_level")의 하한과 상한을 얻는 예:

  ```python
  lower, upper = CompressionParameter.compression_level.bounds()
  ```

  [`window_log`](#compression.zstd.CompressionParameter.window_log "compression.zstd.CompressionParameter.window_log")를 최대 크기로 설정하는 예:

  ```python
  _lower, upper = CompressionParameter.window_log.bounds()
  options = {CompressionParameter.window_log: upper}
  compress(b'venezuelan beaver cheese', options=options)
  ```

  **bounds()**
    압축 매개변수의 int 경계 튜플 `(lower, upper)`를 반환합니다. 이 메서드는 경계를 얻으려는 어트리뷰트에서 호출해야 합니다. 예를 들어, [`compression_level`](#compression.zstd.CompressionParameter.compression_level "compression.zstd.CompressionParameter.compression_level")에 유효한 값을 얻으려면, `CompressionParameter.compression_level.bounds()`의 결과를 확인하면 됩니다.

    하한과 상한 모두 경곗값을 포함합니다.

  **compression_level**
    데이터 압축의 속도와 비율에 영향을 주는 다른 압축 매개변수를 설정하는 고수준 수단.

    일반 압축 수준은 `0`보다 큽니다. `20`보다 큰 값은 “울트라” 압축으로 간주하며 다른 수준보다 더 많은 메모리가 필요합니다. 음수 값은 압축률이 나빠지는 대신 압축을 더 빠르게 하는 데 사용할 수 있습니다.

    수준을 0으로 설정하면 [`COMPRESSION_LEVEL_DEFAULT`](#compression.zstd.COMPRESSION_LEVEL_DEFAULT "compression.zstd.COMPRESSION_LEVEL_DEFAULT")를 사용합니다.

  **window_log**
    압축기가 데이터를 압축할 때 사용할 수 있는 최대 허용 역참조 거리로, 2의 거듭제곱 `1 << window_log` 바이트로 표현됩니다. 이 매개변수는 압축의 메모리 사용량에 큰 영향을 줍니다. 값이 클수록 더 많은 메모리가 필요하지만 압축 결과가 더 좋습니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **hash_log**
    초기 탐색 테이블의 크기로, 2의 거듭제곱입니다. 결과적인 메모리 사용량은 `1 << (hash_log+2)` 바이트입니다. 테이블이 클수록 [`dfast`](#compression.zstd.Strategy.dfast "compression.zstd.Strategy.dfast") 이하인 전략의 압축률이 개선되고, `dfast`보다 큰 전략의 압축 속도가 개선됩니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **chain_log**
    다중 탐색 테이블의 크기로, 2의 거듭제곱입니다. 결과적인 메모리 사용량은 `1 << (chain_log+2)` 바이트입니다. 테이블이 클수록 압축이 더 좋아지고 느려집니다. 이 매개변수는 [`fast`](#compression.zstd.Strategy.fast "compression.zstd.Strategy.fast") 전략에는 효과가 없습니다. [`dfast`](#compression.zstd.Strategy.dfast "compression.zstd.Strategy.dfast") 전략을 사용할 때는 여전히 유용하며, 이 경우 보조 탐색 테이블을 정의합니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **search_log**
    검색 시도 횟수로, 2의 거듭제곱입니다. 시도가 많을수록 압축이 더 좋아지고 느려집니다. 이 매개변수는 [`fast`](#compression.zstd.Strategy.fast "compression.zstd.Strategy.fast")와 [`dfast`](#compression.zstd.Strategy.dfast "compression.zstd.Strategy.dfast") 전략에는 쓸모가 없습니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **min_match**
    검색되는 일치의 최소 크기. 값이 클수록 압축과 압축 해제 속도가 빨라지지만 압축률은 낮아집니다. Zstandard는 여전히 더 작은 크기의 일치를 찾을 수 있으며, 단지 이 크기 이상을 찾도록 검색 알고리즘을 조정할 뿐임에 유의하세요. [`btopt`](#compression.zstd.Strategy.btopt "compression.zstd.Strategy.btopt")보다 작은 모든 전략에서 유효 최솟값은 `4`이고, [`fast`](#compression.zstd.Strategy.fast "compression.zstd.Strategy.fast")보다 큰 모든 전략에서 유효 최댓값은 `6`입니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **target_length**
    이 필드의 영향은 선택한 [`Strategy`](#compression.zstd.Strategy "compression.zstd.Strategy")에 따라 다릅니다.

    전략 [`btopt`](#compression.zstd.Strategy.btopt "compression.zstd.Strategy.btopt"), [`btultra`](#compression.zstd.Strategy.btultra "compression.zstd.Strategy.btultra"), [`btultra2`](#compression.zstd.Strategy.btultra2 "compression.zstd.Strategy.btultra2")의 경우, 이 값은 검색을 멈추기에 “충분히 좋은” 것으로 간주하는 일치의 길이입니다. 값이 클수록 압축률이 좋아지지만 압축이 느려집니다.

    전략 [`fast`](#compression.zstd.Strategy.fast "compression.zstd.Strategy.fast")의 경우, 일치 샘플링 사이의 거리입니다. 값이 클수록 압축이 빨라지지만 압축률이 나빠집니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **strategy**
    선택한 전략의 값이 높을수록 zstd가 사용하는 압축 기법이 더 복잡해져서, 압축률은 높아지지만 압축은 느려집니다.

    더 보기

    [`Strategy`](#compression.zstd.Strategy "compression.zstd.Strategy")

  **enable_long_distance_matching**
    장거리 일치는 더 먼 거리에서 큰 일치를 찾아 큰 입력의 압축을 개선하는 데 사용할 수 있습니다. 메모리 사용량과 윈도우 크기가 늘어납니다.

    `True`나 `1`은 장거리 일치를 활성화하고 `False`나 `0`은 비활성화합니다.

    이 매개변수를 활성화하면, 명시적으로 다른 값으로 설정한 경우를 제외하고 기본 [`window_log`](#compression.zstd.CompressionParameter.window_log "compression.zstd.CompressionParameter.window_log")가 128 MiB로 늘어납니다. 이 설정은 `window_log`가 128 MiB 이상이고 압축 전략이 [`btopt`](#compression.zstd.Strategy.btopt "compression.zstd.Strategy.btopt") 이상(압축 수준 16 이상)이면 기본적으로 활성화됩니다.

  **ldm_hash_log**
    장거리 일치를 위한 테이블의 크기로, 2의 거듭제곱입니다. 값이 클수록 메모리 사용량과 압축률이 높아지지만 압축 속도는 낮아집니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **ldm_min_match**
    장거리 일치기의 최소 일치 크기. 값이 크거나 너무 작으면 종종 압축률이 낮아질 수 있습니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **ldm_bucket_size_log**
    충돌 해결을 위한 장거리 일치기 해시 테이블의 각 버킷의 로그 크기. 값이 클수록 충돌 해결이 개선되지만 압축 속도는 낮아집니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **ldm_hash_rate_log**
    장거리 일치기 해시 테이블에 항목을 삽입/조회하는 빈도. 값이 클수록 압축 속도가 개선됩니다. 기본값에서 크게 벗어나면 압축률이 낮아질 가능성이 큽니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **content_size_flag**
    압축하기 전에 압축할 데이터의 크기를 알고 있으면 이를 Zstandard 프레임 헤더에 씁니다.

    이 플래그는 다음 시나리오에서만 효과가 있습니다:

    - 일회성 압축을 위해 [`compress()`](#compression.zstd.compress "compression.zstd.compress")를 호출하는 경우
    - [`ZstdCompressor.FLUSH_FRAME`](#compression.zstd.ZstdCompressor.FLUSH_FRAME "compression.zstd.ZstdCompressor.FLUSH_FRAME") 모드를 사용하여, 프레임에서 압축할 모든 데이터를 한 번의 [`ZstdCompressor.compress()`](#compression.zstd.ZstdCompressor.compress "compression.zstd.ZstdCompressor.compress") 호출로 제공하는 경우.
    - 현재 프레임에 대해 [`ZstdCompressor.compress()`](#compression.zstd.ZstdCompressor.compress "compression.zstd.ZstdCompressor.compress")를 호출하기 전에, 압축기에 제공될 정확한 데이터의 양으로 [`ZstdCompressor.set_pledged_input_size()`](#compression.zstd.ZstdCompressor.set_pledged_input_size "compression.zstd.ZstdCompressor.set_pledged_input_size")를 호출하는 경우. `ZstdCompressor.set_pledged_input_size()`는 새 프레임마다 호출해야 합니다.

    다른 모든 압축 호출은 프레임 헤더에 크기 정보를 쓰지 않을 수 있습니다.

    `True`나 `1`은 내용 크기 플래그를 활성화하고 `False`나 `0`은 비활성화합니다.

  **checksum_flag**
    압축되지 않은 내용의 XXHash64를 사용한 4바이트 체크섬이 각 프레임의 끝에 기록됩니다. Zstandard의 압축 해제 코드는 체크섬을 검증합니다. 불일치가 있으면 [`ZstdError`](#compression.zstd.ZstdError "compression.zstd.ZstdError") 예외가 발생합니다.

    `True`나 `1`은 체크섬 생성을 활성화하고 `False`나 `0`은 비활성화합니다.

  **dict_id_flag**
    [`ZstdDict`](#compression.zstd.ZstdDict "compression.zstd.ZstdDict")로 압축할 때, 딕셔너리의 ID가 프레임 헤더에 기록됩니다.

    `True`나 `1`은 딕셔너리 ID 저장을 활성화하고 `False`나 `0`은 비활성화합니다.

  **nb_workers**
    병렬로 압축하기 위해 생성할 스레드 수를 선택합니다. `nb_workers`가 0보다 크면 다중 스레드 압축이 활성화되며, 값 `1`은 “스레드가 하나인 다중 스레드 모드”를 뜻합니다. 작업자가 많을수록 속도가 개선되지만, 메모리 사용량도 늘어나고 압축률이 약간 낮아집니다.

    값이 0이면 다중 스레딩이 비활성화됩니다.

  **job_size**
    바이트 단위의 압축 작업 크기. 이 값은 [`nb_workers`](#compression.zstd.CompressionParameter.nb_workers "compression.zstd.CompressionParameter.nb_workers")가 1 이상일 때만 적용됩니다. 각 압축 작업은 병렬로 완료되므로, 이 값은 활성 스레드의 수에 간접적으로 영향을 줄 수 있습니다.

    값이 0이면 값이 자동으로 선택됩니다.

  **overlap_log**
    압축 중에 되돌아보기 윈도우에서 사용하도록 새 작업을 위해 이전 작업(스레드)에서 얼마나 많은 데이터를 다시 로드할지 설정합니다. 이 값은 [`nb_workers`](#compression.zstd.CompressionParameter.nb_workers "compression.zstd.CompressionParameter.nb_workers")가 1 이상일 때만 사용됩니다. 허용되는 값의 범위는 0부터 9까지입니다.

    > - 0은 겹침 양을 동적으로 설정함을 뜻합니다
    > - 1은 겹침이 없음을 뜻합니다
    > - 9는 이전 작업의 전체 윈도우 크기를 사용함을 뜻합니다

    값이 1 증가하거나 감소할 때마다 겹침 크기가 두 배나 절반이 됩니다. “8”은 `window_size/2`의 겹침을, “7”은 `window_size/4`의 겹침을 뜻하는 식입니다.

**class compression.zstd.DecompressionParameter**
  데이터의 압축을 풀 때 사용할 수 있는 고급 압축 해제 매개변수 키가 담긴 [`IntEnum`](enum.md#enum.IntEnum "enum.IntEnum"). 매개변수는 선택적입니다. 생략된 매개변수의 값은 자동으로 선택됩니다.

  [`bounds()`](#compression.zstd.DecompressionParameter.bounds "compression.zstd.DecompressionParameter.bounds") 메서드는 모든 어트리뷰트에 사용하여 그 매개변수에 유효한 값을 얻을 수 있습니다.

  [`window_log_max`](#compression.zstd.DecompressionParameter.window_log_max "compression.zstd.DecompressionParameter.window_log_max")를 최대 크기로 설정하는 예:

  ```python
  data = compress(b'Some very long buffer of bytes...')

  _lower, upper = DecompressionParameter.window_log_max.bounds()

  options = {DecompressionParameter.window_log_max: upper}
  decompress(data, options=options)
  ```

  **bounds()**
    압축 해제 매개변수의 int 경계 튜플 `(lower, upper)`를 반환합니다. 이 메서드는 경계를 얻으려는 어트리뷰트에서 호출해야 합니다.

    하한과 상한 모두 경곗값을 포함합니다.

  **window_log_max**
    압축 해제 중에 사용되는 윈도우의 최대 크기의 밑이 2인 로그. 데이터의 압축을 풀 때 사용되는 메모리의 양을 제한하는 데 유용할 수 있습니다. 최대 윈도우 크기가 클수록 압축 해제가 빨라집니다.

    값이 0이면 값이 자동으로 선택됩니다.

**class compression.zstd.Strategy**
  압축 전략이 담긴 [`IntEnum`](enum.md#enum.IntEnum "enum.IntEnum"). 번호가 높은 전략일수록 더 복잡하고 느린 압축에 해당합니다.

  참고

  `Strategy` 어트리뷰트의 값은 zstd 버전 간에 반드시 안정적이지는 않습니다. 어트리뷰트의 순서에만 의존할 수 있습니다. 어트리뷰트는 아래에 순서대로 나열되어 있습니다.

  다음 전략을 사용할 수 있습니다:

  **fast**

  **dfast**

  **greedy**

  **lazy**

  **lazy2**

  **btlazy2**

  **btopt**

  **btultra**

  **btultra2**

## 잡동사니

**compression.zstd.get_frame_info(*frame_buffer*)**
  Zstandard 프레임에 대한 메타데이터가 담긴 [`FrameInfo`](#compression.zstd.FrameInfo "compression.zstd.FrameInfo") 객체를 가져옵니다. 프레임에는 담고 있는 압축된 데이터와 관련된 메타데이터가 포함됩니다.

**class compression.zstd.FrameInfo**
  Zstandard 프레임과 관련된 메타데이터.

  **decompressed_size**
    프레임의 압축 해제된 내용의 크기.

  **dictionary_id**
    프레임의 압축을 푸는 데 필요한 Zstandard 딕셔너리 ID를 나타내는 정수. `0`은 딕셔너리 ID가 프레임 헤더에 기록되지 않았음을 뜻합니다. 이는 Zstandard 딕셔너리가 필요하지 않거나, 필요한 딕셔너리의 ID가 기록되지 않았음을 뜻할 수 있습니다.

**compression.zstd.COMPRESSION_LEVEL_DEFAULT**
  Zstandard의 기본 압축 수준: `3`.

**compression.zstd.zstd_version_info**
  정수 튜플 (주, 부, 릴리스) 형태의 실행 시간 zstd 라이브러리 버전 번호.

## 예

압축된 파일 읽어 들이기:

```python
from compression import zstd

with zstd.open("file.zst") as f:
    file_content = f.read()
```

압축된 파일 만들기:

```python
from compression import zstd

data = b"Insert Data Here"
with zstd.open("file.zst", "w") as f:
    f.write(data)
```

메모리에서 데이터 압축하기:

```python
from compression import zstd

data_in = b"Insert Data Here"
data_out = zstd.compress(data_in)
```

증분 압축:

```python
from compression import zstd

comp = zstd.ZstdCompressor()
out1 = comp.compress(b"Some data\n")
out2 = comp.compress(b"Another piece of data\n")
out3 = comp.compress(b"Even more data\n")
out4 = comp.flush()
# Concatenate all the partial results:
result = b"".join([out1, out2, out3, out4])
```

이미 열려 있는 파일에 압축된 데이터 쓰기:

```python
from compression import zstd

with open("myfile", "wb") as f:
    f.write(b"This data will not be compressed\n")
    with zstd.open(f, "w") as zstf:
        zstf.write(b"This *will* be compressed\n")
    f.write(b"Not compressed\n")
```

압축 매개변수를 사용하여 압축된 파일 만들기:

```python
from compression import zstd

options = {
   zstd.CompressionParameter.checksum_flag: 1
}
with zstd.open("file.zst", "w", options=options) as f:
    f.write(b"Mind if I squeeze in?")
```
