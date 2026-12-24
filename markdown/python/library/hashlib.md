<!-- 원문: https://docs.python.org/3.15/library/hashlib.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `hashlib` — 보안 해시와 메시지 요약

**소스 코드:** [Lib/hashlib.py](https://github.com/python/cpython/tree/3.15/Lib/hashlib.py)

---

이 모듈은 여러 다양한 해시 알고리즘에 대한 공통 인터페이스를 구현합니다. FIPS 보안 해시 알고리즘 SHA224, SHA256, SHA384, SHA512 ([FIPS 180-4 표준](https://csrc.nist.gov/pubs/fips/180-4/upd1/final)에서 정의됩니다), SHA-3 시리즈 ([FIPS 202 표준](https://csrc.nist.gov/pubs/fips/202/final)에서 정의됩니다)와 함께 레거시 알고리즘 SHA1 ([이전에 FIPS의 일부였습니다](https://csrc.nist.gov/news/2023/decision-to-revise-fips-180-4))과 MD5 알고리즘 (인터넷 [**RFC 1321**](https://datatracker.ietf.org/doc/html/rfc1321.html)에서 정의됩니다)이 포함됩니다.

참고

adler32나 crc32 해시 함수를 원한다면, [`zlib`](zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip.") 모듈에 있습니다.

## 해시 알고리즘

*해시(hash)*의 유형마다 이름이 지정된 생성자 메서드가 있습니다. 모두 같은 간단한 인터페이스를 갖는 해시 객체를 반환합니다. 예를 들어: SHA-256 해시 객체를 만들려면 [`sha256()`](#hashlib.sha256 "hashlib.sha256")을 사용하십시오. 이제 [`update`](#hashlib.hash.update "hashlib.hash.update") 메서드를 사용하여 이 객체에 [바이트열류 객체](../glossary.md#term-bytes-like-object)(보통 [`bytes`](../builtins/stdtypes.md#bytes "bytes"))를 공급할 수 있습니다. 언제든지 [`digest()`](#hashlib.hash.digest "hashlib.hash.digest")나 [`hexdigest()`](#hashlib.hash.hexdigest "hashlib.hash.hexdigest") 메서드를 사용하여 지금까지 공급된 데이터의 연결에 대한 *요약(digest)*을 요청할 수 있습니다.

다중 스레딩을 허용하기 위해, 생성자나 [`.update`](#hashlib.hash.update "hashlib.hash.update") 메서드에 한 번에 2047바이트보다 많은 데이터가 제공된 해시를 계산하는 동안 파이썬 [GIL](../glossary.md#term-GIL)이 해제됩니다.

이 모듈에 항상 존재하는 해시 알고리즘의 생성자는 [`md5()`](#hashlib.md5 "hashlib.md5"), [`sha1()`](#hashlib.sha1 "hashlib.sha1"), [`sha224()`](#hashlib.sha224 "hashlib.sha224"), [`sha256()`](#hashlib.sha256 "hashlib.sha256"), [`sha384()`](#hashlib.sha384 "hashlib.sha384"), [`sha512()`](#hashlib.sha512 "hashlib.sha512"), [`sha3_224()`](#hashlib.sha3_224 "hashlib.sha3_224"), [`sha3_256()`](#hashlib.sha3_256 "hashlib.sha3_256"), [`sha3_384()`](#hashlib.sha3_384 "hashlib.sha3_384"), [`sha3_512()`](#hashlib.sha3_512 "hashlib.sha3_512"), [`shake_128()`](#hashlib.shake_128 "hashlib.shake_128"), [`shake_256()`](#hashlib.shake_256 "hashlib.shake_256"), [`blake2b()`](#hashlib.blake2b "hashlib.blake2b") 및 [`blake2s()`](#hashlib.blake2s "hashlib.blake2s")입니다. 이들은 [`algorithms_guaranteed`](#hashlib.algorithms_guaranteed "hashlib.algorithms_guaranteed")에 해당합니다.

그럼에도 불구하고 드물게 “FIPS 준수” 파이썬 빌드나 OpenSSL의 “FIPS 모드”가 기본 공급자에서 일부 알고리즘을 제외하도록 구성된 경우와 같은 특이한 환경에서는 이들 중 일부가 없거나 차단될 수 있습니다. 사용할 수 없는 알고리즘의 생성자를 호출하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

파이썬 배포의 `hashlib`가 다른 알고리즘을 제공하는 OpenSSL 빌드에 링크되었으면 추가 알고리즘을 사용할 수도 있습니다. 다른 알고리즘은 모든 설치에서 *사용 가능함이 보장되지 않으며* [`new()`](#hashlib.new "hashlib.new")를 통해 이름으로만 액세스할 수 있습니다. [`algorithms_available`](#hashlib.algorithms_available "hashlib.algorithms_available")을 참조하세요.

경고

(MD5와 SHA1을 포함하는) 일부 알고리즘은 해시 충돌 약점(hash collision weaknesses)이 알려져 있습니다. [Attacks on cryptographic hash algorithms](https://en.wikipedia.org/wiki/Cryptographic_hash_function#Attacks_on_cryptographic_hash_algorithms)와 이 문서의 끝에 있는 [더 보기](#hashlib-seealso) 섹션을 참조하십시오.

버전 3.6에 추가: SHA3(Keccak)과 SHAKE 생성자 [`sha3_224()`](#hashlib.sha3_224 "hashlib.sha3_224"), [`sha3_256()`](#hashlib.sha3_256 "hashlib.sha3_256"), [`sha3_384()`](#hashlib.sha3_384 "hashlib.sha3_384"), [`sha3_512()`](#hashlib.sha3_512 "hashlib.sha3_512"), [`shake_128()`](#hashlib.shake_128 "hashlib.shake_128"), [`shake_256()`](#hashlib.shake_256 "hashlib.shake_256")이 추가되었습니다. [`blake2b()`](#hashlib.blake2b "hashlib.blake2b")와 [`blake2s()`](#hashlib.blake2s "hashlib.blake2s")가 추가되었습니다.

버전 3.9에서 변경: 모든 hashlib 생성자는 기본값이 `True`인 키워드 전용 인자 *usedforsecurity*를 취합니다. 값이 거짓이면 제한된 환경에서 안전하지 않고 차단된 해싱 알고리즘 사용을 허락합니다. `False`는 해싱 알고리즘이 보안 문맥에서 사용되지 않음을 나타냅니다, 예를 들어 암호화가 아닌 단방향 압축 함수로.

버전 3.9에서 변경: Hashlib는 이제 OpenSSL 에서 SHA3와 SHAKE를 제공하는 경우 이를 사용합니다.

버전 3.12에서 변경: 링크된 OpenSSL이 제공하지 않는 MD5, SHA1, SHA2 또는 SHA3 알고리즘에 대해서는 [HACL* project](https://github.com/hacl-star/hacl-star)의 검증된 구현으로 대체합니다.

Deprecated since version 3.15, will be removed in version 3.19: `_hashlib.new()`와 `_md5.md5()`처럼 해시 이름이 붙은 생성자의 문서화되지 않은 `string` 키워드 매개변수가 폐지되었습니다. 이전 버전과의 호환성을 최대화하려면 초기 데이터를 위치 인자로 전달하는 것을 선호하십시오.

## 사용법

바이트 문자열 `b"Nobody inspects the spammish repetition"`의 요약을 얻으려면 다음을 수행하십시오:

```python
>>> import hashlib
>>> m = hashlib.sha256()
>>> m.update(b"Nobody inspects")
>>> m.update(b" the spammish repetition")
>>> m.digest()
b'\x03\x1e\xdd}Ae\x15\x93\xc5\xfe\\\x00o\xa5u+7\xfd\xdf\xf7\xbcN\x84:\xa6\xaf\x0c\x95\x0fK\x94\x06'
>>> m.hexdigest()
'031edd7d41651593c5fe5c006fa5752b37fddff7bc4e843aa6af0c950f4b9406'
```

더 압축하면:

```python
>>> hashlib.sha256(b"Nobody inspects the spammish repetition").hexdigest()
'031edd7d41651593c5fe5c006fa5752b37fddff7bc4e843aa6af0c950f4b9406'
```

## 생성자

**hashlib.new(*name*, [*data*, ]*, *usedforsecurity=True*)**
  원하는 알고리즘의 문자열 *name*을 첫 번째 매개 변수로 취하는 일반 생성자입니다. 또한 위에 나열된 해시뿐만 아니라 OpenSSL 라이브러리가 제공할 수 있는 다른 알고리즘에 대한 액세스를 허용하기 위해 존재합니다.

알고리즘 이름으로 [`new()`](#hashlib.new "hashlib.new") 사용하기:

```python
>>> h = hashlib.new('sha256')
>>> h.update(b"Nobody inspects the spammish repetition")
>>> h.hexdigest()
'031edd7d41651593c5fe5c006fa5752b37fddff7bc4e843aa6af0c950f4b9406'
```

**hashlib.md5([*data*, ]*, *usedforsecurity=True*)**

**hashlib.sha1([*data*, ]*, *usedforsecurity=True*)**

**hashlib.sha224([*data*, ]*, *usedforsecurity=True*)**

**hashlib.sha256([*data*, ]*, *usedforsecurity=True*)**

**hashlib.sha384([*data*, ]*, *usedforsecurity=True*)**

**hashlib.sha512([*data*, ]*, *usedforsecurity=True*)**

**hashlib.sha3_224([*data*, ]*, *usedforsecurity=True*)**

**hashlib.sha3_256([*data*, ]*, *usedforsecurity=True*)**

**hashlib.sha3_384([*data*, ]*, *usedforsecurity=True*)**

**hashlib.sha3_512([*data*, ]*, *usedforsecurity=True*)**

이름 붙은 생성자는 알고리즘 이름을 [`new()`](#hashlib.new "hashlib.new")로 전달하는 것보다 빠릅니다.

## 어트리뷰트

hashlib는 다음과 같은 상수 모듈 어트리뷰트를 제공합니다:

**hashlib.algorithms_guaranteed**
  모든 플랫폼에서 이 모듈이 지원하도록 보장된 해시 알고리즘의 이름을 포함하는 집합. ‘md5’는 일부 업스트림 공급자가 이를 제외하는 이상한 “FIPS 호환” 파이썬 빌드를 제공하지만, 이 목록에 있음에 유의하십시오.

  버전 3.2에 추가.

**hashlib.algorithms_available**
  실행 중인 파이썬 인터프리터에서 사용 가능한 해시 알고리즘의 이름이 포함된 집합. 이 이름들은 [`new()`](#hashlib.new "hashlib.new")에 전달될 때 인식됩니다. [`algorithms_guaranteed`](#hashlib.algorithms_guaranteed "hashlib.algorithms_guaranteed")는 항상 부분 집합입니다. 이 집합에서 같은 알고리즘이 다른 이름으로 여러 번 나타날 수 있습니다 (OpenSSL 덕분입니다).

  버전 3.2에 추가.

## 해시 객체

다음 값은 생성자가 반환한 해시 객체의 상수 어트리뷰트로 제공됩니다:

**hash.digest_size**
  결과 해시의 바이트 단위의 크기.

**hash.block_size**
  해시 알고리즘의 바이트 단위의 내부 블록 크기.

해시 객체에는 다음과 같은 어트리뷰트가 있습니다:

**hash.name**
  이 해시의 규범적 이름, 항상 소문자이며 항상 이 유형의 다른 해시를 만들기 위한 [`new()`](#hashlib.new "hashlib.new")에 대한 매개 변수로 적합합니다.

  버전 3.4에서 변경: name 어트리뷰트는 처음부터 CPython에 존재했지만, 파이썬 3.4 이전에는 공식적으로 지정되지 않아서, 일부 플랫폼에는 존재하지 않을 수 있습니다.

해시 객체에는 다음과 같은 메서드가 있습니다:

**hash.update(*data*)**
  [바이트열류 객체](../glossary.md#term-bytes-like-object)로 해시 객체를 갱신합니다. 반복되는 호출은 모든 인자를 이어붙인 단일 호출과 동등합니다: `m.update(a); m.update(b)`는 `m.update(a+b)`와 동등합니다.

**hash.digest()**
  지금까지 [`update()`](#hashlib.hash.update "hashlib.hash.update") 메서드에 전달된 데이터의 요약을 반환합니다. 이것은 [`digest_size`](#hashlib.hash.digest_size "hashlib.hash.digest_size") 크기의 바이트열 객체이며 0에서 255까지의 전체 범위에 있는 바이트를 포함할 수 있습니다.

**hash.hexdigest()**
  [`digest()`](#hashlib.hash.digest "hashlib.hash.digest")와 유사하지만, 요약은 16진수 숫자만 포함하는 두 배 길이의 문자열 객체로 반환됩니다. 전자 메일이나 기타 바이너리가 아닌 환경에서 값을 안전하게 교환하는 데 사용할 수 있습니다.

**hash.copy()**
  해시 객체의 사본(“복제본”)을 반환합니다. 이것은 공통된 초기 부분 문자열을 공유하는 데이터의 요약을 효율적으로 계산하는 데 사용될 수 있습니다.

## SHAKE 가변 길이 요약

**hashlib.shake_128([*data*, ]*, *usedforsecurity=True*)**

**hashlib.shake_256([*data*, ]*, *usedforsecurity=True*)**

[`shake_128()`](#hashlib.shake_128 "hashlib.shake_128")과 [`shake_256()`](#hashlib.shake_256 "hashlib.shake_256") 알고리즘은 length_in_bits//2 (최대 128이나 256) 비트의 보안성으로 가변 길이 요약을 제공합니다. 따라서 digest 메서드에는 길이(length)가 필요합니다. 최대 길이는 SHAKE 알고리즘에 의해 제한되지 않습니다.

**shake.digest(*length*)**
  지금까지 [`update()`](#hashlib.hash.update "hashlib.hash.update") 메서드에 전달된 데이터의 요약을 반환합니다. 이것은 *length* 크기의 바이트열 객체이며 0에서 255까지의 전체 범위에 있는 바이트를 포함할 수 있습니다.

**shake.hexdigest(*length*)**
  [`digest()`](#hashlib.shake.digest "hashlib.shake.digest")와 유사하지만, 요약은 16진수 숫자만 포함하는 두 배 길이의 문자열 객체로 반환됩니다. 전자 메일이나 기타 바이너리가 아닌 환경에서 값을 교환하는 데 사용할 수 있습니다.

사용 예:

```python
>>> h = hashlib.shake_256(b'Nobody inspects the spammish repetition')
>>> h.hexdigest(20)
'44709d6fcb83d92a76dcb0b668c98e1b1d3dafe7'
```

## 파일 해싱

hashlib 모듈은 파일이나 파일류 객체의 효율적인 해싱을 위한 도우미 함수를 제공합니다.

**hashlib.file_digest(*fileobj*, *digest*, */*)**
  파일 객체의 내용으로 갱신된 다이제스트 객체를 반환합니다.

  *fileobj*는 바이너리 모드로 읽기 위해 열린 파일류 객체여야 합니다. 내장 [`open()`](../builtins/functions.md#open "open")의 파일 객체, [`BytesIO`](io.md#io.BytesIO "io.BytesIO") 인스턴스, [`socket.socket.makefile()`](socket.md#socket.socket.makefile "socket.socket.makefile")의 SocketIO 객체 및 유사한 것을 받아들입니다. *fileobj*는 블로킹 모드로 열어야 하며, 그렇지 않으면 [`BlockingIOError`](../builtins/exceptions.md#BlockingIOError "BlockingIOError")가 발생할 수 있습니다.

  이 함수는 파이썬의 I/O를 우회하고 [`fileno()`](io.md#io.IOBase.fileno "io.IOBase.fileno")의 파일 기술자를 직접 사용할 수 있습니다. 이 함수가 반환되거나 예외를 발생시킨 후에 *fileobj*는 알 수 없는 상태에 있다고 가정해야 합니다. *fileobj*를 닫는 것은 호출자의 책임입니다.

  *digest*는 *str*로 된 해시 알고리즘 이름, 해시 생성자 또는 해시 객체를 반환하는 콜러블이어야 합니다.

  예제:

  ```python
  >>> import io, hashlib, hmac
  >>> with open("library/hashlib.rst", "rb") as f:
  ...     digest = hashlib.file_digest(f, "sha256")
  ...
  >>> digest.hexdigest()
  '...'
  ```

  ```python
  >>> buf = io.BytesIO(b"somedata")
  >>> mac1 = hmac.HMAC(b"key", digestmod=hashlib.sha512)
  >>> digest = hashlib.file_digest(buf, lambda: mac1)
  ```

  ```python
  >>> digest is mac1
  True
  >>> mac2 = hmac.HMAC(b"key", b"somedata", digestmod=hashlib.sha512)
  >>> mac1.digest() == mac2.digest()
  True
  ```

  버전 3.11에 추가.

  버전 3.14에서 변경: 이제 파일이 비 블로킹 모드로 열려 있으면 [`BlockingIOError`](../builtins/exceptions.md#BlockingIOError "BlockingIOError")를 발생시킵니다. 이전에는, 가짜 널 바이트가 다이제스트에 추가되었습니다.

## 키 파생

키 파생(key derivation)과 키 확장(key stretching) 알고리즘은 안전한 암호 해싱을 위해 설계되었습니다. `sha1(password)`와 같은 순진한 알고리즘은 무차별 대입 공격에 내성이 없습니다. 올바른 암호 해싱 함수는 조정할 수 있고, 느리고, [솔트(salt)](https://en.wikipedia.org/wiki/Salt_%28cryptography%29)를 포함해야 합니다.

**hashlib.pbkdf2_hmac(*hash_name*, *password*, *salt*, *iterations*, *dklen=None*)**
  이 함수는 PKCS#5 암호 기반 키 파생 함수 2를 제공합니다. 의사 난수 함수로 HMAC을 사용합니다.

  문자열 *hash_name*은 원하는 HMAC을 위한 해시 요약 알고리즘의 이름입니다, 예를 들어 ‘sha1’이나 ‘sha256’. *password*와 *salt*는 바이트 버퍼로 해석됩니다. 응용 프로그램과 라이브러리는 *password*를 적당한 길이(예를 들어 1024)로 제한해야 합니다. *salt*는 적절한 소스(예를 들어 [`os.urandom()`](os.md#os.urandom "os.urandom"))로부터 온 약 16이나 그 이상의 바이트여야 합니다.

  *iterations*의 수는 해시 알고리즘과 컴퓨팅 성능에 따라 선택해야 합니다. 2022년 현재, SHA-256의 경우 수십만 번의 반복이 권장됩니다. 여러분의 응용 프로그램에 가장 적합한 것을 선택하는 이유와 방법에 대한 근거는 [NIST-SP-800-132](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-132.pdf)의 *Appendix A.2.2*를 읽으십시오. [stackexchange pbkdf2 반복 질문](https://security.stackexchange.com/questions/3959/recommended-of-iterations-when-using-pbkdf2-sha256/)에 대한 답변이 자세히 설명합니다.

  *dklen*은 파생 키의 바이트 수로 표현한 길이입니다. *dklen*이 `None`이면 해시 알고리즘 *hash_name*의 요약 크기가 사용됩니다, 예를 들어 SHA-512의 경우 64.

  ```python
  >>> from hashlib import pbkdf2_hmac
  >>> our_app_iters = 500_000  # Application specific, read above.
  >>> dk = pbkdf2_hmac('sha256', b'password', b'bad salt' * 2, our_app_iters)
  >>> dk.hex()
  '15530bba69924174860db778f2c6f8104d3aaf9d26241840c8c4a641c8d000a9'
  ```

  이 함수는 파이썬이 OpenSSL로 컴파일된 경우에만 사용할 수 있습니다.

  버전 3.4에 추가.

  버전 3.12에서 변경: 이 함수는 이제 파이썬이 OpenSSL로 빌드된 경우에만 사용할 수 있습니다. 느린 순수 파이썬 구현은 제거되었습니다.

**hashlib.scrypt(*password*, *, *salt*, *n*, *r*, *p*, *maxmem=0*, *dklen=64*)**
  이 함수는 [**RFC 7914**](https://datatracker.ietf.org/doc/html/rfc7914.html)에 정의된 대로 scrypt 암호 기반 키 파생 함수를 제공합니다.

  *password*와 *salt*는 [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다. 응용 프로그램과 라이브러리는 *password*를 적당한 길이(예를 들어 1024)로 제한해야 합니다. *salt*는 적절한 소스(예를 들어 [`os.urandom()`](os.md#os.urandom "os.urandom"))로부터 온 약 16이나 그 이상의 바이트여야 합니다.

  *n*은 CPU/ 메모리 비용 계수, *r*은 블록 크기, *p*는 병렬화 계수이고 *maxmem*은 메모리를 제한합니다 (OpenSSL 1.1.0의 기본값은 32 MiB 입니다). *dklen*은 파생 키의 바이트 수로 표현한 길이입니다.

  버전 3.6에 추가.

## BLAKE2

[BLAKE2](https://www.blake2.net)는 [**RFC 7693**](https://datatracker.ietf.org/doc/html/rfc7693.html)에 정의된 암호화 해시 함수로, 두 가지 방식으로 제공됩니다:

- **BLAKE2b**, 64비트 플랫폼에 최적화되어 있으며 1에서 64바이트 사이의 모든 크기의 요약을 생성합니다,
- **BLAKE2s**, 8비트에서 32비트 플랫폼에 최적화되어 있으며 1에서 32바이트 사이의 모든 크기의 요약을 생성합니다.

BLAKE2는 **키 모드(keyed mode)** ([HMAC](https://en.wikipedia.org/wiki/Hash-based_message_authentication_code)의 더 빠르고 간단한 대체), **솔트 해싱(salted hashing)**, **개인화(personalization)** 및 **트리 해싱(tree hashing)**을 지원합니다.

이 모듈의 해시 객체는 표준 라이브러리의 `hashlib` 객체의 API를 따릅니다.

### 해시 객체 만들기

생성자 함수를 호출하여 새 해시 객체를 만듭니다:

**hashlib.blake2b(*data=b''*, *, *digest_size=64*, *key=b''*, *salt=b''*, *person=b''*, *fanout=1*, *depth=1*, *leaf_size=0*, *node_offset=0*, *node_depth=0*, *inner_size=0*, *last_node=False*, *usedforsecurity=True*)**

**hashlib.blake2s(*data=b''*, *, *digest_size=32*, *key=b''*, *salt=b''*, *person=b''*, *fanout=1*, *depth=1*, *leaf_size=0*, *node_offset=0*, *node_depth=0*, *inner_size=0*, *last_node=False*, *usedforsecurity=True*)**

이 함수는 BLAKE2b나 BLAKE2s를 계산하기위한 해당 해시 객체를 반환합니다. 선택적으로 다음과 같은 일반 매개 변수를 취합니다:

- *data*: 해시 할 초기 데이터 청크, [바이트열류 객체](../glossary.md#term-bytes-like-object)여야 합니다. 위치 인자로만 전달될 수 있습니다.
- *digest_size*: 바이트 단위의 출력 요약 크기.
- *key*: 키 해싱을 위한 키 (BLAKE2b의 경우 최대 64바이트, BLAKE2s의 경우 최대 32바이트).
- *salt*: 무작위 해싱을 위한 솔트 (BLAKE2b의 경우 최대 16바이트, BLAKE2s의 경우 최대 8바이트).
- *person*: 개인화 문자열 (BLAKE2b의 경우 최대 16바이트, BLAKE2s의 경우 최대 8바이트).

다음 표는 일반 매개 변수의 제한(바이트 단위)을 보여줍니다:

| 해시 | digest_size | len(key) | len(salt) | len(person) |
| --- | --- | --- | --- | --- |
| BLAKE2b | 64 | 64 | 16 | 16 |
| BLAKE2s | 32 | 32 | 8 | 8 |

참고

BLAKE2 명세는 솔트와 개인화 매개 변수에 대해 상수 길이를 정의하지만, 편의상, 이 구현에서는 지정된 길이까지 모든 크기의 바이트 문자열을 받아들입니다. 매개 변수의 길이가 지정된 길이보다 작으면, 0으로 채워지므로, 예를 들어 `b'salt'`와 `b'salt\x00'`은 같은 값입니다. (*key*의 경우에는 해당하지 않습니다.)

이 크기는 아래 설명된 모듈 [상수](#constants)로 제공됩니다.

생성자 함수는 다음 트리 해싱 매개 변수도 받아들입니다:

- *fanout*: 팬아웃 (0에서 255, 무제한이면 0, 순차적 모드(sequential mode)이면 1).
- *depth*: 트리의 최대 깊이 (1에서 255, 무제한이면 255, 순차적 모드이면 1).
- *leaf_size*: 리프의 최대 바이트 길이 (0에서 `2**32-1`, 무제한이거나 순차적 모드이면 0).
- *node_offset*: 노드 오프셋 (BLAKE2b의 경우 0에서 `2**64-1`, BLAKE2s의 경우 0에서 `2**48-1`, 첫 번째, 가장 왼쪽, 리프 또는 순차적 모드이면 0).
- *node_depth*: 노드 깊이 (0에서 255, 리프나 순차적 모드이면 0).
- *inner_size*: 내부 요약 크기 (BLAKE2b의 경우 0에서 64, BLAKE2s의 경우 0에서 32, 순차적 모드이면 0).
- *last_node*: 처리된 노드가 마지막 노드인지를 나타내는 불리언 (순차적 모드이면 `False`).

![트리 모드 매개변수에 대한 설명.](../../../python/_images/hashlib-blake2-tree.png)

트리 해싱에 대한 포괄적인 리뷰는 [BLAKE2 명세](https://www.blake2.net/blake2_20130129.pdf)의 섹션 2.10을 참조하십시오.

### 상수

**blake2b.SALT_SIZE**

**blake2s.SALT_SIZE**

솔트 길이 (생성자가 허용하는 최대 길이).

**blake2b.PERSON_SIZE**

**blake2s.PERSON_SIZE**

개인화 문자열 길이 (생성자가 허용하는 최대 길이).

**blake2b.MAX_KEY_SIZE**

**blake2s.MAX_KEY_SIZE**

최대 키 크기.

**blake2b.MAX_DIGEST_SIZE**

**blake2s.MAX_DIGEST_SIZE**

해시 함수가 출력할 수 있는 최대 요약 크기.

### 예

#### 간단한 해싱

어떤 데이터의 해시를 계산하려면, 먼저 적절한 생성자 함수([`blake2b()`](#hashlib.blake2b "hashlib.blake2b")나 [`blake2s()`](#hashlib.blake2s "hashlib.blake2s"))를 호출하여 해시 객체를 생성한 다음, 객체에서 [`update()`](#hashlib.hash.update "hashlib.hash.update")를 호출하여 데이터로 갱신하고, 마지막으로 [`digest()`](#hashlib.hash.digest "hashlib.hash.digest")(또는 16진수 인코딩 문자열의 경우 [`hexdigest()`](#hashlib.hash.hexdigest "hashlib.hash.hexdigest"))를 호출하여 객체에서 요약을 가져와야 합니다.

```python
>>> from hashlib import blake2b
>>> h = blake2b()
>>> h.update(b'Hello world')
>>> h.hexdigest()
'6ff843ba685842aa82031d3f53c48b66326df7639a63d128974c5c14f31a0f33343a8c65551134ed1ae0f2b0dd2bb495dc81039e3eeb0aa1bb0388bbeac29183'
```

줄여서, 첫 번째 데이터 청크를 위치 인자로 생성자에 전달하여 직접 갱신할 수 있습니다:

```python
>>> from hashlib import blake2b
>>> blake2b(b'Hello world').hexdigest()
'6ff843ba685842aa82031d3f53c48b66326df7639a63d128974c5c14f31a0f33343a8c65551134ed1ae0f2b0dd2bb495dc81039e3eeb0aa1bb0388bbeac29183'
```

해시를 반복적으로 갱신하는 데 필요한 만큼 [`hash.update()`](#hashlib.hash.update "hashlib.hash.update")를 호출할 수 있습니다:

```python
>>> from hashlib import blake2b
>>> items = [b'Hello', b' ', b'world']
>>> h = blake2b()
>>> for item in items:
...     h.update(item)
...
>>> h.hexdigest()
'6ff843ba685842aa82031d3f53c48b66326df7639a63d128974c5c14f31a0f33343a8c65551134ed1ae0f2b0dd2bb495dc81039e3eeb0aa1bb0388bbeac29183'
```

#### 다른 요약 크기 사용하기

BLAKE2는 BLAKE2b의 경우 최대 64바이트, BLAKE2s의 경우 최대 32바이트까지 요약 크기를 구성할 수 있습니다. 예를 들어, 출력 크기를 변경하지 않고 SHA-1을 BLAKE2b로 바꾸려면, BLAKE2b에 20바이트 요약을 생성하도록 지시할 수 있습니다:

```python
>>> from hashlib import blake2b
>>> h = blake2b(digest_size=20)
>>> h.update(b'Replacing SHA1 with the more secure function')
>>> h.hexdigest()
'd24f26cf8de66472d58d4e1b1774b4c9158b1f4c'
>>> h.digest_size
20
>>> len(h.digest())
20
```

요약 크기가 다른 해시 객체의 출력은 완전히 다릅니다 (짧은 해시는 긴 해시의 접두사가 *아닙니다*); BLAKE2b와 BLAKE2s는 출력 길이가 같더라도 다른 출력을 생성합니다:

```python
>>> from hashlib import blake2b, blake2s
>>> blake2b(digest_size=10).hexdigest()
'6fa1d8fcfd719046d762'
>>> blake2b(digest_size=11).hexdigest()
'eb6ec15daf9546254f0809'
>>> blake2s(digest_size=10).hexdigest()
'1bf21a98c78a1c376ae9'
>>> blake2s(digest_size=11).hexdigest()
'567004bf96e4a25773ebf4'
```

#### 키 해싱

키 해싱(keyed hashing)은 [해시 기반 메시지 인증 코드(HMAC - Hash-based message authentication code)](https://en.wikipedia.org/wiki/HMAC)을 더 빠르고 간단하게 대체하는 인증에 사용할 수 있습니다. BLAKE2는 BLAKE에서 상속된 비구별성(indifferentiability) 속성 덕분에 접두사-MAC 모드에서 안전하게 사용할 수 있습니다.

이 예는 키 `b'pseudorandom key'`로 메시지 `b'message data'`에 대한 (16진 인코딩된) 128비트 인증 코드를 얻는 방법을 보여줍니다:

```python
>>> from hashlib import blake2b
>>> h = blake2b(key=b'pseudorandom key', digest_size=16)
>>> h.update(b'message data')
>>> h.hexdigest()
'3d363ff7401e02026f4a4687d4863ced'
```

실용적인 예로, 웹 응용 프로그램은 사용자에게 전송된 쿠키에 대칭적으로 서명한 후 나중에 변조되지 않았는지 확인할 수 있습니다:

```python
>>> from hashlib import blake2b
>>> from hmac import compare_digest
>>>
>>> SECRET_KEY = b'pseudorandomly generated server secret key'
>>> AUTH_SIZE = 16
>>>
>>> def sign(cookie):
...     h = blake2b(digest_size=AUTH_SIZE, key=SECRET_KEY)
...     h.update(cookie)
...     return h.hexdigest().encode('utf-8')
>>>
>>> def verify(cookie, sig):
...     good_sig = sign(cookie)
...     return compare_digest(good_sig, sig)
>>>
>>> cookie = b'user-alice'
>>> sig = sign(cookie)
>>> print("{0},{1}".format(cookie.decode('utf-8'), sig))
user-alice,b'43b3c982cf697e0c5ab22172d1ca7421'
>>> verify(cookie, sig)
True
>>> verify(b'user-bob', sig)
False
>>> verify(cookie, b'0102030405060708090a0b0c0d0e0f00')
False
```

네이티브 키 해싱 모드가 있더라도, 물론 BLAKE2를 [`hmac`](hmac.md#module-hmac "hmac: Keyed-Hashing for Message Authentication (HMAC) implementation") 모듈을 사용하여 HMAC 구성에 사용할 수 있습니다:

```python
>>> import hmac, hashlib
>>> m = hmac.new(b'secret key', digestmod=hashlib.blake2s)
>>> m.update(b'message')
>>> m.hexdigest()
'e3c8102868d28b5ff85fc35dda07329970d1a01e273c37481326fe0c861c8142'
```

#### 무작위 해싱

*salt* 매개 변수를 설정하면 해시 함수에 무작위화를 도입할 수 있습니다. 무작위 해싱은 디지털 서명에 사용된 해시 함수에 대한 충돌 공격(collision attacks)을 방지하는 데 유용합니다.

> 무작위 해싱은 한 당사자(메시지 준비자)가 두 번째 당사자(메시지 서명자)가 서명할 메시지의 전부나 일부를 생성하는 상황을 위해 설계되었습니다. 메시지 준비자가 암호화 해시 함수 충돌(즉, 같은 해시값을 생성하는 두 메시지)을 찾을 수 있으면, 같은 해시값과 디지털 서명을 생성하는 의미 있는 메시지 버전을 준비할 수 있지만, 결과는 다릅니다 (예를 들어, 계정으로 $10 대신에 $1,000,000을 이체하는 행위). 암호화 해시 함수는 주요 목표로 충돌 내성을 갖도록 설계되었지만, 현재 암호화 해시 함수 공격에 대한 집중으로 인해 주어진 암호화 해시 함수가 예상보다 적은 충돌 내성을 제공할 수 있습니다. 무작위 해싱은 준비자가 디지털 서명 생성 프로세스 동안 궁극적으로 같은 해시값을 산출하는 두 개 이상의 메시지를 생성할 가능성을 줄여서, 서명자에게 추가적인 보호를 제공합니다 – 설사 해시 함수의 충돌을 찾는 것이 실용적이더라도. 그러나, 무작위 해싱을 사용하면 메시지의 모든 부분을 서명자가 준비할 때 디지털 서명이 제공하는 보안의 양을 줄일 수 있습니다.
>
> ([NIST SP-800-106 “Randomized Hashing for Digital Signatures”](https://csrc.nist.gov/pubs/sp/800/106/final))

BLAKE2에서 솔트는 각 압축 함수에 대한 입력이 아니라 초기화 중에 해시 함수에 대한 일회성 입력으로 처리됩니다.

경고

BLAKE2나 SHA-256과 같은 기타 범용 암호화 해시 함수를 사용하는 *솔트 해싱(salted hashing)*(또는 그냥 해싱)은 암호(password) 해싱에 적합하지 않습니다. 자세한 정보는 [BLAKE2 FAQ](https://www.blake2.net/#qa)를 참조하십시오.

```python
>>> import os
>>> from hashlib import blake2b
>>> msg = b'some message'
>>> # Calculate the first hash with a random salt.
>>> salt1 = os.urandom(blake2b.SALT_SIZE)
>>> h1 = blake2b(salt=salt1)
>>> h1.update(msg)
>>> # Calculate the second hash with a different random salt.
>>> salt2 = os.urandom(blake2b.SALT_SIZE)
>>> h2 = blake2b(salt=salt2)
>>> h2.update(msg)
>>> # The digests are different.
>>> h1.digest() != h2.digest()
True
```

#### 개인화

때로는 해시 함수가 다른 목적으로 같은 입력에 대해 다른 요약을 생성하도록 강제하는 것이 유용합니다. Skein 해시 함수의 저자를 인용합니다:

> 모든 응용 프로그램 설계자는 이렇게 하는 것을 진지하게 고려하도록 권장합니다; 우리는 유사하거나 관련된 데이터에 대해 두 해시 계산이 수행되었기 때문에, 프로토콜의 한 부분에서 계산된 해시가 완전히 다른 부분에서 사용될 수 있는 프로토콜을 많이 보았으며, 공격자는 응용 프로그램이 해시 입력을 갖게 만들도록 강제할 수 있습니다. 프로토콜에 사용된 각 해시 함수를 개인화하면 이러한 유형의 공격이 중단됩니다.
>
> ([The Skein Hash Function Family](https://www.schneier.com/wp-content/uploads/2016/02/skein.pdf),
> p. 21)

BLAKE2는 바이트열을 *person* 인자에 전달하여 개인화할 수 있습니다:

```python
>>> from hashlib import blake2b
>>> FILES_HASH_PERSON = b'MyApp Files Hash'
>>> BLOCK_HASH_PERSON = b'MyApp Block Hash'
>>> h = blake2b(digest_size=32, person=FILES_HASH_PERSON)
>>> h.update(b'the same content')
>>> h.hexdigest()
'20d9cd024d4fb086aae819a1432dd2466de12947831b75c5a30cf2676095d3b4'
>>> h = blake2b(digest_size=32, person=BLOCK_HASH_PERSON)
>>> h.update(b'the same content')
>>> h.hexdigest()
'cf68fb5761b9c44e7878bfb2c4c9aea52264a80b75005e65619778de59f383a3'
```

키 모드와 함께 개인화를 사용하여, 한 키에서 다른 키들을 파생시킬 수도 있습니다.

```python
>>> from hashlib import blake2s
>>> from base64 import b64decode, b64encode
>>> orig_key = b64decode(b'Rm5EPJai72qcK3RGBpW3vPNfZy5OZothY+kHY6h21KM=')
>>> enc_key = blake2s(key=orig_key, person=b'kEncrypt').digest()
>>> mac_key = blake2s(key=orig_key, person=b'kMAC').digest()
>>> print(b64encode(enc_key).decode('utf-8'))
rbPb15S/Z9t+agffno5wuhB77VbRi6F9Iv2qIxU7WHw=
>>> print(b64encode(mac_key).decode('utf-8'))
G9GtHFE1YluXY1zWPlYk1e/nWfu0WSEb0KRcjhDeP/o=
```

#### 트리 모드

다음은 두 개의 리프 노드를 갖는 최소 트리를 해싱하는 예입니다:

```python
10
 /  \
00  01
```

이 예는 64바이트 내부 요약을 사용하고, 32바이트 최종 요약을 반환합니다:

```python
>>> from hashlib import blake2b
>>>
>>> FANOUT = 2
>>> DEPTH = 2
>>> LEAF_SIZE = 4096
>>> INNER_SIZE = 64
>>>
>>> buf = bytearray(6000)
>>>
>>> # 왼쪽 리프
... h00 = blake2b(buf[0:LEAF_SIZE], fanout=FANOUT, depth=DEPTH,
...               leaf_size=LEAF_SIZE, inner_size=INNER_SIZE,
...               node_offset=0, node_depth=0, last_node=False)
>>> # 오른쪽 리프
... h01 = blake2b(buf[LEAF_SIZE:], fanout=FANOUT, depth=DEPTH,
...               leaf_size=LEAF_SIZE, inner_size=INNER_SIZE,
...               node_offset=1, node_depth=0, last_node=True)
>>> # 루트 노드
... h10 = blake2b(digest_size=32, fanout=FANOUT, depth=DEPTH,
...               leaf_size=LEAF_SIZE, inner_size=INNER_SIZE,
...               node_offset=0, node_depth=1, last_node=True)
>>> h10.update(h00.digest())
>>> h10.update(h01.digest())
>>> h10.hexdigest()
'3ad2a9b37c6070e374c7a8c508fe20ca86b6ed54e286e93a0318e95e881db5aa'
```

### 크레딧

[BLAKE2](https://www.blake2.net)는 *Jean-Philippe Aumasson*, *Luca Henzen*, *Willi Meier* 및 *Raphael C.-W. Phan*이 만든 [SHA-3](https://en.wikipedia.org/wiki/Secure_Hash_Algorithms) 파이널리스트 [BLAKE](https://web.archive.org/web/20200918190133/https://131002.net/blake/)를 기반으로 *Jean-Philippe Aumasson*, *Samuel Neves*, *Zooko Wilcox-O’Hearn* 및 *Christian Winnerlein*이 설계했습니다.

*Daniel J. Bernstein*이 설계한 [ChaCha](https://cr.yp.to/chacha.html) 암호(cipher)의 핵심 알고리즘을 사용합니다.

표준 라이브러리 구현은 [pyblake2](https://pythonhosted.org/pyblake2/) 모듈에 기반합니다. 이것은 *Samuel Neves*가 작성한 C 구현을 기반으로 *Dmitry Chestnykh*가 작성했습니다. 이 설명서는 [pyblake2](https://pythonhosted.org/pyblake2/)에서 복사했으며 *Dmitry Chestnykh*가 작성했습니다.

C 코드는 *Christian Heimes*가 파이썬 용으로 부분적으로 재작성했습니다.

다음 공개 도메인 기부는 C 해시 함수 구현, 확장 코드 및 이 설명서 모두에 적용됩니다:

> 법률에 따라 가능한 범위 내에서, 저자(들)는 이 소프트웨어에 대한 모든 저작권과 관련되고 둘러싼 권리를 전 세계 공개 도메인에 기부했습니다. 이 소프트웨어는 보증 없이 배포됩니다.
>
> 이 소프트웨어와 함께 CC0 Public Domain Dedication의 사본을 받았어야 합니다. 그렇지 않으면, <https://creativecommons.org/publicdomain/zero/1.0/> 을 참조하십시오.

다음과 같은 사람들은 Creative Commons Public Domain Dedication 1.0 Universal에 따라 개발을 돕거나 프로젝트와 공개 도메인에 변경에 기여했습니다:

- *Alexandr Sokolovskiy*

더 보기

**모듈 [`hmac`](hmac.md#module-hmac "hmac: Keyed-Hashing for Message Authentication (HMAC) implementation")**
  해시를 사용하여 메시지 인증 코드를 생성하는 모듈.

**모듈 [`base64`](base64.md#module-base64 "base64: RFC 4648: Base16, Base32, Base64 Data Encodings; Base85 and Ascii85")**
  바이너리가 아닌 환경을 위해 바이너리 해시를 인코딩하는 다른 방법.

**<https://nvlpubs.nist.gov/nistpubs/fips/nist.fips.180-4.pdf>**
  Secure Hash Algorithms에 관한 FIPS 180-4 발행물.

**<https://csrc.nist.gov/pubs/fips/202/final>**
  SHA-3 표준에 관한 FIPS 202 발행물.

**<https://www.blake2.net/>**
  공식 BLAKE2 웹 사이트.

**<https://en.wikipedia.org/wiki/Cryptographic_hash_function>**
  어떤 알고리즘에 알려진 문제가 있고 그것이 사용에 어떤 의미가 있는지에 대한 정보가 포함된 위키피디아 기사.

**<https://www.ietf.org/rfc/rfc8018.txt>**
  PKCS #5: Password-Based Cryptography Specification Version 2.1

**<https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-132.pdf>**
  NIST Recommendation for Password-Based Key Derivation.
