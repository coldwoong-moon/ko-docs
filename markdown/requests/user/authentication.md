<!-- 원문: https://requests.readthedocs.io/en/latest/user/authentication/ | Requests 2.34.2 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 인증

이 문서에서는 Requests에서 다양한 종류의 인증을 사용하는 방법을 설명합니다.

많은 웹 서비스는 인증을 요구하며, 인증에는 여러 유형이 있습니다. 아래에서는 Requests에서 사용할 수 있는 다양한 형태의 인증을 간단한 것부터 복잡한 것까지 개괄합니다.

## Basic 인증

인증이 필요한 많은 웹 서비스는 HTTP Basic Auth를 받습니다. 이는 가장 간단한 종류이며, Requests는 이를 즉시 사용할 수 있도록 지원합니다.

HTTP Basic Auth로 요청을 보내는 것은 매우 간단합니다:

```python
>>> from requests.auth import HTTPBasicAuth
>>> basic = HTTPBasicAuth('user', 'pass')
>>> requests.get('https://httpbin.org/basic-auth/user/pass', auth=basic)
<Response [200]>
```

사실 HTTP Basic Auth는 매우 흔하므로, Requests는 이를 사용하기 위한 편리한 축약 방법을 제공합니다:

```python
>>> requests.get('https://httpbin.org/basic-auth/user/pass', auth=('user', 'pass'))
<Response [200]>
```

이렇게 자격 증명을 튜플로 제공하는 것은 위의 `HTTPBasicAuth` 예제와 정확히 같습니다.

### netrc 인증

`auth` 인자로 인증 방법이 주어지지 않으면, Requests는 사용자의 netrc 파일에서 URL의 호스트 이름에 대한 인증 자격 증명을 가져오려고 시도합니다. netrc 파일은 headers=로 설정한 원시 HTTP 인증 헤더를 재정의합니다.

호스트 이름에 대한 자격 증명이 발견되면, 요청은 HTTP Basic Auth와 함께 전송됩니다.

Requests는 ~/.netrc, ~/_netrc 또는 NETRC 환경 변수로 지정된 경로에서 netrc 파일을 검색합니다. ~는 사용자의 홈 디렉터리를 나타내며, Unix 기반 시스템에서는 $HOME이고 Windows에서는 %USERPROFILE%입니다.

Requests 세션에서 trust_env를 False로 설정하여 netrc 파일 사용을 비활성화할 수 있습니다:

```python
>>> s = requests.Session()
>>> s.trust_env = False
>>> s.get('https://httpbin.org/basic-auth/user/pass')
```

## Digest 인증

매우 인기 있는 또 다른 형태의 HTTP 인증은 Digest 인증이며, Requests는 이것도 즉시 사용할 수 있도록 지원합니다:

```python
>>> from requests.auth import HTTPDigestAuth
>>> url = 'https://httpbin.org/digest-auth/auth/user/pass'
>>> requests.get(url, auth=HTTPDigestAuth('user', 'pass'))
<Response [200]>
```

## OAuth 1 인증

여러 웹 API의 일반적인 인증 형태는 OAuth입니다. `requests-oauthlib` 라이브러리를 사용하면 Requests 사용자가 OAuth 1로 인증된 요청을 쉽게 보낼 수 있습니다:

```python
>>> import requests
>>> from requests_oauthlib import OAuth1

>>> url = 'https://api.twitter.com/1.1/account/verify_credentials.json'
>>> auth = OAuth1('YOUR_APP_KEY', 'YOUR_APP_SECRET',
...               'USER_OAUTH_TOKEN', 'USER_OAUTH_TOKEN_SECRET')

>>> requests.get(url, auth=auth)
<Response [200]>
```

OAuth 흐름이 동작하는 방식에 대한 자세한 내용은 공식 [OAuth](https://oauth.net/) 웹사이트를 참조하세요. requests-oauthlib의 예제와 문서는 GitHub의 [requests_oauthlib](https://github.com/requests/requests-oauthlib) 저장소를 참조하세요

## OAuth 2와 OpenID Connect 인증

`requests-oauthlib` 라이브러리는 OpenID Connect의 기반이 되는 인증 메커니즘인 OAuth 2도 처리합니다. 다양한 OAuth 2 자격 증명 관리 흐름에 대한 자세한 내용은 [requests-oauthlib OAuth2 documentation](https://requests-oauthlib.readthedocs.io/en/latest/oauth2_workflow.html)을 참조하세요:

- [Web Application Flow](https://requests-oauthlib.readthedocs.io/en/latest/oauth2_workflow.html#web-application-flow)
- [Mobile Application Flow](https://requests-oauthlib.readthedocs.io/en/latest/oauth2_workflow.html#mobile-application-flow)
- [Legacy Application Flow](https://requests-oauthlib.readthedocs.io/en/latest/oauth2_workflow.html#legacy-application-flow)
- [Backend Application Flow](https://requests-oauthlib.readthedocs.io/en/latest/oauth2_workflow.html#backend-application-flow)

## 기타 인증

Requests는 다른 형태의 인증을 쉽고 빠르게 연결할 수 있도록 설계되었습니다. 오픈 소스 커뮤니티의 구성원은 더 복잡하거나 덜 일반적으로 사용되는 형태의 인증을 위한 인증 핸들러를 자주 작성합니다. 그중 가장 좋은 것 일부가 [Requests organization](https://github.com/requests) 아래에 모여 있으며, 다음과 같은 것이 있습니다:

- [Kerberos](https://github.com/requests/requests-kerberos)
- [NTLM](https://github.com/requests/requests-ntlm)

이러한 형태의 인증을 사용하려면 해당 GitHub 페이지로 바로 이동하여 안내를 따르세요.

## 새로운 형태의 인증

원하는 인증 형태의 좋은 구현을 찾을 수 없다면 직접 구현할 수 있습니다. Requests를 사용하면 자신만의 인증 형태를 쉽게 추가할 수 있습니다.

이렇게 하려면 [`AuthBase`](../api.md#requests.auth.AuthBase "requests.auth.AuthBase")를 서브클래싱하고 `__call__()` 메서드를 구현하세요:

```python
>>> import requests
>>> class MyAuth(requests.auth.AuthBase):
...     def __call__(self, r):
...         # Implement my authentication
...         return r
...
>>> url = 'https://httpbin.org/get'
>>> requests.get(url, auth=MyAuth())
<Response [200]>
```

인증 핸들러가 요청에 연결되면, 요청 설정 중에 호출됩니다. 따라서 `__call__` 메서드는 인증이 동작하도록 하는 데 필요한 모든 작업을 수행해야 합니다. 일부 인증 형태는 추가 기능을 제공하기 위해 훅을 추가하기도 합니다.

더 많은 예제는 [Requests organization](https://github.com/requests) 아래와 `auth.py` 파일에서 찾을 수 있습니다.
