<!-- 원문: https://docs.python.org/3.15/library/urllib.parse.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `urllib.parse` — URL을 구성 요소로 구문 분석

**소스 코드:** [Lib/urllib/parse.py](https://github.com/python/cpython/tree/3.15/Lib/urllib/parse.py)

---

이 모듈은 URL(Uniform Resource Locator) 문자열을 구성 요소(주소 지정 체계, 네트워크 위치, 경로 등)로 분리하고, 구성 요소를 다시 URL 문자열로 결합하고, “상대 URL”을 주어진 “기본 URL”에 따라 절대 URL로 변환하는 표준 인터페이스를 정의합니다.

이 모듈은 상대 URL(Relative Uniform Resource Locators)의 인터넷 RFC와 일치하도록 설계되었습니다. 다음과 같은 URL 스킴을 지원합니다: `file`, `ftp`, `gopher`, `hdl`, `http`, `https`, `imap`, `itms-services`, `mailto`, `mms`, `news`, `nntp`, `prospero`, `rsync`, `rtsp`, `rtsps`, `rtspu`, `sftp`, `shttp`, `sip`, `sips`, `snews`, `svn`, `svn+ssh`, `telnet`, `wais`, `ws`, `wss`.

`itms-services` URL 스킴이 포함되면 앱이 macOS와 iOS App Store를 위한 Apple의 App Store 심사 절차를 통과하지 못할 수 있습니다. iOS에서는 `itms-services` 스킴에 대한 처리가 항상 제거됩니다. macOS에서는 CPython이 [`--with-app-store-compliance`](../using/configure.md#cmdoption-with-app-store-compliance) 옵션으로 빌드되었으면 제거될 *수 있습니다*.

`urllib.parse` 모듈은 크게 URL 구문 분석과 URL 인용이라는 두 가지 범주에 속하는 함수를 정의합니다. 이들은 다음 절에서 자세히 다룹니다.

이 모듈의 함수는 [**RFC 1808**](https://datatracker.ietf.org/doc/html/rfc1808.html)에서 도입된 폐지된 용어 `netloc`(또는 `net_loc`)을 사용합니다. 그러나 이 용어는 그 대체어로 `authority`라는 용어를 도입한 [**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html)에 의해 구식이 되었습니다. `netloc`은 하위 호환성을 위해 계속 사용됩니다.

## URL 구문 분석

URL 구문 분석 함수는 URL 문자열을 구성 요소로 분할하거나 URL 구성 요소를 URL 문자열로 결합하는 데 중점을 둡니다.

**urllib.parse.urlsplit(*urlstring*, *scheme=None*, *allow_fragments=True*, *, *missing_as_none=False*)**
  URL을 다섯 개의 구성 요소로 구문 분석하여, 5개 항목의 [네임드 튜플](../glossary.md#term-named-tuple) [`SplitResult`](#urllib.parse.SplitResult "urllib.parse.SplitResult")나 [`SplitResultBytes`](#urllib.parse.SplitResultBytes "urllib.parse.SplitResultBytes")를 반환합니다. 이는 URL의 일반적인 구조 `scheme://netloc/path?query#fragment`에 해당합니다. 각 튜플 항목은 비어 있을 수도 있는 문자열이거나, *missing_as_none*이 참이면 `None`일 수도 있습니다. 정의되지 않은 구성 요소는 빈 문자열(기본값)로 표현되거나, *missing_as_none*이 참이면 `None`으로 표현됩니다. 위에 표시된 구분자는 결과의 일부가 아니지만, *path* 구성 요소의 선행 슬래시는 예외로, 있으면 유지됩니다.

  또한, netloc 속성은 반환된 객체에 추가되는 다음과 같은 추가 어트리뷰트로 세분됩니다: username, password, hostname, port.

  퍼센트 인코딩된 시퀀스는 디코딩되지 않습니다.

  예를 들면:

  ```pycon
  >>> from urllib.parse import urlsplit
  >>> urlsplit("scheme://netloc/path?query#fragment")
  SplitResult(scheme='scheme', netloc='netloc', path='/path',
              query='query', fragment='fragment')
  >>> o = urlsplit("http://docs.python.org:80/3/library/urllib.parse.html?"
  ...              "highlight=params#url-parsing")
  >>> o
  SplitResult(scheme='http', netloc='docs.python.org:80',
              path='/3/library/urllib.parse.html',
              query='highlight=params', fragment='url-parsing')
  >>> o.scheme
  'http'
  >>> o.netloc
  'docs.python.org:80'
  >>> o.hostname
  'docs.python.org'
  >>> o.port
  80
  >>> o._replace(fragment="").geturl()
  'http://docs.python.org:80/3/library/urllib.parse.html?highlight=params'
  >>> urlsplit("http://docs.python.org?")
  SplitResult(scheme='http', netloc='docs.python.org', path='',
              query='', fragment='')
  >>> urlsplit("http://docs.python.org?", missing_as_none=True)
  SplitResult(scheme='http', netloc='docs.python.org', path='',
              query='', fragment=None)
  ```

  [**RFC 1808**](https://datatracker.ietf.org/doc/html/rfc1808.html)의 문법 명세에 따라, `urlsplit()`은 ‘//’로 올바르게 시작하는 경우에만 netloc을 인식합니다. 그렇지 않으면 입력은 상대 URL이라고 가정되어 path 구성 요소로 시작합니다.

  ```pycon
  >>> from urllib.parse import urlsplit
  >>> urlsplit('//www.cwi.nl:80/%7Eguido/Python.html')
  SplitResult(scheme='', netloc='www.cwi.nl:80', path='/%7Eguido/Python.html',
              query='', fragment='')
  >>> urlsplit('www.cwi.nl/%7Eguido/Python.html')
  SplitResult(scheme='', netloc='', path='www.cwi.nl/%7Eguido/Python.html',
              query='', fragment='')
  >>> urlsplit('help/Python.html')
  SplitResult(scheme='', netloc='', path='help/Python.html',
              query='', fragment='')
  >>> urlsplit('help/Python.html', missing_as_none=True)
  SplitResult(scheme=None, netloc=None, path='help/Python.html',
              query=None, fragment=None)
  ```

  *scheme* 인자는 URL이 지정하지 않은 경우에만 사용되는 기본 주소 지정 스킴을 제공합니다. *urlstring*과 같은 형(텍스트나 바이트열)이거나 `None`이어야 하지만, `''`는 항상 허용되며 적절한 경우 자동으로 `b''`로 변환됩니다.

  *allow_fragments* 인자가 거짓이면, 프래그먼트 식별자는 인식되지 않습니다. 대신, path나 query 구성 요소의 일부로 구문 분석되고, 반환 값에서 `fragment`는 (*missing_as_none*의 값에 따라) `None`이나 빈 문자열로 설정됩니다.

  반환 값은 [네임드 튜플](../glossary.md#term-named-tuple)입니다. 즉, 다음과 같은 인덱스나 이름있는 어트리뷰트로 해당 항목에 액세스 할 수 있습니다:

  | 어트리뷰트 | 인덱스 | 값 | 존재하지 않을 때의 값 |
  | --- | --- | --- | --- |
  | `scheme` | 0 | URL 스킴 지정자 | *scheme* 매개변수 또는 빈 문자열 [[1]](#id5) |
  | `netloc` | 1 | 네트워크 위치 부분 | `None` 또는 빈 문자열 [[1]](#id5) |
  | `path` | 2 | 계층적 경로 | 빈 문자열 |
  | `query` | 3 | 쿼리 구성 요소 | `None` 또는 빈 문자열 [[1]](#id5) |
  | `fragment` | 4 | 프래그먼트 식별자 | `None` 또는 빈 문자열 [[1]](#id5) |
  | `username` |  | 사용자 이름 | `None` |
  | `password` |  | 비밀번호 | `None` |
  | `hostname` |  | 호스트 이름 (소문자) | `None` |
  | `port` |  | 존재하면, 정수로 표시되는 포트 번호 | `None` |

  [1]
  ([1](#id1),[2](#id2),[3](#id3),[4](#id4))

  *missing_as_none* 인자의 값에 따라 다릅니다.

  URL에 잘못된 포트가 지정된 경우 `port` 어트리뷰트를 읽으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 결과 객체에 대한 자세한 내용은 [구조화된 구문 분석 결과](#urlparse-result-object) 섹션을 참조하십시오.

  `netloc` 어트리뷰트에서 대괄호(square brackets)가 일치하지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  (IDNA 인코딩에서 사용되는) NFKC 정규화에서 `/`, `?`, `#`, `@` 또는 `:` 중 하나로 분해(decompose)되는 `netloc` 어트리뷰트의 문자는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다. 구문 분석하기 전에 URL이 분해(decompose)되면, 에러가 발생하지 않습니다.

  [**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html)을 갱신하는 일부 [WHATWG spec](https://url.spec.whatwg.org/#concept-basic-url-parser)에 따라, 선행 C0 제어 문자와 스페이스 문자가 URL에서 제거됩니다. `\n`, `\r`, 탭 `\t` 문자는 URL의 모든 위치에서 제거됩니다.

  모든 네임드 튜플의 경우와 마찬가지로, 이 서브 클래스에는 특히 유용한 몇 가지 추가 메서드와 어트리뷰트가 있습니다. 그러한 메서드 중 하나는 `_replace()`입니다. `_replace()` 메서드는 지정된 필드를 새로운 값으로 치환한 새 [`SplitResult`](#urllib.parse.SplitResult "urllib.parse.SplitResult") 객체를 반환합니다.

  ```pycon
  >>> from urllib.parse import urlsplit
  >>> u = urlsplit('//www.cwi.nl:80/%7Eguido/Python.html')
  >>> u
  SplitResult(scheme='', netloc='www.cwi.nl:80', path='/%7Eguido/Python.html',
              query='', fragment='')
  >>> u._replace(scheme='http')
  SplitResult(scheme='http', netloc='www.cwi.nl:80', path='/%7Eguido/Python.html',
              query='', fragment='')
  ```

  경고

  [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit")은 유효성 검사를 수행하지 않습니다. 자세한 내용은 [URL 구문 분석 보안](#url-parsing-security)을 참조하세요.

  버전 3.2에서 변경: IPv6 URL 구문 분석 기능이 추가되었습니다.

  버전 3.3에서 변경: [**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html)에 따라, 프래그먼트는 이제 모든 URL 스킴에 대해 구문 분석됩니다 (*allow_fragments*가 거짓이 아니라면). 이전에는, 프래그먼트를 지원하는 스킴의 수락 목록이 있었습니다.

  버전 3.6에서 변경: 범위를 벗어난 포트 번호는 이제 `None`을 반환하는 대신 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  버전 3.8에서 변경: NFKC 정규화에서 netloc 구문 분석에 영향을 주는 문자는 이제 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  버전 3.10에서 변경: ASCII 줄 바꿈과 탭 문자가 URL에서 제거됩니다.

  버전 3.12에서 변경: 선행 WHATWG C0 제어 문자와 스페이스 문자가 URL에서 제거됩니다.

  버전 3.15에서 변경: *missing_as_none* 매개변수가 추가되었습니다.

**urllib.parse.parse_qs(*qs*, *keep_blank_values=False*, *strict_parsing=False*, *encoding='utf-8'*, *errors='replace'*, *max_num_fields=None*, *separator='&'*)**
  문자열 인자(*application/x-www-form-urlencoded* 유형의 데이터)로 제공된 쿼리 문자열을 구문 분석합니다. 데이터는 딕셔너리로 반환됩니다. 딕셔너리 키는 고유한 쿼리 변수 이름이고 값은 각 이름의 값 리스트입니다.

  선택적 인자 *keep_blank_values*는 퍼센트 인코딩된 쿼리의 빈 값을 빈 문자열로 처리해야 하는지를 나타내는 플래그입니다. 참값은 빈 값을 빈 문자열로 유지해야 함을 나타냅니다. 기본 거짓 값은 빈 값이 무시되고 포함되지 않은 것처럼 처리됨을 나타냅니다.

  선택적 인자 *strict_parsing*은 구문 분석 에러 시 수행할 작업을 나타내는 플래그입니다. 거짓(기본값)이면, 에러가 조용히 무시됩니다. 참이면, 에러는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 예외를 발생시킵니다.

  선택적 *encoding*과 *errors* 매개 변수는 [`bytes.decode()`](../builtins/stdtypes.md#bytes.decode "bytes.decode") 메서드에서 받아들이는 것처럼 퍼센트 인코딩된 시퀀스를 유니코드 문자로 디코딩하는 방법을 지정합니다.

  선택적 인자 *max_num_fields*는 읽을 최대 필드 수입니다. 설정되면, *max_num_fields* 필드보다 많은 것을 읽을 때 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  선택적 인자 *separator*는 쿼리 인자를 구분하는 데 사용할 기호입니다. 기본값은 `&`입니다.

  이러한 딕셔너리를 쿼리 문자열로 변환하려면 [`urllib.parse.urlencode()`](#urllib.parse.urlencode "urllib.parse.urlencode") 함수를 (`doseq` 매개 변수를 `True`로 설정해서) 사용하십시오.

  버전 3.2에서 변경: *encoding*과 *errors* 매개 변수를 추가합니다.

  버전 3.8에서 변경: *max_num_fields* 매개 변수를 추가했습니다.

  버전 3.10에서 변경: 기본값이 `&` 인 *separator* 매개 변수를 추가했습니다. 파이썬 3.10 이전의 파이썬 버전에서는 쿼리 매개 변수 구분 기호로 `;`와 `&`를 모두 사용할 수 있었습니다. `&`를 기본 구분자 기호로 사용하여, 단일 구분자 키만 허용하도록 변경되었습니다.

  버전 3.14부터 폐지됨: 빈 문자열과 바이트열류 객체, `None`을 제외한 (`0`과 `[]` 같은) 거짓 값을 가진 객체를 받아들이는 것은 이제 폐지되었습니다.

**urllib.parse.parse_qsl(*qs*, *keep_blank_values=False*, *strict_parsing=False*, *encoding='utf-8'*, *errors='replace'*, *max_num_fields=None*, *separator='&'*)**
  문자열 인자(*application/x-www-form-urlencoded* 유형의 데이터)로 제공된 쿼리 문자열을 구문 분석합니다. 데이터는 이름, 값 쌍의 리스트로 반환됩니다.

  선택적 인자 *keep_blank_values*는 퍼센트 인코딩된 쿼리의 빈 값을 빈 문자열로 처리해야 하는지를 나타내는 플래그입니다. 참값은 빈 값을 빈 문자열로 유지해야 함을 나타냅니다. 기본 거짓 값은 빈 값이 무시되고 포함되지 않은 것처럼 처리됨을 나타냅니다.

  선택적 인자 *strict_parsing*은 구문 분석 에러 시 수행할 작업을 나타내는 플래그입니다. 거짓(기본값)이면, 에러가 조용히 무시됩니다. 참이면, 에러는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 예외를 발생시킵니다.

  선택적 *encoding*과 *errors* 매개 변수는 [`bytes.decode()`](../builtins/stdtypes.md#bytes.decode "bytes.decode") 메서드에서 받아들이는 것처럼 퍼센트 인코딩된 시퀀스를 유니코드 문자로 디코딩하는 방법을 지정합니다.

  선택적 인자 *max_num_fields*는 읽을 최대 필드 수입니다. 설정되면, *max_num_fields* 필드보다 많은 것을 읽을 때 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  선택적 인자 *separator*는 쿼리 인자를 구분하는 데 사용할 기호입니다. 기본값은 `&`입니다.

  이러한 쌍의 리스트를 쿼리 문자열로 변환하려면 [`urllib.parse.urlencode()`](#urllib.parse.urlencode "urllib.parse.urlencode") 함수를 사용하십시오.

  버전 3.2에서 변경: *encoding*과 *errors* 매개 변수를 추가합니다.

  버전 3.8에서 변경: *max_num_fields* 매개 변수를 추가했습니다.

  버전 3.10에서 변경: 기본값이 `&` 인 *separator* 매개 변수를 추가했습니다. 파이썬 3.10 이전의 파이썬 버전에서는 쿼리 매개 변수 구분 기호로 `;`와 `&`를 모두 사용할 수 있었습니다. `&`를 기본 구분자 기호로 사용하여, 단일 구분자 키만 허용하도록 변경되었습니다.

**urllib.parse.urlunsplit(*parts*)**

**urllib.parse.urlunsplit(*parts*, *, *keep_empty*)**
  [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit")이 반환하는 튜플로 URL을 구성합니다. *parts* 인자는 임의의 5개 항목 이터러블일 수 있습니다.

  구문 분석된 URL에 원래 불필요한 구분자(예를 들어, 빈 query가 있는 `?`. RFC는 이들이 동등하다고 말합니다)가 있었다면, 약간 다르지만 동등한 URL이 될 수 있습니다.

  *keep_empty*가 참이면, 빈 문자열이 결과에 유지되고(예를 들어, 빈 query에 대한 `?`), `None` 구성 요소만 생략됩니다. 이렇게 하면 `missing_as_none=True` 옵션으로 구문 분석된 URL을 다시 구성할 수 있습니다. 기본적으로, *parts*가 `missing_as_none=True`를 사용한 [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit") 호출의 결과이면 *keep_empty*는 참입니다.

  버전 3.15에서 변경: *keep_empty* 매개변수가 추가되었습니다.

**urllib.parse.urlparse(*urlstring*, *scheme=None*, *allow_fragments=True*, *, *missing_as_none=False*)**
  이것은 [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit")과 비슷하지만, *path* 구성 요소를 *path*와 *params*로 추가로 분할합니다. 이 함수는 6개 항목의 [네임드 튜플](../glossary.md#term-named-tuple) [`ParseResult`](#urllib.parse.ParseResult "urllib.parse.ParseResult")나 [`ParseResultBytes`](#urllib.parse.ParseResultBytes "urllib.parse.ParseResultBytes")를 반환합니다. 그 항목들은 *params*가 *path*와 *query* 사이의 인덱스 3에 삽입된다는 점을 제외하고는 `urlsplit()` 결과와 같습니다.

  이 함수는 *params*를 주요 URL 구성 요소로 나열한, 구식이 된 [**RFC 1738**](https://datatracker.ietf.org/doc/html/rfc1738.html)과 [**RFC 1808**](https://datatracker.ietf.org/doc/html/rfc1808.html)을 기반으로 합니다. 더 최근의 URL 문법은 URL의 *path* 부분의 각 세그먼트에 매개변수를 적용할 수 있게 합니다([**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html) 참조). 일반적으로 [`urlparse()`](#urllib.parse.urlparse "urllib.parse.urlparse") 대신 [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit")을 사용해야 합니다. path 세그먼트와 매개변수를 분리하려면 별도의 함수가 필요합니다.

**urllib.parse.urlunparse(*parts*)**

**urllib.parse.urlunparse(*parts*, *, *keep_empty*)**
  [`urlparse()`](#urllib.parse.urlparse "urllib.parse.urlparse")가 반환하는 튜플의 요소들을 결합하여 문자열로 된 완전한 URL을 만듭니다. *parts* 인자는 임의의 6개 항목 이터러블일 수 있습니다.

  구문 분석된 URL에 원래 불필요한 구분자(예를 들어, 빈 query가 있는 `?`. RFC는 이들이 동등하다고 말합니다)가 있었다면, 약간 다르지만 동등한 URL이 될 수 있습니다.

  *keep_empty*가 참이면, 빈 문자열이 결과에 유지되고(예를 들어, 빈 query에 대한 `?`), `None` 구성 요소만 생략됩니다. 이렇게 하면 `missing_as_none=True` 옵션으로 구문 분석된 URL을 다시 구성할 수 있습니다. 기본적으로, *parts*가 `missing_as_none=True`를 사용한 [`urlparse()`](#urllib.parse.urlparse "urllib.parse.urlparse") 호출의 결과이면 *keep_empty*는 참입니다.

  버전 3.15에서 변경: *keep_empty* 매개변수가 추가되었습니다.

**urllib.parse.urljoin(*base*, *url*, *allow_fragments=True*)**
  “기본 URL”(*base*)을 다른 URL(*url*)과 결합하여 전체 (“절대”) URL을 구성합니다. 비형식적으로, 이것은 기본 URL의 구성 요소, 특히 주소 지정 체계, 네트워크 위치 및 경로(의 일부)를 사용하여 상대 URL에 누락된 구성 요소를 제공합니다. 예를 들면:

  ```python
  >>> from urllib.parse import urljoin
  >>> urljoin('http://www.cwi.nl/%7Eguido/Python.html', 'FAQ.html')
  'http://www.cwi.nl/%7Eguido/FAQ.html'
  ```

  *allow_fragments* 인자는 [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit")에서와 같은 의미와 기본값을 갖습니다.

  참고

  *url*이 절대 URL이면 (즉, `//`나 `scheme://`로 시작하면), *url*의 호스트명 및/또는 스킴이 결과에 나타납니다. 예를 들면:

  ```pycon
  >>> urljoin('http://www.cwi.nl/%7Eguido/Python.html',
  ...         '//www.python.org/%7Eguido')
  'http://www.python.org/%7Eguido'
  ```

  이런 동작을 원하지 않으면, *url*을 [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit")과 [`urlunsplit()`](#urllib.parse.urlunsplit "urllib.parse.urlunsplit")으로 사전 처리하여 가능한 *scheme*과 *netloc* 부분을 제거하십시오.

  경고

  `url` 매개변수로 절대 URL이 전달될 수 있으므로, 공격자가 제어하는 `url`과 함께 `urljoin`을 사용하는 것은 일반적으로 **안전하지 않습니다**. 예를 들어, `urljoin("https://website.com/users/", username)`에서, `username`이 절대 URL을 포함할 수 있으면, `urljoin`의 결과는 그 절대 URL이 됩니다.

  버전 3.5에서 변경: [**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html)에 정의된 의미론과 일치하도록 동작이 갱신되었습니다.

**urllib.parse.urldefrag(*url*, *, *missing_as_none=False*)**
  *url*이 프래그먼트 식별자를 포함하면, 프래그먼트 식별자가 없는 수정된 버전의 *url*과, 별도의 문자열로 된 프래그먼트 식별자를 반환합니다. *url*에 프래그먼트 식별자가 없으면, 수정되지 않은 *url*과, 빈 문자열(기본값) 또는 *missing_as_none*이 참이면 `None`을 반환합니다.

  반환 값은 [네임드 튜플](../glossary.md#term-named-tuple)입니다, 항목은 인덱스나 이름 붙은 어트리뷰트로 액세스 할 수 있습니다:

  | 어트리뷰트 | 인덱스 | 값 | 존재하지 않을 때의 값 |
  | --- | --- | --- | --- |
  | `url` | 0 | 프래그먼트 없는 URL | 빈 문자열 |
  | `fragment` | 1 | 프래그먼트 식별자 | `None` 또는 빈 문자열 [[3]](#id7) |

  [[3](#id6)]

  *missing_as_none* 인자의 값에 따라 다릅니다.

  결과 객체에 대한 자세한 정보는 섹션 [구조화된 구문 분석 결과](#urlparse-result-object)를 참조하십시오.

  버전 3.2에서 변경: 결과는 단순한 2-튜플이 아닌 구조화된 객체입니다.

  버전 3.15에서 변경: *missing_as_none* 매개변수가 추가되었습니다.

**urllib.parse.unwrap(*url*)**
  래핑 된 URL(즉, `<URL:scheme://host/path>`, `<scheme://host/path>`, `URL:scheme://host/path` 또는 `scheme://host/path` 형식의 문자열)에서 URL을 추출합니다. *url*이 래핑 된 URL이 아니면, 변경 없이 반환됩니다.

## URL 구문 분석 보안

[`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit")과 [`urlparse()`](#urllib.parse.urlparse "urllib.parse.urlparse") API는 입력의 **유효성 검사**를 수행하지 않습니다. 다른 응용 프로그램이 유효하지 않다고 간주하는 입력에 대해 에러를 발생시키지 않을 수 있습니다. 또한 다른 곳에서는 URL로 간주하지 않을 수 있는 일부 입력에 대해 성공할 수도 있습니다. 이들의 목적은 순수성이 아니라 실용적인 기능입니다.

비정상적인 입력에 대해 예외를 발생시키는 대신, (*missing_as_none* 인자의 값에 따라) 일부 구성 요소를 빈 문자열이나 `None`으로 반환할 수 있습니다. 또는 구성 요소에 있어야 할 것보다 더 많은 것이 들어 있을 수 있습니다.

이러한 API의 사용자는, 값이 보안에 영향을 주는 곳에서 사용될 수 있다면 방어적으로 코딩할 것을 권장합니다. 반환된 구성 요소를 신뢰하기 전에 코드에서 검증을 수행하세요. 그 `scheme`이 말이 되나요? 합리적인 `path`인가요? 그 `hostname`에 이상한 점이 있나요? 등등.

무엇이 URL을 구성하는지는 보편적으로 잘 정의되어 있지 않습니다. 응용 프로그램마다 요구 사항과 원하는 제약 조건이 다릅니다. 예를 들어 현행 [WHATWG spec](https://url.spec.whatwg.org/#concept-basic-url-parser)은 웹 브라우저 같은 사용자 대면 웹 클라이언트에 필요한 것을 설명합니다. 반면 [**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html)은 더 일반적입니다. 이 함수들은 양쪽의 일부 측면을 통합하지만, 어느 쪽도 준수한다고 주장할 수 없습니다. 특정 동작에 대한 기대를 가진 API와 기존 사용자 코드는 두 표준보다 먼저 존재했기 때문에, 우리는 API 동작 변경에 매우 신중합니다.

## ASCII로 인코딩된 바이트열 구문 분석

URL 구문 분석 함수는 원래 문자열에서만 작동하도록 설계되었습니다. 실제로는, 적절히 인용되고 인코딩된 URL을 ASCII 바이트 시퀀스로 조작할 수 있으면 유용합니다. 따라서, 이 모듈의 URL 구문 분석 함수는 모두 [`str`](../builtins/stdtypes.md#str "str") 객체 외에 [`bytes`](../builtins/stdtypes.md#bytes "bytes")와 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 객체에서 작동합니다.

[`str`](../builtins/stdtypes.md#str "str") 데이터가 전달되면, 결과에는 `str` 데이터만 포함됩니다. [`bytes`](../builtins/stdtypes.md#bytes "bytes")나 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 데이터가 전달되면, 결과에는 `bytes` 데이터만 포함됩니다.

단일 함수 호출에서 [`str`](../builtins/stdtypes.md#str "str") 데이터를 [`bytes`](../builtins/stdtypes.md#bytes "bytes")나 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray")와 혼합하려고 시도하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생하는 반면, 비 ASCII 바이트 값을 전달하면 [`UnicodeDecodeError`](../builtins/exceptions.md#UnicodeDecodeError "UnicodeDecodeError")가 트리거 됩니다.

[`str`](../builtins/stdtypes.md#str "str")과 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 간에 결과 객체를 쉽게 변환 할 수 있도록, URL 구문 분석 함수의 모든 반환 값은 `encode()` 메서드(결과에 `str` 데이터가 포함될 때)나 `decode()` 메서드(결과에 `bytes` 데이터가 포함될 때)를 제공합니다. 이러한 메서드의 서명은 해당 `str`와 `bytes` 메서드의 서명과 일치합니다 (기본 인코딩이 `'utf-8'`가 아니라 `'ascii'`라는 점은 예외입니다). 각각은 `bytes` 데이터(`encode()` 메서드의 경우)나 `str` 데이터(`decode()` 메서드의 경우)를 포함하는 해당 형의 값을 생성합니다.

ASCII가 아닌 데이터를 포함할 수 있는 잘못 인용된 URL에서 작동할 가능성이 있는 응용 프로그램은 URL 구문 분석 메서드를 호출하기 전에 바이트열에서 문자로 자체 디코딩을 수행할 필요가 있습니다.

이 섹션에서 설명하는 동작은 URL 구문 분석 함수에만 적용됩니다. URL 인용 함수는 개별 URL 인용 함수의 설명서에 기술된 대로 바이트 시퀀스를 생성하거나 소비할 때 자체 규칙을 사용합니다.

버전 3.2에서 변경: URL 구문 분석 함수는 이제 ASCII 인코딩된 바이트 시퀀스를 받아들입니다.

## 구조화된 구문 분석 결과

[`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit"), [`urlparse()`](#urllib.parse.urlparse "urllib.parse.urlparse"), [`urldefrag()`](#urllib.parse.urldefrag "urllib.parse.urldefrag") 함수의 결과 객체는 [`tuple`](../builtins/stdtypes.md#tuple "tuple") 형의 서브 클래스입니다. 이 서브 클래스들은 해당 함수의 설명서에 나열된 어트리뷰트, 이전 절에서 설명한 인코딩과 디코딩 지원 및 추가 메서드를 추가합니다:

**urllib.parse.SplitResult.geturl()**
  원래 URL을 다시 결합한 버전을 문자열로 반환합니다. 스킴이 소문자로 정규화될 수 있고 빈 구성 요소가 삭제될 수 있으므로 원래 URL과 다를 수 있습니다. 구체적으로, URL이 `missing_as_none=True`로 구문 분석되지 않았다면, 빈 매개변수, query 및 프래그먼트 식별자가 제거됩니다.

  [`urldefrag()`](#urllib.parse.urldefrag "urllib.parse.urldefrag") 결과의 경우, 빈 프래그먼트 식별자만 제거됩니다. [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit")과 [`urlparse()`](#urllib.parse.urlparse "urllib.parse.urlparse") 결과의 경우, 이 메서드가 반환한 URL에 대해 언급된 모든 변경 사항이 적용됩니다.

  이 메서드의 결과는 원래 구문 분석 함수를 통해 다시 전달될 때 변경되지 않은 상태로 유지됩니다:

  ```python
  >>> from urllib.parse import urlsplit
  >>> url = 'HTTP://www.Python.org/doc/#'
  >>> r1 = urlsplit(url)
  >>> r1.geturl()
  'http://www.Python.org/doc/'
  >>> r2 = urlsplit(r1.geturl())
  >>> r2.geturl()
  'http://www.Python.org/doc/'
  >>> r3 = urlsplit(url, missing_as_none=True)
  >>> r3.geturl()
  'http://www.Python.org/doc/#'
  ```

다음 클래스는 [`str`](../builtins/stdtypes.md#str "str") 객체에서 작동할 때 구조화된 구문 분석 결과의 구현을 제공합니다:

**class urllib.parse.DefragResult(*url*, *fragment*)**
  [`str`](../builtins/stdtypes.md#str "str") 데이터를 포함하는 [`urldefrag()`](#urllib.parse.urldefrag "urllib.parse.urldefrag") 결과의 구상 클래스. `encode()` 메서드는 [`DefragResultBytes`](#urllib.parse.DefragResultBytes "urllib.parse.DefragResultBytes") 인스턴스를 반환합니다.

  버전 3.2에 추가.

**class urllib.parse.ParseResult(*scheme*, *netloc*, *path*, *params*, *query*, *fragment*)**
  [`str`](../builtins/stdtypes.md#str "str") 데이터를 포함하는 [`urlparse()`](#urllib.parse.urlparse "urllib.parse.urlparse") 결과의 구상 클래스. `encode()` 메서드는 [`ParseResultBytes`](#urllib.parse.ParseResultBytes "urllib.parse.ParseResultBytes") 인스턴스를 반환합니다.

**class urllib.parse.SplitResult(*scheme*, *netloc*, *path*, *query*, *fragment*)**
  [`str`](../builtins/stdtypes.md#str "str") 데이터를 포함하는 [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit") 결과의 구상 클래스. `encode()` 메서드는 [`SplitResultBytes`](#urllib.parse.SplitResultBytes "urllib.parse.SplitResultBytes") 인스턴스를 반환합니다.

다음 클래스는 [`bytes`](../builtins/stdtypes.md#bytes "bytes")나 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 객체에서 작동할 때 구문 분석 결과의 구현을 제공합니다:

**class urllib.parse.DefragResultBytes(*url*, *fragment*)**
  [`bytes`](../builtins/stdtypes.md#bytes "bytes") 데이터를 포함하는 [`urldefrag()`](#urllib.parse.urldefrag "urllib.parse.urldefrag") 결과의 구상 클래스. `decode()` 메서드는 [`DefragResult`](#urllib.parse.DefragResult "urllib.parse.DefragResult") 인스턴스를 반환합니다.

  버전 3.2에 추가.

**class urllib.parse.ParseResultBytes(*scheme*, *netloc*, *path*, *params*, *query*, *fragment*)**
  [`bytes`](../builtins/stdtypes.md#bytes "bytes") 데이터를 포함하는 [`urlparse()`](#urllib.parse.urlparse "urllib.parse.urlparse") 결과의 구상 클래스. `decode()` 메서드는 [`ParseResult`](#urllib.parse.ParseResult "urllib.parse.ParseResult") 인스턴스를 반환합니다.

  버전 3.2에 추가.

**class urllib.parse.SplitResultBytes(*scheme*, *netloc*, *path*, *query*, *fragment*)**
  [`bytes`](../builtins/stdtypes.md#bytes "bytes") 데이터를 포함하는 [`urlsplit()`](#urllib.parse.urlsplit "urllib.parse.urlsplit") 결과의 구상 클래스. `decode()` 메서드는 [`SplitResult`](#urllib.parse.SplitResult "urllib.parse.SplitResult") 인스턴스를 반환합니다.

  버전 3.2에 추가.

## URL 인용

URL 인용(quoting) 함수는 특수 문자를 인용하고 비 ASCII 텍스트를 적절히 인코딩하여 프로그램 데이터를 취해서 URL 구성 요소로 안전하게 사용할 수 있도록 하는 데 중점을 둡니다. 또한 해당 작업이 위의 URL 구문 분석 함수로 처리되지 않는 경우 URL 구성 요소의 내용에서 원래 데이터를 다시 만들기 위해 이러한 작업을 뒤집는 것도 지원합니다.

**urllib.parse.quote(*string*, *safe='/'*, *encoding=None*, *errors=None*)**
  `%xx` 이스케이프를 사용하여 *string*의 특수 문자를 치환합니다. 글자, 숫자 및 문자 `'_.-~'`는 절대 인용되지 않습니다. 기본적으로, 이 함수는 URL의 경로 섹션을 인용하기 위한 것입니다. 선택적 *safe* 매개 변수는 인용해서는 안 되는 추가 ASCII 문자를 지정합니다 — 기본값은 `'/'`입니다.

  *string*은 [`str`](../builtins/stdtypes.md#str "str")이나 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체일 수 있습니다.

  버전 3.7에서 변경: URL 문자열 인용을 [**RFC 2396**](https://datatracker.ietf.org/doc/html/rfc2396.html)에서 [**RFC 3986**](https://datatracker.ietf.org/doc/html/rfc3986.html)으로 옮겼습니다. “~”는 이제 예약되지 않은 문자 집합에 포함됩니다.

  선택적 *encoding*과 *errors* 매개변수는 [`str.encode()`](../builtins/stdtypes.md#str.encode "str.encode") 메서드가 받아들이는 대로, 비 ASCII 문자를 처리하는 방법을 지정합니다. 이 매개변수들은 함수 서명에서 기본값이 `None`이지만, [`str`](../builtins/stdtypes.md#str "str") 입력을 처리할 때 *encoding*은 사실상 `'utf-8'`이, *errors*는 `'strict'`가 기본값이 되며, 이는 지원되지 않는 문자가 [`UnicodeEncodeError`](../builtins/exceptions.md#UnicodeEncodeError "UnicodeEncodeError")를 발생시킴을 뜻합니다. *string*이 [`bytes`](../builtins/stdtypes.md#bytes "bytes")이면 *encoding*과 *errors*를 제공해서는 안 되며, 제공하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  `quote(string, safe, encoding, errors)`는 `quote_from_bytes(string.encode(encoding, errors), safe)`와 동등함에 유의하십시오.

  예: `quote('/El Niño/')`는 `'/El%20Ni%C3%B1o/'`를 산출합니다.

**urllib.parse.quote_plus(*string*, *safe=''*, *encoding=None*, *errors=None*)**
  [`quote()`](#urllib.parse.quote "urllib.parse.quote")와 유사하지만, URL로 이동하기 위한 쿼리 문자열을 만들 때 HTML 폼값을 인용하는 데 필요한 대로 스페이스를 더하기 부호로 치환하기도 합니다. *safe*에 포함되지 않으면 원래 문자열의 더하기 부호가 이스케이프 됩니다. 또한 *safe*의 기본값은 `'/'`가 아닙니다.

  예: `quote_plus('/El Niño/')`는 `'%2FEl+Ni%C3%B1o%2F'`를 산출합니다.

**urllib.parse.quote_from_bytes(*bytes*, *safe='/'*)**
  [`quote()`](#urllib.parse.quote "urllib.parse.quote")와 유사하지만, [`str`](../builtins/stdtypes.md#str "str") 대신 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 받아들이고, 문자열을 바이트열로 인코딩하지 않습니다.

  예: `quote_from_bytes(b'a&\xef')`는 `'a%26%EF'`를 산출합니다.

**urllib.parse.unquote(*string*, *encoding='utf-8'*, *errors='replace'*)**
  `%xx` 이스케이프를 동등한 단일 문자로 대체합니다. 선택적 *encoding*과 *errors* 매개 변수는 [`bytes.decode()`](../builtins/stdtypes.md#bytes.decode "bytes.decode") 메서드에서 받아들이는 것처럼 퍼센트 인코딩된 시퀀스를 유니코드 문자로 디코딩하는 방법을 지정합니다.

  *string*은 [`str`](../builtins/stdtypes.md#str "str")이나 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체일 수 있습니다.

  *encoding*의 기본값은 `'utf-8'`입니다. *errors*의 기본값은 `'replace'`로, 유효하지 않은 시퀀스는 자리 표시자 문자(placeholder character)로 대체됩니다.

  예: `unquote('/El%20Ni%C3%B1o/')`는 `'/El Niño/'`를 산출합니다.

  버전 3.9에서 변경: *string* 매개 변수는 바이트열과 문자열 객체를 지원합니다 (이전에는 문자열만 지원했습니다).

**urllib.parse.unquote_plus(*string*, *encoding='utf-8'*, *errors='replace'*)**
  [`unquote()`](#urllib.parse.unquote "urllib.parse.unquote")와 유사하지만, HTML 폼값을 인용 해제할 때 요구되는 것처럼, 더하기 부호를 스페이스로 치환하기도 합니다.

  *string*은 [`str`](../builtins/stdtypes.md#str "str")이어야 합니다.

  예: `unquote_plus('/El+Ni%C3%B1o/')`는 `'/El Niño/'`를 산출합니다.

**urllib.parse.unquote_to_bytes(*string*)**
  `%xx` 이스케이프를 해당 단일 옥텟(octet)으로 대체하고, [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 반환합니다.

  *string*은 [`str`](../builtins/stdtypes.md#str "str")이나 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체일 수 있습니다.

  [`str`](../builtins/stdtypes.md#str "str")이면, *string*의 이스케이프 되지 않은 비 ASCII 문자는 UTF-8 바이트열로 인코딩됩니다.

  예: `unquote_to_bytes('a%26%EF')`는 `b'a&\xef'`를 산출합니다.

**urllib.parse.urlencode(*query*, *doseq=False*, *safe=''*, *encoding=None*, *errors=None*, *quote_via=quote_plus*)**
  [`str`](../builtins/stdtypes.md#str "str")이나 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 포함할 수 있는 매핑 객체나 두 요소 튜플의 시퀀스를 퍼센트 인코딩된 ASCII 텍스트 문자열로 변환합니다. 결과 문자열을 [`urlopen()`](urllib.request.md#urllib.request.urlopen "urllib.request.urlopen") 함수를 사용하여 POST 연산을 위한 *data*로 사용하려면, 바이트열로 인코딩해야 합니다, 그렇지 않으면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  결과 문자열은 `'&'` 문자로 구분된 일련의 `key=value` 쌍이고, 여기서 *key*와 *value*는 *quote_via* 함수를 사용하여 인용됩니다. 기본적으로, [`quote_plus()`](#urllib.parse.quote_plus "urllib.parse.quote_plus")가 값을 인용하는 데 사용되는데, 스페이스는 `'+'` 문자로 인용되고 ‘/’ 문자는 `%2F`로 인코딩되어 GET 요청 표준(`application/x-www-form-urlencoded`)을 따름을 뜻합니다. *quote_via*로 전달될 수 있는 대체 함수는 [`quote()`](#urllib.parse.quote "urllib.parse.quote")이며, 스페이스를 `%20`로 인코딩하고 ‘/’ 문자를 인코딩하지 않습니다. 무엇을 인용할지를 최대한 제어하려면, `quote`를 사용하고 *safe*의 값을 지정하십시오.

  *query* 인자에 두 요소 튜플의 시퀀스가 사용될 때, 각 튜플의 첫 번째 요소는 키이고 두 번째 요소는 값입니다. 값 요소 자체는 시퀀스일 수 있으며, 이 경우 선택적 매개 변수 *doseq*가 `True`로 평가되면, `'&'`로 구분된 개별 `key=value` 쌍이 키에 대한 값 시퀀스의 각 요소에 대해 생성됩니다. 인코딩된 문자열의 파라미터 순서는 시퀀스의 파라미터 튜플 순서와 일치합니다.

  *safe*, *encoding* 및 *errors* 매개 변수는 *quote_via*로 전달됩니다 (*encoding*과 *errors* 매개 변수는 쿼리 요소가 [`str`](../builtins/stdtypes.md#str "str")일 때만 전달됩니다).

  이 인코딩 프로세스를 뒤집기 위해, 쿼리 문자열을 파이썬 데이터 구조로 구문 분석하기 위해 이 모듈에서 [`parse_qs()`](#urllib.parse.parse_qs "urllib.parse.parse_qs")와 [`parse_qsl()`](#urllib.parse.parse_qsl "urllib.parse.parse_qsl")이 제공됩니다.

  [`urllib.parse.urlencode()`](#urllib.parse.urlencode "urllib.parse.urlencode") 메서드를 사용하여 URL의 쿼리 문자열이나 POST 요청의 데이터를 생성하는 방법을 알아보려면 [urllib 예제](urllib.request.md#urllib-examples)를 참조하십시오.

  버전 3.2에서 변경: *query* 매개 변수는 바이트열과 문자열 객체를 지원합니다.

  버전 3.5에서 변경: *quote_via* 매개 변수를 추가했습니다.

  버전 3.14부터 폐지됨: 빈 문자열과 바이트열류 객체, `None`을 제외한 (`0`과 `[]` 같은) 거짓 값을 가진 객체를 받아들이는 것은 이제 폐지되었습니다.

더 보기

**[WHATWG](https://url.spec.whatwg.org/) - URL 현행 표준**
  URL, 도메인, IP 주소, application/x-www-form-urlencoded 형식 및 그 API를 정의하는 URL 표준 작업 그룹.

**[RFC 3986](https://datatracker.ietf.org/doc/html/rfc3986.html) - Uniform Resource Identifiers**
  이것이 현재 표준입니다 (STD66). urllib.parse 모듈에 대한 모든 변경 사항은 이를 준수해야 합니다. 특정 편차가 관찰될 수 있는데, 이는 대부분 이전 버전과의 호환성과 주요 브라우저에서 일반적으로 관찰되는 사실상의 구문 분석 요구 사항을 위한 것입니다.

**[RFC 2732](https://datatracker.ietf.org/doc/html/rfc2732.html) - Format for Literal IPv6 Addresses in URL’s.**
  IPv6 URL의 구문 분석 요구 사항을 지정합니다.

**[RFC 2396](https://datatracker.ietf.org/doc/html/rfc2396.html) - Uniform Resource Identifiers (URI): Generic Syntax**
  URN(Uniform Resource Names)과 URL(Uniform Resource Locator)에 대한 일반적인 문법 요구 사항을 설명하는 문서.

**[RFC 2368](https://datatracker.ietf.org/doc/html/rfc2368.html) - The mailto URL scheme.**
  mailto URL 스킴에 대한 구문 분석 요구 사항.

**[RFC 1808](https://datatracker.ietf.org/doc/html/rfc1808.html) - Relative Uniform Resource Locators**
  이 RFC는 경계 사례의 처리를 정의하는 꽤 많은 수의 “비정상적인 예”를 포함하여, 절대와 상대 URL을 결합하는 규칙을 포함합니다.

**[RFC 1738](https://datatracker.ietf.org/doc/html/rfc1738.html) - Uniform Resource Locators (URL)**
  절대 URL의 형식 문법과 의미를 지정합니다.
