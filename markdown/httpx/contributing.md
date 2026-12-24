<!-- 원문: https://www.python-httpx.org/contributing/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 기여하기

HTTPX에 기여하는 데 관심을 가져 주셔서 감사합니다.
프로젝트에 기여하는 방법은 여러 가지가 있습니다:

- HTTPX를 사용해 보고 [발견한 버그/이슈를 보고](https://github.com/encode/httpx/issues/new)하기
- [새 기능 구현하기](https://github.com/encode/httpx/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
- [다른 사람의 풀 리퀘스트 리뷰하기](https://github.com/encode/httpx/pulls)
- 문서 작성하기
- 토론에 참여하기

## 버그 또는 기타 이슈 보고하기

HTTPX가 지원해야 할 무언가를 발견하셨나요?
예상치 못한 동작을 우연히 발견하셨나요?

기여는 일반적으로 [토론](https://github.com/encode/httpx/discussions)으로 시작해야 합니다.
버그일 가능성이 있는 것은 "Potential Issue" 토론으로, 기능 요청은
"Ideas" 토론으로 제기할 수 있습니다. 그런 다음 토론을 "Issue"로
승격해야 하는지, 또는 풀 리퀘스트를 고려할지 결정할 수 있습니다.

가능한 한 자세히 설명해 주시고, 버그 보고의 경우
다음과 같은 정보를 최대한 많이 제공해 주세요:

- OS 플랫폼
- Python 버전
- 설치된 의존성과 버전(`python -m pip freeze`)
- 코드 조각
- 에러 트레이스백

예제는 항상 이슈를 재현하는 *가능한 가장 단순한 사례*로
줄이도록 노력해야 합니다.

잠재적인 이슈의 범위를 좁히는 데 유용할 수 있는 몇 가지 팁입니다...

- 이슈가 HTTP/1.1에서 발생하나요, HTTP/2에서 발생하나요, 아니면 둘 다인가요?
- 이슈가 `Client`에서 발생하나요, `AsyncClient`에서 발생하나요, 아니면 둘 다인가요?
- `AsyncClient`를 사용할 때 이슈가 `asyncio`에서 발생하나요, `trio`에서 발생하나요, 아니면 둘 다인가요?

## 개발

HTTPX 개발을 시작하려면 GitHub에서 [HTTPX 저장소](https://github.com/encode/httpx)의
**포크**를 만드세요.

그런 다음 `YOUR-USERNAME`을 여러분의 GitHub 사용자 이름으로 바꾸어
다음 명령으로 포크를 클론하세요:

```shell
$ git clone https://github.com/YOUR-USERNAME/httpx
```

이제 다음을 사용하여 프로젝트와 의존성을 설치할 수 있습니다:

```shell
$ cd httpx
$ scripts/install
```

## 테스트와 린트

테스트, 린트, 문서 빌드 워크플로를 자동화하기 위해
사용자 정의 셸 스크립트를 사용합니다.

테스트를 실행하려면 다음을 사용합니다:

```shell
$ scripts/test
```

!!! warning
    테스트 스위트는 포트 **8000**과 **8001**에서 테스트 서버를 생성합니다.
    테스트가 제대로 실행될 수 있도록 이 포트들이 사용 중이 아닌지 확인하세요.

추가 인자는 모두 `pytest`에 전달됩니다. 자세한 내용은 [pytest 문서](https://docs.pytest.org/en/latest/how-to/usage.html)를 참조하세요.

예를 들어, 단일 테스트 스크립트를 실행하려면 다음과 같이 합니다:

```shell
$ scripts/test tests/test_multipart.py
```

코드 자동 포매팅을 실행하려면 다음과 같이 합니다:

```shell
$ scripts/lint
```

마지막으로, 코드 검사를 별도로 실행하려면(`scripts/test`의 일부로도 실행됩니다) 다음을 실행합니다:

```shell
$ scripts/check
```

## 문서화

문서 페이지는 `docs/` 폴더에 있습니다.

문서 사이트를 로컬에서 실행하려면(변경 사항을 미리 볼 때 유용함) 다음을 사용합니다:

```shell
$ scripts/docs
```

## 빌드 / CI 실패 해결하기

풀 리퀘스트를 제출하면 테스트 스위트가 자동으로 실행되고 결과가 GitHub에 표시됩니다.
테스트 스위트가 실패하면 "Details" 링크를 클릭하여 실패한 이유를 파악해야 합니다.

<p align="center" style="margin: 0 0 10px">
  <img src="https://raw.githubusercontent.com/encode/httpx/master/docs/img/gh-actions-fail.png" alt='Failing PR commit status'>
</p>

테스트 스위트가 실패하는 몇 가지 일반적인 경우는 다음과 같습니다:

### Check 작업 실패

<p align="center" style="margin: 0 0 10px">
  <img src="https://raw.githubusercontent.com/encode/httpx/master/docs/img/gh-actions-fail-check.png" alt='Failing GitHub action lint job'>
</p>

이 작업의 실패는 코드 포매팅 이슈나 타입 어노테이션 이슈가 있다는 의미입니다.
작업 출력을 보고 실패한 이유를 파악하거나, 셸에서 다음을 실행할 수 있습니다:

```shell
$ scripts/check
```

`$ scripts/lint`를 실행하여 코드 자동 포매팅을 시도하고,
그 작업이 성공하면 변경 사항을 커밋해 볼 만합니다.

### Docs 작업 실패

이 작업의 실패는 문서 빌드가 실패했다는 의미입니다. 유효하지 않은 마크다운이나
`mkdocs.yml`의 누락된 설정 등 다양한 이유로 발생할 수 있습니다.

### Python 3.X 작업 실패

<p align="center" style="margin: 0 0 10px">
  <img src="https://raw.githubusercontent.com/encode/httpx/master/docs/img/gh-actions-fail-test.png" alt='Failing GitHub action test job'>
</p>

이 작업의 실패는 단위 테스트가 실패했거나 모든 코드 경로가 단위 테스트로 커버되지 않았다는 의미입니다.

테스트가 실패하는 경우 커버리지 보고서 아래에 다음 메시지가 표시됩니다:

`=== 1 failed, 435 passed, 1 skipped, 1 xfailed in 11.09s ===`

테스트는 성공했지만 커버리지가 현재 임계값에 도달하지 못한 경우
커버리지 보고서 아래에 다음 메시지가 표시됩니다:

`FAIL Required test coverage of 100% not reached. Total coverage: 99.00%`

## 릴리스

*이 섹션은 HTTPX 메인테이너를 대상으로 합니다.*

새 버전을 릴리스하기 전에 다음을 포함하는 풀 리퀘스트를 만드세요:

- **체인지로그 업데이트**:
    - [keepachangelog](https://keepachangelog.com/en/1.0.0/)의 형식을 따릅니다.
    - `master`를 최신 릴리스의 태그와 [비교](https://github.com/encode/httpx/compare/)하고, 사용자가 관심을 가질 만한 모든 항목을 나열합니다:
        - 체인지로그에 **반드시** 들어가야 하는 것: 추가, 변경, 사용 중단 또는 제거된 기능과 버그 수정.
        - 체인지로그에 들어가지 **않아야** 하는 것: 문서, 테스트 또는 도구의 변경.
        - 항목을 영향도/중요도의 내림차순으로 정렬해 보세요.
        - 간결하고 핵심만 담으세요. 🎯
- **버전 올리기**: `__version__.py`를 참조하세요.

예제는 [#1006](https://github.com/encode/httpx/pull/1006)을 참조하세요.

릴리스 PR이 병합되면 다음을 포함하여
[새 릴리스](https://github.com/encode/httpx/releases/new)를 만드세요:

- `0.13.3` 같은 태그 버전.
- 릴리스 제목 `Version 0.13.3`
- 체인지로그에서 복사한 설명.

릴리스를 만들면 자동으로 PyPI에 업로드됩니다.

PyPI 작업에 문제가 생기면 `scripts/publish` 스크립트를 사용하여
릴리스를 배포할 수 있습니다.

## 개발용 프록시 설정

프록시를 통한 요청을 테스트하고 디버그하려면 로컬에서 프록시 서버를 실행하는 것이 가장 좋습니다.
어떤 서버든 괜찮지만, HTTPCore의 테스트 스위트는 Python으로 작성된
[`mitmproxy`](https://mitmproxy.org/)를 사용합니다. 모든 기능을 갖추고 있으며
훌륭한 UI와 요청 검사 도구를 제공합니다.

`pip install mitmproxy`나 [여러 다른
방법](https://docs.mitmproxy.org/stable/overview-installation/)으로 `mitmproxy`를 설치할 수 있습니다.

`mitmproxy`는 HTTPS 요청을 위해 로컬 TLS 인증서를 설정해야 합니다.
주된 목적이 개발자가 통과하는 요청을 검사할 수 있게 하는 것이기
때문입니다. 다음과 같이 설정할 수 있습니다:

1. [`pip install trustme-cli`](https://github.com/sethmlarson/trustme-cli/).
2. `trustme-cli -i example.org www.example.org`. 해당 도메인에 대한 연결을
테스트하려 한다고 가정하면, `server.pem`, `server.key`, `client.pem`의
세 파일이 만들어집니다.
3. `mitmproxy`에는 개인 키와 인증서를 포함하는 PEM 파일이 필요하므로
이들을 이어 붙여야 합니다:
`cat server.key server.pem > server.withkey.pem`.
4. 프록시 서버 `mitmproxy --certs server.withkey.pem`을 시작하거나,
UI 옵션이 다른 [기타 mitmproxy 명령](https://docs.mitmproxy.org/stable/)을
사용합니다.

이제 서버가 요청을 처리할 준비가 되었습니다.
[프록시 섹션](https://www.python-httpx.org/advanced/proxies/#http-proxies)과
[SSL 인증서 섹션](https://www.python-httpx.org/advanced/ssl/)에 설명된 대로
HTTPX를 설정해야 하며,
앞서 생성한 `client.pem`이 여기서 사용됩니다:

```python
ctx = ssl.create_default_context(cafile="/path/to/client.pem")
client = httpx.Client(proxy="http://127.0.0.1:8080/", verify=ctx)
```

다만 HTTPS 요청은 생성한 SSL/TLS 인증서에 지정된 호스트에 대해서만
성공하며, 다른 호스트에 대한 HTTPS 요청은
다음과 같은 에러를 발생시킵니다:

```
ssl.SSLCertVerificationError: [SSL: CERTIFICATE_VERIFY_FAILED] certificate
verify failed: Hostname mismatch, certificate is not valid for
'duckduckgo.com'. (_ssl.c:1108)
```

더 많은 호스트에 요청을 보내려면 인증서를 다시 생성하고,
두 번째 단계에서 연결하려는 모든 호스트를 포함해야 합니다.
즉, 다음과 같습니다.

`trustme-cli -i example.org www.example.org duckduckgo.com www.duckduckgo.com`
