<!-- 원문: https://docs.python.org/3.15/library/binascii.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `binascii` — 바이너리와 ASCII 간의 변환

---

`binascii` 모듈에는 바이너리와 다양한 ASCII 인코딩 바이너리 표현 간에 변환하기 위한 여러 메서드가 포함되어 있습니다. 일반적으로, 이 함수들을 직접 사용하지 않고 대신 [`base64`](base64.md#module-base64 "base64: RFC 4648: Base16, Base32, Base64 Data Encodings; Base85 and Ascii85")와 같은 래퍼 모듈을 사용합니다. `binascii` 모듈에는 고수준 모듈이 사용하는, 더 빠른 속도를 위해 C로 작성된 저수준 함수가 포함되어 있습니다.

참고

`a2b_*` 함수는 ASCII 문자만 포함하는 유니코드 문자열을 받아들입니다. 다른 함수는 [바이트열류 객체](../glossary.md#term-bytes-like-object)(가령 [`bytes`](../builtins/stdtypes.md#bytes "bytes"), [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 및 버퍼 프로토콜을 지원하는 다른 객체)만 받아들입니다.

버전 3.3에서 변경: ASCII로만 이루어진 유니코드 문자열은 이제 `a2b_*` 함수에서 허용됩니다.

`binascii` 모듈은 다음 함수를 정의합니다:

**binascii.a2b_uu(*string*)**
  한 줄의 UU 인코딩된 데이터 string을 바이너리로 역변환하고 바이너리 데이터를 반환합니다. 마지막 줄을 제외하고는, 줄은 보통 45 (바이너리) 바이트를 포함합니다. 줄 데이터 뒤에는 공백 문자가 올 수 있습니다.

**binascii.b2a_uu(*data*, *, *backtick=False*)**
  바이너리 data를 ASCII 문자의 줄로 변환합니다, 반환 값은 개행 문자를 포함하는 변환 된 줄입니다. *data*의 길이는 최대 45이어야 합니다. *backtick*가 참이면, 0은 스페이스 대신 `` '`' ``으로 표현됩니다.

  버전 3.7에서 변경: *backtick* 매개 변수가 추가되었습니다.

**binascii.a2b_base64(*string*, */*, *, *padded=True*, *alphabet=BASE64_ALPHABET*, *strict_mode=False*, *canonical=False*)**

**binascii.a2b_base64(*string*, */*, *, *ignorechars*, *padded=True*, *alphabet=BASE64_ALPHABET*, *strict_mode=True*, *canonical=False*)**
  base64 데이터 블록을 바이너리로 역변환하고 바이너리 데이터를 반환합니다. 한 번에 한 줄 이상을 전달할 수 있습니다.

  선택적 *alphabet*은 대체 알파벳을 지정하는 길이 64의 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체여야 합니다.

  *padded*가 참이면, base 64 알파벳 문자 4개로 이루어진 마지막 그룹은 ‘=’ 문자로 채워져야 합니다. *padded*가 거짓이면, 채우기는 필요하지도 인식되지도 않습니다. 즉, ‘=’ 문자는 채우기가 아니라 알파벳이 아닌 문자로 취급됩니다. 이는 *strict_mode*가 거짓이면 조용히 버려지고, *strict_mode*가 참이면 b’=’가 *ignorechars*에 포함되어 있지 않은 한 [`Error`](#binascii.Error "binascii.Error")를 일으킨다는 뜻입니다.

  *ignorechars*가 지정되면, *strict_mode*가 참일 때 입력에서 무시할 문자들을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다. *ignorechars*에 채우기 문자 `'='`가 포함되어 있으면, 인코딩된 데이터의 끝 이전에 나타나는 채우기 문자와 초과 채우기 문자는 무시됩니다. *strict_mode*의 기본값은 *ignorechars*가 지정되면 `True`, 그렇지 않으면 `False`입니다.

  *strict_mode*가 참이면, 유효한 base64 데이터만 변환됩니다. 유효하지 않은 base64 데이터는 [`binascii.Error`](#binascii.Error "binascii.Error")를 발생시킵니다.

  유효한 base64는 다음과 같습니다:

  - [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)을 준수합니다.
  - base64 알파벳의 문자만 포함합니다.
  - 채우기 뒤에 초과 데이터(초과 채우기, 개행 등을 포함합니다)가 없습니다.
  - 채우기로 시작하지 않습니다.

  *canonical*이 참이면, 마지막 그룹의 0이 아닌 채우기 비트는 [`binascii.Error`](#binascii.Error "binascii.Error")로 거부되며, [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html) 섹션 3.5에 정의된 규범적(canonical) 인코딩을 강제합니다. 이 검사는 *strict_mode*와는 독립적입니다.

  버전 3.11에서 변경: *strict_mode* 매개 변수가 추가되었습니다.

  버전 3.15에서 변경: *alphabet*, *canonical*, *ignorechars*, *padded* 매개변수가 추가되었습니다.

**binascii.b2a_base64(*data*, *, *padded=True*, *alphabet=BASE64_ALPHABET*, *wrapcol=0*, *newline=True*)**
  바이너리 데이터를 [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 지정된 대로 base64 코딩의 ASCII 문자 줄(들)로 변환합니다.

  *padded*가 참(기본값)이면, 인코딩된 데이터를 ‘=’ 문자로 채워 크기가 4의 배수가 되게 합니다. *padded*가 거짓이면, 채우기 문자를 추가하지 않습니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol* 문자마다 그 뒤에 개행(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 개행을 삽입하지 않습니다.

  *newline*이 참(기본값)이면, 출력의 끝에 개행 문자가 추가됩니다.

  버전 3.6에서 변경: *newline* 매개 변수가 추가되었습니다.

  버전 3.15에서 변경: *alphabet*, *padded*, *wrapcol* 매개변수가 추가되었습니다.

**binascii.a2b_ascii85(*string*, */*, *, *foldspaces=False*, *adobe=False*, *ignorechars=b''*, *canonical=False*)**
  Ascii85 데이터를 바이너리로 다시 변환하고 바이너리 데이터를 반환합니다.

  유효한 Ascii85 데이터는 Ascii85 알파벳의 문자를 다섯 개씩 묶은 그룹으로 포함합니다 (마지막 그룹은 예외로, 두 개에서 다섯 개의 문자를 가질 수 있습니다). 각 그룹은 `0`에서 `2 ** 32 - 1`까지(경계 포함) 범위의 32비트 바이너리 데이터를 인코딩합니다. 특수 문자 `z`는 네 개의 연속된 널 바이트를 인코딩하는 그룹 `!!!!!`의 짧은 형식으로 받아들여집니다. 문자가 하나뿐인 마지막 그룹은 항상 인코딩 위반으로 거부됩니다.

  *foldspaces*는 짧은 시퀀스 ‘y’ 를 4개의 연속 된 스페이스(ASCII 0x20)에 대한 축약으로 받아들여야 하는지를 지정하는 플래그입니다. 이 기능은 “표준” Ascii85 인코딩에서 지원되지 않습니다.

  *adobe*는 PostScript base-85 문자열 리터럴처럼 인코딩된 바이트 시퀀스를 `<~`와 `~>`로 둘러싸는지를 제어합니다. *adobe*가 참이면, 선행 `<~`는 선택적으로 받아들여지는 반면, 후행 `~>`는 *필수*이며, 발견되지 않으면 [`binascii.Error`](#binascii.Error "binascii.Error")가 발생합니다.

  *ignorechars*는 입력에서 무시할 문자들을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다. 공백 문자만 포함해야 합니다.

  *canonical*이 참이면, 규범적이지 않은 인코딩은 [`binascii.Error`](#binascii.Error "binascii.Error")로 거부됩니다. 여기서 “규범적(canonical)”은 [`b2a_ascii85()`](#binascii.b2a_ascii85 "binascii.b2a_ascii85")가 생성하는 인코딩을 의미합니다. 즉, 모두 0인 그룹에는 (`!!!!!`가 아니라) `z` 약어를 사용해야 하고, 부분적인 마지막 그룹은 인코더와 같은 채우기 숫자를 사용해야 합니다.

  유효하지 않은 Ascii85 데이터는 [`binascii.Error`](#binascii.Error "binascii.Error")를 발생시킵니다.

  버전 3.15에 추가.

**binascii.b2a_ascii85(*data*, */*, *, *foldspaces=False*, *wrapcol=0*, *pad=False*, *adobe=False*)**
  바이너리 데이터를 Ascii85 코딩의 포맷된 ASCII 문자 시퀀스로 변환합니다. 반환 값은 변환된 데이터입니다.

  *foldspaces*는 ‘btoa’ 가 지원하듯이 4개의 연속된 스페이스 (ASCII 0x20) 대신 특수한 짧은 시퀀스 ‘y’ 를 사용하는 선택적 플래그입니다. 이 기능은 “표준” Ascii85 인코딩에서 지원되지 않습니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol* 문자마다 그 뒤에 개행(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 개행을 삽입하지 않습니다.

  *pad*가 참이면, `btoa`가 하는 것처럼 입력의 끝에 적용된 0 채우기가 출력 인코딩에 완전히 유지되어, 정확히 5바이트의 배수인 출력을 생성합니다. 이는 데이터의 길이를 보존하지 않으므로, PDF에서 사용되는 표준 인코딩의 일부가 아닙니다.

  *adobe*는 PostScript base-85 문자열 리터럴처럼 인코딩된 바이트 시퀀스를 `<~`와 `~>`로 둘러싸는지를 제어합니다. PDF 문서의 ASCII85Decode 스트림은 `~>`로 *종료해야 하지만*, 선행 `<~`를 *사용해서는 안 됨*에 유의하십시오.

  버전 3.15에 추가.

**binascii.a2b_base85(*string*, */*, *, *alphabet=BASE85_ALPHABET*, *ignorechars=b''*, *canonical=False*)**
  Base85 데이터를 바이너리로 다시 변환하고 바이너리 데이터를 반환합니다. 한 번에 두 줄 이상을 전달할 수 있습니다.

  유효한 Base85 데이터는 Base85 알파벳의 문자를 다섯 개씩 묶은 그룹으로 포함합니다 (마지막 그룹은 예외로, 두 개에서 다섯 개의 문자를 가질 수 있습니다). 각 그룹은 `0`에서 `2 ** 32 - 1`까지(경계 포함) 범위의 32비트 바이너리 데이터를 인코딩합니다. 문자가 하나뿐인 마지막 그룹은 항상 인코딩 위반으로 거부됩니다.

  선택적 *alphabet*은 대체 알파벳을 지정하는 길이 85의 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체여야 합니다.

  *ignorechars*는 입력에서 무시할 문자들을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다.

  *canonical*이 참이면, 규범적이지 않은 인코딩은 [`binascii.Error`](#binascii.Error "binascii.Error")로 거부됩니다. 여기서 “규범적(canonical)”은 [`b2a_base85()`](#binascii.b2a_base85 "binascii.b2a_base85")가 생성하는 인코딩을 의미합니다. 즉, 부분적인 마지막 그룹은 인코더와 같은 채우기 숫자를 사용해야 합니다.

  유효하지 않은 Base85 데이터는 [`binascii.Error`](#binascii.Error "binascii.Error")를 발생시킵니다.

  버전 3.15에 추가.

**binascii.b2a_base85(*data*, */*, *, *alphabet=BASE85_ALPHABET*, *wrapcol=0*, *pad=False*)**
  바이너리 데이터를 Base85 코딩의 ASCII 문자 한 줄로 변환합니다. 반환 값은 변환된 줄입니다.

  선택적 *alphabet*은 대체 알파벳을 지정하는 길이 85의 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol* 문자마다 그 뒤에 개행(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 개행을 삽입하지 않습니다.

  *pad*가 참이면, 입력의 끝에 적용된 0 채우기가 출력에 유지되어 출력은 항상 5바이트의 배수가 되며, 따라서 디코딩할 때 데이터의 길이가 보존되지 않을 수 있습니다.

  버전 3.15에 추가.

**binascii.a2b_base32(*string*, */*, *, *padded=True*, *alphabet=BASE32_ALPHABET*, *ignorechars=b''*, *canonical=False*)**
  base32 데이터를 바이너리로 다시 변환하고 바이너리 데이터를 반환합니다.

  유효한 base32 데이터는 [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 지정된 base32 알파벳의 문자를 여덟 개씩 묶은 그룹으로 포함합니다 (필요하면, 마지막 그룹은 `=`로 여덟 문자가 되도록 채워집니다). 각 그룹은 `0`에서 `2 ** 40 - 1`까지(경계 포함) 범위의 40비트 바이너리 데이터를 인코딩합니다.

  참고

  이 함수는 (표준 base32에서 유효하지 않은) 소문자를 대문자로 매핑하지 않으며, [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)이 허용하는 것처럼 문맥에 따라 `0`을 `O`로, `1`을 `I`/`L`로 매핑하지도 않습니다.

  선택적 *alphabet*은 대체 알파벳을 지정하는 길이 32의 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체여야 합니다.

  *padded*가 참이면, base 32 알파벳 문자 8개로 이루어진 마지막 그룹은 ‘=’ 문자로 채워져야 합니다. *padded*가 거짓이면, ‘=’ 문자는 (*ignorechars*의 값에 따라) 알파벳이 아닌 다른 문자처럼 취급됩니다.

  *ignorechars*는 입력에서 무시할 문자들을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다. *ignorechars*에 채우기 문자 `'='`가 포함되어 있으면, 인코딩된 데이터의 끝 이전에 나타나는 채우기 문자와 초과 채우기 문자는 무시됩니다.

  *canonical*이 참이면, 마지막 그룹의 0이 아닌 채우기 비트는 [`binascii.Error`](#binascii.Error "binascii.Error")로 거부되며, [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html) 섹션 3.5에 정의된 규범적(canonical) 인코딩을 강제합니다.

  유효하지 않은 base32 데이터는 [`binascii.Error`](#binascii.Error "binascii.Error")를 발생시킵니다.

  버전 3.15에 추가.

**binascii.b2a_base32(*data*, */*, *, *padded=True*, *alphabet=BASE32_ALPHABET*, *wrapcol=0*)**
  바이너리 데이터를 [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 지정된 대로 base32 코딩의 ASCII 문자 한 줄로 변환합니다. 반환 값은 변환된 줄입니다.

  선택적 *alphabet*은 대체 알파벳을 지정하는 길이 32의 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다.

  *padded*가 참(기본값)이면, 인코딩된 데이터를 ‘=’ 문자로 채워 크기가 8의 배수가 되게 합니다. *padded*가 거짓이면, 채우기 문자를 추가하지 않습니다.

  *wrapcol*이 0이 아니면, 최대 *wrapcol* 문자마다 그 뒤에 개행(`b'\n'`) 문자를 삽입합니다. *wrapcol*이 0(기본값)이면, 개행을 삽입하지 않습니다.

  버전 3.15에 추가.

**binascii.a2b_qp(*data*, *header=False*)**
  quoted-printable data 블록을 바이너리로 역변환하고 바이너리 데이터를 반환합니다. 한 번에 한 줄 이상을 전달할 수 있습니다. 선택적 인자 *header*가 있고 참이면, 밑줄(underscore)은 스페이스로 디코딩됩니다.

**binascii.b2a_qp(*data*, *quotetabs=False*, *istext=True*, *header=False*)**
  바이너리 데이터를 quoted-printable 인코딩의 ASCII 문자 줄(들)로 변환합니다. 반환 값은 변환된 줄(들)입니다. 선택적 인자 *quotetabs*가 있고 참이면, 모든 탭과 스페이스가 인코딩됩니다. 선택적 인자 *istext*가 있고 참이면, 개행은 인코딩되지 않지만 후행 공백은 인코딩됩니다. 선택적 인자 *istext*가 있고 거짓이면, 개행 문자도 인코딩됩니다. 그렇지 않으면 줄 바꿈 변환이 바이너리 데이터 스트림을 손상할 수 있습니다. 선택적 인자 *header*가 있고 참이면, [**RFC 1522**](https://datatracker.ietf.org/doc/html/rfc1522.html)에 따라 스페이스가 밑줄로 인코딩됩니다.

**binascii.crc_hqx(*data*, *value*)**
  초기 CRC *value*로 시작하는, *data*의 16비트 CRC 값을 계산하고 결과를 반환합니다. 종종 0x1021로 표시되는, CRC-CCITT 다항식 *x*16 + *x*12 + *x*5 + 1을 사용합니다. 이 CRC는 binhex4 형식에서 사용됩니다.

**binascii.crc32(*data*[, *value*])**
  초기 CRC *value*로 시작하는, *data*의 부호 없는 32비트 체크섬인 CRC-32를 계산합니다. 기본 초기 CRC는 0입니다. 이 알고리즘은 ZIP 파일 체크섬과 일치합니다. 이 알고리즘은 체크섬 알고리즘으로 사용하도록 설계되었으므로, 일반 해시 알고리즘으로 사용하기에 적합하지 않습니다. 다음과 같이 사용하십시오:

  ```python
  print(binascii.crc32(b"hello world"))
  # 또는, 두 조각으로:
  crc = binascii.crc32(b"hello")
  crc = binascii.crc32(b" world", crc)
  print('crc32 = {:#010x}'.format(crc))
  ```

  버전 3.0에서 변경: 결과는 항상 부호 없는 값입니다.

**binascii.b2a_hex(*data*[, *sep*[, *bytes_per_sep=1*]])**

**binascii.hexlify(*data*[, *sep*[, *bytes_per_sep=1*]])**
  바이너리 *data*의 16진수 표현을 반환합니다. *data*의 모든 바이트는 해당 2자리 16진수 표현으로 변환됩니다. 따라서 반환된 바이트열 객체의 길이는 *data* 의 두 배입니다.

  비슷한 기능(하지만 텍스트 문자열을 반환하는)을 [`bytes.hex()`](../builtins/stdtypes.md#bytes.hex "bytes.hex") 메서드를 사용하여 편리하게 액세스할 수도 있습니다.

  *sep*이 지정되면, 단일 문자 문자열이나 바이트열 객체여야 합니다. *bytes_per_sep* 입력 바이트마다 출력에 삽입됩니다. 구분자 배치는 기본적으로 출력의 오른쪽 끝에서부터 계산됩니다. 왼쪽부터 계산하려면, 음수의 *bytes_per_sep* 값을 제공하십시오.

  ```python
  >>> import binascii
  >>> binascii.b2a_hex(b'\xb9\x01\xef')
  b'b901ef'
  >>> binascii.hexlify(b'\xb9\x01\xef', '-')
  b'b9-01-ef'
  >>> binascii.b2a_hex(b'\xb9\x01\xef', b'_', 2)
  b'b9_01ef'
  >>> binascii.b2a_hex(b'\xb9\x01\xef', b' ', -2)
  b'b901 ef'
  ```

  버전 3.8에서 변경: *sep*과 *bytes_per_sep* 매개 변수가 추가되었습니다.

**binascii.a2b_hex(*hexstr*, *, *ignorechars=b''*)**

**binascii.unhexlify(*hexstr*, *, *ignorechars=b''*)**
  16진수 문자열 *hexstr*로 표현된 바이너리 데이터를 반환합니다. 이 함수는 [`b2a_hex()`](#binascii.b2a_hex "binascii.b2a_hex")의 역함수입니다. *hexstr*는 짝수개의 16진수(대소문자 모두 가능합니다)를 포함해야 하며, 그렇지 않으면 [`Error`](#binascii.Error "binascii.Error") 예외가 발생합니다.

  *ignorechars*는 입력에서 무시할 문자들을 포함하는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다.

  비슷한 (하지만 공백에 대해 더 관대한) 기능을 [`bytes.fromhex()`](../builtins/stdtypes.md#bytes.fromhex "bytes.fromhex") 클래스 메서드를 사용하여 액세스할 수도 있습니다.

  버전 3.15에서 변경: *ignorechars* 매개변수가 추가되었습니다.

**exception binascii.Error**
  에러 시 발생하는 예외. 이들은 대개 프로그래밍 에러입니다.

**exception binascii.Incomplete**
  불완전한 데이터에서 발생하는 예외. 이들은 일반적으로 프로그래밍 에러가 아니지만, 조금 더 많은 데이터를 읽고 다시 시도하면 처리될 수 있습니다.

**binascii.BASE64_ALPHABET**
  [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 따른 Base 64 알파벳.

  버전 3.15에 추가.

**binascii.URLSAFE_BASE64_ALPHABET**
  [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 따른 “URL과 파일명에 안전한” Base 64 알파벳.

  버전 3.15에 추가.

**binascii.UU_ALPHABET**
  uuencoding 알파벳.

  버전 3.15에 추가.

**binascii.CRYPT_ALPHABET**
  *[crypt(3)](https://manpages.debian.org/crypt(3))* 루틴과 GEDCOM 형식에서 사용되는 Base 64 알파벳.

  버전 3.15에 추가.

**binascii.BINHEX_ALPHABET**
  클래식 Mac OS의 BinHex 4 (HQX)에서 사용되는 Base 64 알파벳.

  버전 3.15에 추가.

**binascii.BASE85_ALPHABET**
  Base85 알파벳.

  버전 3.15에 추가.

**binascii.ASCII85_ALPHABET**
  Ascii85 알파벳.

  버전 3.15에 추가.

**binascii.Z85_ALPHABET**
  [Z85](https://rfc.zeromq.org/spec/32/) 알파벳.

  버전 3.15에 추가.

**binascii.BASE32_ALPHABET**
  [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 따른 Base 32 알파벳.

  버전 3.15에 추가.

**binascii.BASE32HEX_ALPHABET**
  [**RFC 4648**](https://datatracker.ietf.org/doc/html/rfc4648.html)에 따른 “Extended Hex” Base 32 알파벳. 이 알파벳으로 인코딩된 데이터는 비트 단위 비교에서 정렬 순서를 유지합니다.

  버전 3.15에 추가.

더 보기

**모듈 [`base64`](base64.md#module-base64 "base64: RFC 4648: Base16, Base32, Base64 Data Encodings; Base85 and Ascii85")**
  RFC 호환 base64 스타일 인코딩으로, 베이스 16, 32, 64 및 85를 지원합니다.

**모듈 [`quopri`](quopri.md#module-quopri "quopri: Encode and decode files using the MIME quoted-printable encoding.")**
  MIME 전자 우편 메시지에 사용되는 quoted-printable 인코딩 지원.
