<!-- 원문: https://www.python-httpx.org/advanced/text-encodings/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

`response.text`에 접근할 때는 응답 바이트를 유니코드 텍스트 표현으로 디코딩해야 합니다.

기본적으로 `httpx`는 응답의 `Content-Type` 헤더에 포함된 `"charset"` 정보를 사용하여 응답 바이트를 텍스트로 디코딩하는 방법을 결정합니다.

응답에 charset 정보가 포함되어 있지 않은 경우, 기본 동작은 인터넷에서 단연 가장 널리 사용되는 텍스트 인코딩인 "utf-8" 인코딩으로 가정하는 것입니다.

## 기본 인코딩 사용하기

더 잘 이해하기 위해 텍스트 디코딩의 기본 동작부터 살펴봅시다...

```python
import httpx
# Instantiate a client with the default configuration.
client = httpx.Client()
# Using the client...
response = client.get(...)
print(response.encoding)  # This will either print the charset given in
                          # the Content-Type charset, or else "utf-8".
print(response.text)  # The text will either be decoded with the Content-Type
                      # charset, or using "utf-8".
```

보통은 이것으로 전혀 문제가 없습니다. 대부분의 서버는 charset 인코딩을 포함하여 올바른 형식의 Content-Type 헤더로 응답합니다. 그리고 charset 인코딩이 포함되지 않은 대부분의 경우에도, UTF-8이 매우 널리 채택되어 있으므로 UTF-8이 사용될 가능성이 높습니다.

## 명시적인 인코딩 사용하기

서버가 문자 집합 정보를 명시적으로 설정하지 않지만 우리가 인코딩을 알고 있는 사이트로 요청을 보내는 경우가 있습니다. 이 경우 클라이언트에 기본 인코딩을 명시적으로 설정하는 것이 가장 좋습니다.

```python
import httpx
# Instantiate a client with a Japanese character set as the default encoding.
client = httpx.Client(default_encoding="shift-jis")
# Using the client...
response = client.get(...)
print(response.encoding)  # This will either print the charset given in
                          # the Content-Type charset, or else "shift-jis".
print(response.text)  # The text will either be decoded with the Content-Type
                      # charset, or using "shift-jis".
```

## 자동 감지 사용하기

서버가 문자 집합 정보를 안정적으로 포함하지 않고 어떤 인코딩이 사용되는지도 모르는 경우, 자동 감지를 활성화하여 바이트를 텍스트로 디코딩할 때 최선의 추측을 시도하도록 할 수 있습니다.

자동 감지를 사용하려면 `default_encoding` 인자를 문자열 대신 콜러블로 설정해야 합니다. 이 콜러블은 입력 바이트를 인자로 받아, 그 바이트를 텍스트로 디코딩하는 데 사용할 문자 집합을 반환하는 함수여야 합니다.

이 기능을 처리하는 널리 사용되는 Python 패키지는 두 가지입니다:

* [`chardet`](https://chardet.readthedocs.io/) - 잘 확립된 패키지로, [Mozilla의 자동 감지 코드](https://www-archive.mozilla.org/projects/intl/chardet.html)를 포팅한 것입니다.
* [`charset-normalizer`](https://charset-normalizer.readthedocs.io/) - `chardet`에서 동기를 얻은 더 새로운 패키지로, 다른 접근 방식을 사용합니다.

이 패키지들 중 하나를 사용하여 자동 감지를 설치하는 방법을 살펴봅시다...

```shell
$ pip install httpx
$ pip install chardet
```

`chardet`가 설치되면 문자 집합 자동 감지를 사용하도록 클라이언트를 설정할 수 있습니다.

```python
import httpx
import chardet

def autodetect(content):
    return chardet.detect(content).get("encoding")

# Using a client with character-set autodetection enabled.
client = httpx.Client(default_encoding=autodetect)
response = client.get(...)
print(response.encoding)  # This will either print the charset given in
                          # the Content-Type charset, or else the auto-detected
                          # character set.
print(response.text)
```
