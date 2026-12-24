<!-- 원문: https://docs.python.org/3.15/library/secrets.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `secrets` — 비밀 관리를 위한 안전한 난수 생성

버전 3.6에 추가.

**소스 코드:** [Lib/secrets.py](https://github.com/python/cpython/tree/3.15/Lib/secrets.py)

---

`secrets` 모듈은 비밀번호, 계정 인증, 보안 토큰 및 관련 비밀과 같은 데이터를 관리하는 데 적합한 암호학적으로 강력한 난수를 생성하는 데 사용됩니다.

특히, 보안이나 암호화가 아니라 모델링과 시뮬레이션을 위해 설계된 [`random`](random.md#module-random "random: Generate pseudo-random numbers with various common distributions.") 모듈의 기본 의사 난수 생성기보다 `secrets`를 우선하여 사용해야 합니다.

더 보기

[**PEP 506**](https://peps.python.org/pep-0506/)

## 난수

`secrets` 모듈은 운영 체제가 제공하는 가장 안전한 무작위 소스에 대한 액세스를 제공합니다.

**class secrets.SystemRandom**
  운영 체제에서 제공하는 최고 품질의 소스를 사용하여 난수를 생성하는 클래스. 자세한 내용은 [`random.SystemRandom`](random.md#random.SystemRandom "random.SystemRandom")를 참조하십시오.

**secrets.choice(*seq*)**
  비어있지 않은 시퀀스로부터 무작위로 선택된 요소를 돌려줍니다.

**secrets.randbelow(*exclusive_upper_bound*)**
  범위 [0, *exclusive_upper_bound*)에서 무작위 int를 돌려줍니다.

**secrets.randbits(*k*)**
  *k* 무작위 비트를 가지는 음이 아닌 int를 돌려줍니다.

## 토큰 생성

`secrets` 모듈은 비밀번호 재설정, 추측하기 어려운 URL 등과 같은 응용에 적합한 안전한 토큰을 생성하는 함수를 제공합니다.

**secrets.token_bytes(*nbytes=None*)**
  *nbytes* 개수의 바이트를 포함하는 무작위 바이트 문자열을 반환합니다.

  *nbytes*가 지정되지 않거나 `None`이면, 대신 [`DEFAULT_ENTROPY`](#secrets.DEFAULT_ENTROPY "secrets.DEFAULT_ENTROPY")가 사용됩니다.

  ```pycon
  >>> token_bytes(16)
  b'\xebr\x17D*t\xae\xd4\xe3S\xb6\xe2\xebP1\x8b'
  ```

**secrets.token_hex(*nbytes=None*)**
  16진수로 된 무작위 텍스트 문자열을 반환합니다. 문자열에는 *nbytes* 무작위 바이트가 있으며, 각 바이트는 두 개의 16진 숫자로 변환됩니다.

  *nbytes*가 지정되지 않거나 `None`이면, 대신 [`DEFAULT_ENTROPY`](#secrets.DEFAULT_ENTROPY "secrets.DEFAULT_ENTROPY")가 사용됩니다.

  ```pycon
  >>> token_hex(16)
  'f9bf78b9a18ce6d46a0cd2b0b86df9da'
  ```

**secrets.token_urlsafe(*nbytes=None*)**
  *nbytes* 무작위 바이트를 포함하는, URL에 안전한 무작위 텍스트 문자열을 반환합니다. 텍스트는 Base64로 인코딩되므로, 평균적으로 각 바이트는 약 1.3개의 문자가 됩니다.

  *nbytes*가 지정되지 않거나 `None`이면, 대신 [`DEFAULT_ENTROPY`](#secrets.DEFAULT_ENTROPY "secrets.DEFAULT_ENTROPY")가 사용됩니다.

  ```pycon
  >>> token_urlsafe(16)
  'Drmhze6EPcv0fN_81Bj-nA'
  ```

### 토큰은 몇 바이트를 사용해야 합니까?

[무차별 대입 공격](https://en.wikipedia.org/wiki/Brute-force_attack)에 대해 안전하려면, 토큰은 충분한 무작위성을 가져야 합니다. 불행히도, 충분하다고 여겨지는 것은 컴퓨터가 더 강력해지고 더 짧은 기간에 더 많은 추측을 할 수 있게 됨에 따라 필연적으로 증가합니다. 2015년 기준으로, `secrets` 모듈에 기대되는 일반적인 사용 사례에는 32바이트(256비트)의 무작위성이면 충분하다고 여겨집니다.

자신의 토큰 길이를 관리하려는 사용자는, 여러 `token_*` 함수에 [`int`](../builtins/functions.md#int "int") 인자를 제공하여 토큰에 사용되는 무작위성의 양을 명시적으로 지정할 수 있습니다. 이 인자는 사용할 무작위성의 바이트 수로 사용됩니다.

그렇지 않고 인자가 제공되지 않거나 인자가 `None`이면, `token_*` 함수는 대신 [`DEFAULT_ENTROPY`](#secrets.DEFAULT_ENTROPY "secrets.DEFAULT_ENTROPY")를 사용합니다.

**secrets.DEFAULT_ENTROPY**
  `token_*` 함수가 사용하는 무작위성의 기본 바이트 수.

  정확한 값은 유지 보수 릴리스 중을 포함하여 언제든지 변경될 수 있습니다.

## 기타 함수

**secrets.compare_digest(*a*, *b*)**
  문자열이나 [바이트열류 객체](../glossary.md#term-bytes-like-object) *a*와 *b*가 같으면 `True`를, 그렇지 않으면 `False`를 반환합니다. [타이밍 공격](https://web.archive.org/web/20250815071532/https://codahale.com/a-lesson-in-timing-attacks/)의 위험을 줄이기 위해 “상수 시간 비교”를 사용합니다. 자세한 내용은 [`hmac.compare_digest()`](hmac.md#hmac.compare_digest "hmac.compare_digest")를 참조하세요.

## 조리법과 모범 사례

이 절은 `secrets`를 사용하여 기본적인 수준의 보안을 관리하기 위한 조리법과 모범 사례를 보여줍니다.

8문자 영숫자 암호 생성합니다:

```python
import string
import secrets
alphabet = string.ascii_letters + string.digits
password = ''.join(secrets.choice(alphabet) for i in range(8))
```

참고

응용 프로그램은 평문인지 암호문인지 관계없이, [**암호를 복원 가능한 형식으로 저장**](https://cwe.mitre.org/data/definitions/257.html)해서는 안 됩니다. 이들은 암호학적으로 강력한 단방향(비가역적) 해시 함수를 사용하여 솔트되고 해시 되어야 합니다.

적어도 하나의 소문자, 적어도 하나의 대문자 및 적어도 3개의 숫자가 있는 10자의 영숫자 암호를 생성합니다:

```python
import string
import secrets
alphabet = string.ascii_letters + string.digits
while True:
    password = ''.join(secrets.choice(alphabet) for i in range(10))
    if (any(c.islower() for c in password)
            and any(c.isupper() for c in password)
            and sum(c.isdigit() for c in password) >= 3):
        break
```

[XKCD-스타일 암호문](https://xkcd.com/936/)을 생성합니다:

```python
import secrets
# 표준 리눅스 시스템에서는, 편리한 딕셔너리 파일을 사용하십시오.
# 다른 플랫폼에서는, 자신의 단어 목록을 제공해야 할 수도 있습니다.
with open('/usr/share/dict/words') as f:
    words = [word.strip() for word in f]
    password = ' '.join(secrets.choice(words) for i in range(4))
```

암호 복구 응용에 적합한 보안 토큰을 포함하는 추측하기 어려운 임시 URL을 생성합니다:

```python
import secrets
url = 'https://example.com/reset=' + secrets.token_urlsafe()
```
