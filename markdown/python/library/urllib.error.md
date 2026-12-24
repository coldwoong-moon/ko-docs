<!-- 원문: https://docs.python.org/3.15/library/urllib.error.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `urllib.error` — urllib.request에 의해 발생하는 예외 클래스

**소스 코드:** [Lib/urllib/error.py](https://github.com/python/cpython/tree/3.15/Lib/urllib/error.py)

---

`urllib.error` 모듈은 [`urllib.request`](urllib.request.md#module-urllib.request "urllib.request: Extensible library for opening URLs.")가 발생시키는 예외에 대한 예외 클래스를 정의합니다. 베이스 예외 클래스는 [`URLError`](#urllib.error.URLError "urllib.error.URLError")입니다.

**exception urllib.error.URLError**
  처리기가 문제에 봉착하는 경우, 처리기는 해당 예외(또는 파생된 예외)를 발생시킵니다. 이 예외는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 클래스입니다.

  **reason**
    이 에러가 발생한 원인입니다. 메시지 문자열이거나 다른 예외 인스턴스가 될 수 있습니다.

  버전 3.3에서 변경: 이전에는 [`URLError`](#urllib.error.URLError "urllib.error.URLError")가 [`IOError`](../builtins/exceptions.md#IOError "IOError")의 하위 형이었으나, 이제는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 별칭이 되었습니다.

**exception urllib.error.HTTPError(*url*, *code*, *msg*, *hdrs*, *fp*)**
  [`HTTPError`](#urllib.error.HTTPError "urllib.error.HTTPError")는 [`URLError`](#urllib.error.URLError "urllib.error.URLError")의 서브 클래스로 예외 클래스이긴 하지만, 예외가 아닌 파일류 반환 값([`urlopen()`](urllib.request.md#urllib.request.urlopen "urllib.request.urlopen")의 반환 값과 동일한 값)으로도 작동할 수 있습니다. 이 방법은 인증 요청 같은 독특한(exotic) HTTP 에러를 처리할 때 유용합니다.

  **url**
    요청 URL을 담고 있습니다. *filename* 어트리뷰트의 별칭입니다.

  **code**
    [**RFC 2616**](https://datatracker.ietf.org/doc/html/rfc2616.html)에 정의된 HTTP 상태 코드입니다. 이 숫자 값은 [`http.server.BaseHTTPRequestHandler.responses`](http.server.md#http.server.BaseHTTPRequestHandler.responses "http.server.BaseHTTPRequestHandler.responses")에서 찾을 수 있는 상태 코드 딕셔너리에 있는 값에 해당합니다.

  **reason**
    일반적으로 이 에러의 원인을 설명하는 문자열입니다. *msg* 어트리뷰트의 별칭.

  **headers**
    [`HTTPError`](#urllib.error.HTTPError "urllib.error.HTTPError")를 발생시킨 HTTP 요청의 응답 헤더입니다. *hdrs* 어트리뷰트의 별칭.

    버전 3.4에 추가.

  **fp**
    HTTP 에러 본문을 읽을 수 있는 파일류 객체입니다.

**exception urllib.error.ContentTooShortError(*msg*, *content*)**
  이 예외는 다운로드받은 데이터양이 *Content-Length* 헤더 값을 통해 예상한 양보다 적은 것을 [`urlretrieve()`](urllib.request.md#urllib.request.urlretrieve "urllib.request.urlretrieve")함수가 감지했을 때 발생합니다.

  **content**
    다운로드받은 (그리고 아마도 잘린) 데이터.
