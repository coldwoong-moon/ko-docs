<!-- 원문: https://docs.python.org/3.15/library/base64.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `base64` — Base16, Base32, Base64, Base85 데이터 인코딩

**소스 코드:** [Lib/base64.py](https://github.com/python/cpython/tree/3.15/Lib/base64.py)

---

이 모듈은 바이너리 데이터를 인쇄 가능한 ASCII 문자로 인코딩하고 그런 인코딩을 다시 바이너리 데이터로 디코딩하는 함수를 제공합니다. 여기에는 [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 [명시된 인코딩](#base64-rfc-4648)(Base64, Base32, Base16), [PDF 2.0](https://pdfa.org/resource/iso-32000-2/)에 명시된 [Base85 인코딩](#base64-base-85), 다른 곳에서 사용되는 Base85의 비표준 변형이 포함됩니다.

이 모듈은 두 개의 인터페이스를 제공합니다. 최신 인터페이스는 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 ASCII [`bytes`](../builtins/stdtypes.md#bytes "bytes")로 인코딩하고, 바이트열류 객체나 ASCII를 포함하는 문자열을 `bytes`로 디코딩하는 것을 지원합니다. [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 정의된 두 가지(일반, 그리고 URL과 파일 시스템에서 안전한) base-64 알파벳이 모두 지원됩니다.

[레거시 인터페이스](#base64-legacy)는 문자열에서의 디코딩을 지원하지 않지만, [파일 객체](../glossary.md#term-file-object)를 대상으로 인코딩하고 디코딩하는 함수를 제공합니다. Base64 표준 알파벳만 지원하고, [**RFC 2045**](https://datatracker.ietf.org/doc/html/rfc2045.html)에 따라 76자마다 줄 넘김을 추가합니다. [**RFC 2045**](https://datatracker.ietf.org/doc/html/rfc2045.html) 지원을 찾고 있다면 아마도 대신 [`email`](email.md#module-email "email: Package supporting the parsing, manipulating, and generating email messages.") 패키지를 살펴보는 것이 좋습니다.

버전 3.3에서 변경: ASCII 전용 유니코드 문자열은 이제 최신 인터페이스의 디코딩 함수가 받아들입니다.

버전 3.4에서 변경: 모든 [바이트열류 객체](../glossary.md#term-bytes-like-object)는 이제 이 모듈의 모든 인코딩과 디코딩 함수가 받아들입니다. Ascii85/Base85 지원이 추가되었습니다.

## RFC 4648 인코딩

[**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html) 인코딩은 이메일로 안전하게 보내거나, URL의 일부로 사용하거나, HTTP POST 요청의 일부로 포함할 수 있도록 바이너리 데이터를 인코딩하는 데 적합합니다.

**base64.b64encode(*s*, *altchars=None*, *, *padded=True*, *wrapcol=0*)**
  Base64를 사용하여 [바이트열류 객체](../glossary.md#term-bytes-like-object) *s*를 인코딩하고 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  선택적 *altchars*는 `+`와 `/` 문자의 대체 알파벳을 지정하는 길이 2의 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다. 이를 통해 응용 프로그램은 URL이나 파일 시스템에서 안전한 Base64 문자열을 생성할 수 있습니다. 기본값은 `None`이며, 표준 Base64 알파벳이 사용됩니다.

  *padded*가 참(기본값)이면, 인코딩된 데이터를 ‘=’ 문자로 채워 크기가 4의 배수가 되게 합니다. *padded*가 거짓이면, 채우기 문자를 추가하지 않습니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol* 문자마다 그 뒤에 개행(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 개행을 삽입하지 않습니다.

  버전 3.15에서 변경: *padded*와 *wrapcol* 매개변수가 추가되었습니다.

**base64.b64decode(*s*, *altchars=None*, *validate=False*, *, *padded=True*, *canonical=False*)**

**base64.b64decode(*s*, *altchars=None*, *validate=True*, *, *ignorechars*, *padded=True*, *canonical=False*)**
  Base64로 인코딩된 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 ASCII 문자열 *s*를 디코딩하고 디코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  선택적 *altchars*는 `+`와 `/` 문자 대신에 사용되는 대체 알파벳을 지정하는 길이 2의 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 ASCII 문자열이어야 합니다.

  *padded*가 참이면, 4개의 base 64 알파벳 문자로 이루어진 마지막 그룹은 ‘=’ 문자로 채워져야 합니다. *padded*가 거짓이면, 패딩은 필요하지도 인식되지도 않습니다. ‘=’ 문자는 패딩이 아니라 알파벳이 아닌 문자로 취급됩니다. 즉, *validate*가 거짓이면 조용히 버려지고, *validate*가 참이면 b’=’가 *ignorechars*에 포함되어 있지 않은 한 [`Error`](binascii.md#binascii.Error "binascii.Error")를 일으킵니다.

  *s*가 잘못 채워지면(padded) [`binascii.Error`](binascii.md#binascii.Error "binascii.Error") 예외가 발생합니다.

  *ignorechars*가 지정되면, *validate*가 참일 때 입력에서 무시할 문자들을 담은 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다. *ignorechars*가 패딩 문자 `'='`를 포함하면, 인코딩된 데이터의 끝 이전에 나타난 패딩 문자와 초과된 패딩 문자가 무시됩니다. *validate*의 기본값은 *ignorechars*가 지정되면 `True`이고, 그렇지 않으면 `False`입니다.

  *validate*가 거짓이면, 일반 base-64 알파벳에도 (*ignorechars*가 지정되지 않은 경우) 대체 알파벳에도 없는 문자들은 패딩 검사 전에 버려지지만, `+`와 `/` 문자는 *altchars*에 없더라도 그 의미를 유지합니다 (미래의 파이썬 버전에서는 버려질 것입니다).

  *validate*가 참이면, 입력에 있는 이런 알파벳이 아닌 문자들은 [`binascii.Error`](binascii.md#binascii.Error "binascii.Error")를 일으킵니다.

  *canonical*이 참이면, 0이 아닌 패딩 비트는 거부됩니다. 자세한 내용은 [`binascii.a2b_base64()`](binascii.md#binascii.a2b_base64 "binascii.a2b_base64")를 참조하세요.

  엄격한 base64 검사에 대한 자세한 내용은 [`binascii.a2b_base64()`](binascii.md#binascii.a2b_base64 "binascii.a2b_base64")를 참조하세요

  버전 3.15에서 변경: *canonical*, *ignorechars*, *padded* 매개변수가 추가되었습니다.

  버전 3.15부터 폐지됨: 대체 알파벳을 사용하면서 `+`와 `/` 문자를 받아들이는 것은 이제 폐지되었습니다.

**base64.standard_b64encode(*s*)**
  표준 Base64 알파벳을 사용하여 [바이트열류 객체](../glossary.md#term-bytes-like-object) *s*를 인코딩하고 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

**base64.standard_b64decode(*s*)**
  표준 Base64 알파벳을 사용하여 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 ASCII 문자열 *s*를 디코딩하고 디코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

**base64.urlsafe_b64encode(*s*, *, *padded=True*)**
  표준 Base64 알파벳에서 `+` 대신 `-`를, `/` 대신 `_`를 사용하는 URL과 파일 시스템에 안전한 알파벳으로 [바이트열류 객체](../glossary.md#term-bytes-like-object) *s*를 인코딩하고, 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다. *padded*가 참(기본값)이면 결과에 여전히 `=`가 포함될 수 있습니다.

  버전 3.15에서 변경: *padded* 매개변수가 추가되었습니다.

**base64.urlsafe_b64decode(*s*, *, *padded=False*)**
  표준 Base64 알파벳에서 `+` 대신 `-`를, `/` 대신 `_`를 사용하도록 대체한 URL과 파일 시스템에서 안전한 알파벳을 사용하여 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 ASCII 문자열 *s*를 디코딩하고, 디코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  버전 3.15에서 변경: *padded* 매개변수가 추가되었습니다. 이제 기본적으로 입력의 패딩이 필요하지 않습니다.

  버전 3.15부터 폐지됨: `+`와 `/` 문자를 받아들이는 것은 이제 폐지되었습니다.

**base64.b32encode(*s*, *, *padded=True*, *wrapcol=0*)**
  Base32를 사용하여 [바이트열류 객체](../glossary.md#term-bytes-like-object) *s*를 인코딩하고 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  *padded*가 참(기본값)이면, 인코딩된 데이터를 ‘=’ 문자로 채워 크기가 8의 배수가 되게 합니다. *padded*가 거짓이면, 채우기 문자를 추가하지 않습니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol*개의 문자마다 그 뒤에 줄 넘김(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 줄 넘김을 추가하지 않습니다.

  버전 3.15에서 변경: *padded*와 *wrapcol* 매개변수가 추가되었습니다.

**base64.b32decode(*s*, *casefold=False*, *map01=None*, *, *padded=True*, *ignorechars=b''*, *canonical=False*)**
  Base32로 인코딩된 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 ASCII 문자열 *s*를 디코딩하고 디코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  선택적 *casefold*는 소문자 알파벳을 입력으로 사용할 수 있는지를 지정하는 플래그입니다. 보안을 위해, 기본값은 `False`입니다.

  [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)은 숫자 0(영)을 글자 O(오)로 선택적으로 매핑하고, 숫자 1(일)을 글자 I(아이)나 글자 L(엘)로 선택적으로 매핑할 수 있게 합니다. 선택적 인자 *map01*이 `None`이 아니면, 숫자 1이 매핑되어야 하는 글자를 지정합니다 (*map01*이 `None`이 아닐 때, 숫자 0은 항상 글자 O로 매핑됩니다). 보안상의 이유로 기본값은 `None`이고, 0과 1은 입력에 허용되지 않습니다.

  *padded*가 참이면, 8개의 base 32 알파벳 문자로 이루어진 마지막 그룹은 ‘=’ 문자로 채워져야 합니다. *padded*가 거짓이면, 패딩은 필요하지도 인식되지도 않습니다. ‘=’ 문자는 패딩이 아니라 알파벳이 아닌 문자로 취급됩니다. 즉, b’=’가 *ignorechars*에 포함되어 있지 않은 한 [`Error`](binascii.md#binascii.Error "binascii.Error")를 발생시킵니다.

  *ignorechars*는 입력에서 무시할 문자들을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다.

  *canonical*이 참이면, 0이 아닌 패딩 비트는 거부됩니다. 자세한 내용은 [`binascii.a2b_base32()`](binascii.md#binascii.a2b_base32 "binascii.a2b_base32")를 참조하세요.

  *s*가 잘못 채워졌거나(padded) 입력에 알파벳이 아닌 문자가 있으면 [`binascii.Error`](binascii.md#binascii.Error "binascii.Error")가 발생합니다.

  버전 3.15에서 변경: *canonical*, *ignorechars*, *padded* 매개변수가 추가되었습니다.

**base64.b32hexencode(*s*, *, *padded=True*, *wrapcol=0*)**
  [`b32encode()`](#base64.b32encode "base64.b32encode")와 비슷하지만, [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 정의된 확장 16진(Extended Hex) 알파벳을 사용합니다.

  버전 3.10에 추가.

  버전 3.15에서 변경: *padded*와 *wrapcol* 매개변수가 추가되었습니다.

**base64.b32hexdecode(*s*, *casefold=False*, *, *padded=True*, *ignorechars=b''*, *canonical=False*)**
  [`b32decode()`](#base64.b32decode "base64.b32decode")와 비슷하지만, [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 정의된 확장 16진(Extended Hex) 알파벳을 사용합니다.

  이 버전은 숫자 0(영)을 글자 O(오)로, 숫자 1(일)을 글자 I(아이)나 글자 L(엘)로 매핑하는 것을 허용하지 않습니다. 이 문자들은 모두 확장 16진 알파벳에 포함되어 있으며 서로 바꿔 쓸 수 없습니다.

  버전 3.10에 추가.

  버전 3.15에서 변경: *canonical*, *ignorechars*, *padded* 매개변수가 추가되었습니다.

**base64.b16encode(*s*, *, *wrapcol=0*)**
  Base16을 사용하여 [바이트열류 객체](../glossary.md#term-bytes-like-object) *s*를 인코딩하고 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol*개의 문자마다 그 뒤에 줄 넘김(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 줄 넘김을 추가하지 않습니다.

  버전 3.15에서 변경: *wrapcol* 매개변수가 추가되었습니다.

**base64.b16decode(*s*, *casefold=False*, *, *ignorechars=b''*)**
  Base16으로 인코딩된 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 ASCII 문자열 *s*를 디코딩하고 디코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  선택적 *casefold*는 소문자 알파벳을 입력으로 사용할 수 있는지를 지정하는 플래그입니다. 보안을 위해, 기본값은 `False`입니다.

  *ignorechars*는 입력에서 무시할 문자들을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다.

  *s*가 잘못 채워졌거나(padded) 입력에 알파벳이 아닌 문자가 있으면 [`binascii.Error`](binascii.md#binascii.Error "binascii.Error")가 발생합니다.

  버전 3.15에서 변경: *ignorechars* 매개변수가 추가되었습니다.

## Base85 인코딩

Base85 인코딩은 4바이트를 5개의 ASCII 문자로 표현하는 알고리즘 계열입니다. 원래 유닉스 `btoa(1)` 유틸리티에서 구현되었고, 나중에 그 한 버전이 PostScript 언어에서 Adobe에 의해 채택되었으며 PDF 2.0(ISO 32000-2)에서 표준화되었습니다. 이 버전은 `btoa`와 PDF 변형 모두 [`a85encode()`](#base64.a85encode "base64.a85encode")가 구현합니다.

다른 출력 문자 집합을 사용하는 별도의 버전은 [**RFC 1924**](https://datatracker.ietf.org/doc/html/rfc1924.html)에서 만우절 농담으로 정의되었지만, 지금은 Git과 다른 소프트웨어에서 사용됩니다. 이 버전은 [`b85encode()`](#base64.b85encode "base64.b85encode")가 구현합니다.

마지막으로, 프로그래밍 언어 문자열에 안전하게 포함되도록 설계된 또 다른 출력 문자 집합을 사용하는 세 번째 버전은 ZeroMQ가 정의하며, 여기서는 [`z85encode()`](#base64.z85encode "base64.z85encode")가 구현합니다.

이 모듈에 있는 함수들은 다음을 처리하는 방법이 서로 다릅니다:

- 둘러싸는 `<~`와 `~>` 표시를 포함하고 기대할지 여부.
- 입력을 여러 줄로 접을지 여부.
- 인코딩에 사용되는 ASCII 문자 집합.
- 스페이스와 널 바이트의 시퀀스에 대한 압축된 인코딩.
- 입력에 적용된 0 패딩 바이트의 인코딩.

자세한 정보는 개별 함수의 설명서를 참조하세요.

**base64.a85encode(*b*, *, *foldspaces=False*, *wrapcol=0*, *pad=False*, *adobe=False*)**
  Ascii85를 사용하여 [바이트열류 객체](../glossary.md#term-bytes-like-object) *b*를 인코딩하고 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  *foldspaces*는 ‘btoa’에서 지원하는 대로 4개의 연속된 스페이스(ASCII 0x20) 대신 특수한 짧은 시퀀스 ‘y’를 사용하는 선택적 플래그입니다. 이 기능은 PDF에서 사용되는 표준 인코딩에서 지원되지 않습니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol* 문자마다 그 뒤에 개행(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 개행을 삽입하지 않습니다.

  *pad*는 `btoa`가 하는 것처럼 입력의 끝에 적용된 0 패딩을 출력 인코딩에 완전히 유지해서, 정확히 5바이트의 배수인 출력을 생성할지를 제어합니다. 이는 데이터의 길이를 보존하지 않으므로, PDF에서 사용되는 표준 인코딩의 일부가 아닙니다.

  *adobe*는 PostScript base-85 문자열 리터럴처럼 인코딩된 바이트 시퀀스를 `<~`와 `~>`로 둘러싸는지를 제어합니다. PDF 문서의 ASCII85Decode 스트림은 `~>`로 *종료해야 하지만*, 선행 `<~`를 *사용해서는 안 됨*에 유의하십시오.

  버전 3.4에 추가.

**base64.a85decode(*b*, *, *foldspaces=False*, *adobe=False*, *ignorechars=b' \t\n\r\x0b'*, *canonical=False*)**
  Ascii85로 인코딩된 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 ASCII 문자열 *b*를 디코딩하고 디코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  *foldspaces*는 ‘y’ 짧은 시퀀스를 4개의 연속된 스페이스(ASCII 0x20)의 줄임으로 받아들일지를 지정하는 플래그입니다. 이 기능은 PDF와 PostScript에서 사용되는 표준 Ascii85 인코딩에서 지원되지 않습니다.

  *adobe*는 `<~`와 `~>` 표시가 있는지를 제어합니다. 시작하는 `<~`는 필수가 아니지만, 입력은 `~>`로 끝나야 합니다. 그렇지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  *ignorechars*는 입력에서 무시할 문자들을 담은 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다. 공백 문자만 포함해야 하며, 기본적으로 ASCII의 모든 공백 문자를 포함합니다.

  *canonical*이 참이면, 정준(canonical)이 아닌 인코딩은 거부됩니다. 자세한 내용은 [`binascii.a2b_ascii85()`](binascii.md#binascii.a2b_ascii85 "binascii.a2b_ascii85")를 참조하세요.

  버전 3.4에 추가.

  버전 3.15에서 변경: *canonical* 매개변수가 추가되었습니다. 이제 단일 문자로 된 마지막 그룹은 인코딩 위반으로 항상 거부됩니다.

**base64.b85encode(*b*, *pad=False*, *, *wrapcol=0*)**
  base85를 사용하여 [바이트열류 객체](../glossary.md#term-bytes-like-object) *b*를 인코딩하고 (예를 들어 git 스타일 바이너리 diff에서 사용되는 것처럼), 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  인코딩하기 전에 길이가 4바이트의 배수가 되도록 입력을 `b'\0'`으로 채웁니다. *pad*가 참이면, 결과 문자가 모두 출력에 유지되어 출력은 항상 5바이트의 배수가 되며, 따라서 디코딩할 때 데이터의 길이가 보존되지 않을 수 있습니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol*개의 문자마다 그 뒤에 줄 넘김(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 줄 넘김을 추가하지 않습니다.

  버전 3.4에 추가.

  버전 3.15에서 변경: *wrapcol* 매개변수가 추가되었습니다.

**base64.b85decode(*b*, *, *ignorechars=b''*, *canonical=False*)**
  base85로 인코딩된 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 ASCII 문자열 *b*를 디코딩하고 디코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  *ignorechars*는 입력에서 무시할 문자들을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다.

  *canonical*이 참이면, 정준(canonical)이 아닌 인코딩은 거부됩니다. 자세한 내용은 [`binascii.a2b_base85()`](binascii.md#binascii.a2b_base85 "binascii.a2b_base85")를 참조하세요.

  버전 3.4에 추가.

  버전 3.15에서 변경: *canonical*과 *ignorechars* 매개변수가 추가되었습니다. 이제 단일 문자로 된 마지막 그룹은 인코딩 위반으로 항상 거부됩니다.

**base64.z85encode(*s*, *pad=False*, *, *wrapcol=0*)**
  (ZeroMQ에서 사용되는) Z85를 사용해서 [바이트열류 객체](../glossary.md#term-bytes-like-object) *s*를 인코딩하고 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  인코딩하기 전에 길이가 4바이트의 배수가 되도록 입력을 `b'\0'`으로 채웁니다. *pad*가 참이면, 결과 문자가 모두 출력에 유지되어 출력은 항상 5바이트의 배수가 됩니다. 이는 ZeroMQ 표준이 요구하는 것입니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol*개의 문자마다 그 뒤에 줄 넘김(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 줄 넘김을 추가하지 않습니다.

  버전 3.13에 추가.

  버전 3.15에서 변경: *pad* 매개변수가 추가되었습니다.

  버전 3.15에서 변경: *wrapcol* 매개변수가 추가되었습니다.

**base64.z85decode(*s*, *, *ignorechars=b''*, *canonical=False*)**
  Z85로 인코딩된 [바이트열류 객체](../glossary.md#term-bytes-like-object)나 ASCII 문자열 *s*를 디코딩하고 디코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  *ignorechars*는 입력에서 무시할 문자들을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다.

  *canonical*이 참이면, 정준(canonical)이 아닌 인코딩은 거부됩니다. 자세한 내용은 [`binascii.a2b_base85()`](binascii.md#binascii.a2b_base85 "binascii.a2b_base85")를 참조하세요.

  버전 3.13에 추가.

  버전 3.15에서 변경: *canonical*과 *ignorechars* 매개변수가 추가되었습니다. 이제 단일 문자로 된 마지막 그룹은 인코딩 위반으로 항상 거부됩니다.

## 레거시 인터페이스

**base64.decode(*input*, *output*)**
  바이너리 *input* 파일의 내용을 디코딩하고 결과 바이너리 데이터를 *output* 파일에 씁니다. *input*과 *output*은 [파일 객체](../glossary.md#term-file-object)여야 합니다. *input*은 `input.readline()`이 빈 바이트열 객체를 반환할 때까지 읽힙니다.

**base64.decodebytes(*s*)**
  하나 이상의 base64 인코딩된 데이터 줄을 포함해야 하는 [바이트열류 객체](../glossary.md#term-bytes-like-object) *s*를 디코딩하고 디코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  버전 3.1에 추가.

**base64.encode(*input*, *output*)**
  바이너리 *input* 파일의 내용을 인코딩하고 base64로 인코딩된 결과 데이터를 *output* 파일에 씁니다. *input*과 *output*은 [파일 객체](../glossary.md#term-file-object)여야 합니다. *input*은 `input.read()`이 빈 바이트열 객체를 반환할 때까지 읽힙니다. [`encode()`](#base64.encode "base64.encode")는 [**RFC 2045**](https://datatracker.ietf.org/doc/html/rfc2045.html)(MIME)에 따라 출력의 76바이트마다 개행 문자(`b'\n'`)를 삽입할 뿐만 아니라, 항상 출력이 개행 문자로 끝나도록 합니다.

**base64.encodebytes(*s*)**
  임의의 바이너리 데이터를 포함할 수 있는 [바이트열류 객체](../glossary.md#term-bytes-like-object) *s*를 인코딩하고, [**RFC 2045**](https://datatracker.ietf.org/doc/html/rfc2045.html) (MIME)에 따라 76바이트의 출력마다 개행(`b'\n'`)이 삽입되고, 후행 개행이 붙은 base64 인코딩된 데이터를 포함하는 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 반환합니다.

  버전 3.1에 추가.

모듈 사용 예:

```python
>>> import base64
>>> encoded = base64.b64encode(b'data to be encoded')
>>> encoded
b'ZGF0YSB0byBiZSBlbmNvZGVk'
>>> data = base64.b64decode(encoded)
>>> data
b'data to be encoded'
```

## 보안 고려 사항

새로운 보안 고려 사항 섹션이 [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 추가되었습니다(섹션 12). 프로덕션에 배포하는 모든 코드에 대해 이 보안 섹션을 검토할 것을 권장합니다.

더 보기

**모듈 [`binascii`](binascii.md#module-binascii "binascii: Tools for converting between binary and various ASCII-encoded binary representations.")**
  ASCII에서 바이너리로, 바이너리에서 ASCII로의 변환이 포함된 지원 모듈.

**[RFC 1521](https://datatracker.ietf.org/doc/html/rfc1521.html) - MIME (Multipurpose Internet Mail Extensions) Part One: Mechanisms for Specifying and Describing the Format of Internet Message Bodies**
  5.2 절, “Base64 Content-Transfer-Encoding” 은 base64 인코딩의 정의를 제공합니다.

**[ISO 32000-2 Portable document format - Part 2: PDF 2.0](https://pdfa.org/resource/iso-32000-2/)**
  섹션 7.4.3, “ASCII85Decode Filter”는 출력 문자 집합과, 0 패딩과 부분 출력 그룹을 사용한 데이터 길이 보존의 세부 사항을 포함해서, PDF와 PostScript에서 사용되는 Ascii85 인코딩의 정의를 제공합니다.

**[ZeroMQ RFC 32/Z85](https://rfc.zeromq.org/spec/32/)**
  “Formal Specification” 섹션은 Z85에서 사용되는 문자 집합을 제공합니다.
