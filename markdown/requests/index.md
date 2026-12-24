<!-- 원문: https://requests.readthedocs.io/en/latest/ | Requests 2.34.2 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Requests: 인간을 위한 HTTP™

릴리스 v2.34.2. ([설치](user/install.md#install))

[![PyPI 버전 배지](https://img.shields.io/pypi/v/requests.svg?maxAge=86400)](https://pypi.org/project/requests/)
[![지원 버전 배지](https://img.shields.io/pypi/pyversions/requests.svg)](https://pypi.org/project/requests/)
[![월간 다운로드 수 배지](https://static.pepy.tech/badge/requests/month)](https://pepy.tech/project/requests)
[![기여자 배지](https://img.shields.io/github/contributors/psf/requests.svg)](https://github.com/psf/requests/graphs/contributors)
[![문서 배지](https://readthedocs.org/projects/requests/badge/?version=latest)](https://requests.readthedocs.io)

**Requests**는 인간을 위해 만들어진, 우아하고 간단한 Python용 HTTP 라이브러리입니다.

---

**보라, Requests의 힘을**:

```python
>>> r = requests.get('https://api.github.com/user', auth=('user', 'pass'))
>>> r.status_code
200
>>> r.headers['content-type']
'application/json; charset=utf8'
>>> r.encoding
'utf-8'
>>> r.text
'{"type":"User"...'
>>> r.json()
{'private_gists': 419, 'total_private_repos': 77, ...}
```

[Requests를 사용하지 않은 비슷한 코드](https://gist.github.com/973705)를 참조하세요.

**Requests**를 사용하면 HTTP/1.1 요청을 매우 쉽게 보낼 수 있습니다. URL에 쿼리 문자열을 직접 추가하거나 POST 데이터를 폼 인코딩할 필요가 없습니다. [urllib3](https://github.com/urllib3/urllib3) 덕분에 Keep-alive와 HTTP 연결 풀링이 100% 자동으로 이루어집니다.

## 사랑받는 기능

Requests는 오늘날의 웹에 준비되어 있습니다.

- Keep-Alive와 연결 풀링
- 국제 도메인과 URL
- 쿠키가 유지되는 세션
- 브라우저 방식의 SSL 검증
- 자동 콘텐츠 디코딩
- Basic/Digest 인증
- 우아한 키/값 쿠키
- 자동 압축 해제
- 유니코드 응답 본문
- HTTP(S) 프록시 지원
- 멀티파트 파일 업로드
- 스트리밍 다운로드
- 연결 타임아웃
- 청크 요청
- `.netrc` 지원

Requests는 공식적으로 Python 3.10 이상을 지원하며, PyPy에서도 훌륭하게 실행됩니다.

## 사용자 가이드

대부분 산문으로 이루어진 문서의 이 부분은 Requests에 대한 몇 가지 배경 정보로 시작한 다음, Requests를 최대한 활용하기 위한 단계별 안내에 초점을 맞춥니다.

- [Requests 설치](user/install.md)
  - [$ python -m pip install requests](user/install.md#python-m-pip-install-requests)
  - [소스 코드 얻기](user/install.md#get-the-source-code)
- [빠른 시작](user/quickstart.md)
  - [요청 보내기](user/quickstart.md#make-a-request)
  - [URL에 매개변수 전달하기](user/quickstart.md#passing-parameters-in-urls)
  - [응답 내용](user/quickstart.md#response-content)
  - [바이너리 응답 내용](user/quickstart.md#binary-response-content)
  - [JSON 응답 내용](user/quickstart.md#json-response-content)
  - [원시 응답 내용](user/quickstart.md#raw-response-content)
  - [사용자 정의 헤더](user/quickstart.md#custom-headers)
  - [더 복잡한 POST 요청](user/quickstart.md#more-complicated-post-requests)
  - [멀티파트로 인코딩된 파일 POST하기](user/quickstart.md#post-a-multipart-encoded-file)
  - [응답 상태 코드](user/quickstart.md#response-status-codes)
  - [응답 헤더](user/quickstart.md#response-headers)
  - [쿠키](user/quickstart.md#cookies)
  - [리디렉션과 이력](user/quickstart.md#redirection-and-history)
  - [타임아웃](user/quickstart.md#timeouts)
  - [오류와 예외](user/quickstart.md#errors-and-exceptions)
- [고급 사용법](user/advanced.md)
  - [세션 객체](user/advanced.md#session-objects)
  - [요청과 응답 객체](user/advanced.md#request-and-response-objects)
  - [준비된 요청](user/advanced.md#prepared-requests)
  - [SSL 인증서 검증](user/advanced.md#ssl-cert-verification)
  - [클라이언트 측 인증서](user/advanced.md#client-side-certificates)
  - [CA 인증서](user/advanced.md#ca-certificates)
  - [본문 내용 워크플로](user/advanced.md#body-content-workflow)
  - [Keep-Alive](user/advanced.md#keep-alive)
  - [스트리밍 업로드](user/advanced.md#streaming-uploads)
  - [청크 인코딩된 요청](user/advanced.md#chunk-encoded-requests)
  - [멀티파트로 인코딩된 여러 파일 POST하기](user/advanced.md#post-multiple-multipart-encoded-files)
  - [이벤트 훅](user/advanced.md#event-hooks)
  - [사용자 정의 인증](user/advanced.md#custom-authentication)
  - [스트리밍 요청](user/advanced.md#streaming-requests)
  - [프록시](user/advanced.md#proxies)
  - [규격 준수](user/advanced.md#compliance)
  - [HTTP 동사](user/advanced.md#http-verbs)
  - [사용자 정의 동사](user/advanced.md#custom-verbs)
  - [Link 헤더](user/advanced.md#link-headers)
  - [전송 어댑터](user/advanced.md#transport-adapters)
  - [블로킹인가 논블로킹인가?](user/advanced.md#blocking-or-non-blocking)
  - [헤더 순서](user/advanced.md#header-ordering)
  - [타임아웃](user/advanced.md#timeouts)
- [인증](user/authentication.md)
  - [Basic 인증](user/authentication.md#basic-authentication)
  - [Digest 인증](user/authentication.md#digest-authentication)
  - [OAuth 1 인증](user/authentication.md#oauth-1-authentication)
  - [OAuth 2와 OpenID Connect 인증](user/authentication.md#oauth-2-and-openid-connect-authentication)
  - [기타 인증](user/authentication.md#other-authentication)
  - [새로운 형태의 인증](user/authentication.md#new-forms-of-authentication)

## 커뮤니티 가이드

대부분 산문으로 이루어진 문서의 이 부분은 Requests 생태계와 커뮤니티를 자세히 설명합니다.

- [권장 패키지와 확장](community/recommended.md)
  - [Certifi CA 번들](community/recommended.md#certifi-ca-bundle)
  - [CacheControl](community/recommended.md#cachecontrol)
  - [Requests-Toolbelt](community/recommended.md#requests-toolbelt)
  - [Requests-Threads](community/recommended.md#requests-threads)
  - [Requests-OAuthlib](community/recommended.md#requests-oauthlib)
  - [Betamax](community/recommended.md#betamax)
- [자주 묻는 질문](community/faq.md)
  - [인코딩된 데이터?](community/faq.md#encoded-data)
  - [사용자 정의 User-Agent?](community/faq.md#custom-user-agents)
  - [왜 Httplib2가 아닌가요?](community/faq.md#why-not-httplib2)
  - [Python 3 지원?](community/faq.md#python-3-support)
  - [Python 2 지원?](community/faq.md#python-2-support)
  - [“hostname doesn’t match” 오류란 무엇인가요?](community/faq.md#what-are-hostname-doesn-t-match-errors)
- [통합](community/out-there.md)
- [글과 발표](community/out-there.md#articles-talks)
- [지원](community/support.md)
  - [Stack Overflow](community/support.md#stack-overflow)
  - [이슈 등록하기](community/support.md#file-an-issue)
  - [트윗 보내기](community/support.md#send-a-tweet)
- [취약점 공개](community/vulnerabilities.md)
- [릴리스 절차와 규칙](community/release-process.md)
  - [메이저 릴리스](community/release-process.md#major-releases)
  - [마이너 릴리스](community/release-process.md#minor-releases)
  - [핫픽스 릴리스](community/release-process.md#hotfix-releases)
  - [이유](community/release-process.md#reasoning)

- [Community Updates](https://requests.readthedocs.io/en/latest/community/updates/)
- [릴리스 이력](https://requests.readthedocs.io/en/latest/community/updates/#release-history)

## API 문서 / 가이드

특정 함수, 클래스, 메서드에 대한 정보를 찾고 있다면, 문서의 이 부분이 도움이 될 것입니다.

- [개발자 인터페이스](api.md)
  - [주요 인터페이스](api.md#main-interface)
  - [예외](api.md#exceptions)
  - [요청 세션](api.md#request-sessions)
  - [저수준 클래스](api.md#lower-level-classes)
  - [더 저수준의 클래스](api.md#lower-lower-level-classes)
  - [인증](api.md#authentication)
  - [인코딩](api.md#encodings)
  - [쿠키](api.md#cookies)
  - [상태 코드 조회](api.md#status-code-lookup)
  - [1.x로 마이그레이션하기](api.md#migrating-to-1-x)
  - [2.x로 마이그레이션하기](api.md#migrating-to-2-x)

## 기여자 가이드

프로젝트에 기여하고 싶다면, 문서의 이 부분이 도움이 될 것입니다.

- [기여자 가이드](dev/contributing.md)
  - [행동 강령](dev/contributing.md#code-of-conduct)
  - [일찍 피드백 받기](dev/contributing.md#get-early-feedback)
  - [기여의 적합성](dev/contributing.md#contribution-suitability)
  - [코드 기여](dev/contributing.md#code-contributions)
    - [코드 제출 단계](dev/contributing.md#steps-for-submitting-code)
    - [코드 리뷰](dev/contributing.md#code-review)
    - [코드 스타일](dev/contributing.md#code-style)
    - [새로운 기여자](dev/contributing.md#new-contributors)
  - [문서 기여](dev/contributing.md#documentation-contributions)
  - [버그 보고](dev/contributing.md#bug-reports)
  - [기능 요청](dev/contributing.md#feature-requests)
- [저자](dev/authors.md)
  - [Requests 유지 관리자](dev/authors.md#requests-maintainers)
  - [이전 유지 관리자](dev/authors.md#previous-maintainers)
  - [패치와 제안](dev/authors.md#patches-and-suggestions)

더 이상의 가이드는 없습니다. 이제 여러분에게는 가이드가 없습니다. 행운을 빕니다.
