<!-- 원문: https://uvicorn.dev/installation/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

**Uvicorn**은 [PyPI](https://pypi.org/project/uvicorn/)에서 받을 수 있으므로 설치는 다음과 같이 간단합니다:

=== "pip"

    ```bash
    pip install uvicorn
    ```

=== "uv"

    ```bash
    uv add uvicorn
    ```

위 명령은 최소한의 의존성과 함께 Uvicorn을 설치합니다:

- [`h11`](https://github.com/python-hyper/h11) — 순수 Python으로 된 sans-io HTTP/1.1 구현.
- [`click`](https://github.com/pallets/click) — 명령줄 인터페이스 라이브러리.

## 선택적 의존성

여러 기능에 대한 지원을 추가하기 위해 설치할 수 있는 선택적 의존성이 많이 있습니다.

모두 한 번에 설치하고 싶다면 `standard` extra를 사용할 수 있습니다:

=== "pip"
    ```bash
    pip install 'uvicorn[standard]'
    ```

=== "uv"
    ```bash
    uv add 'uvicorn[standard]'
    ```

`standard` extra는 다음 의존성을 설치합니다:

- **[`uvloop`](https://github.com/MagicStack/uvloop) — 내장 asyncio 이벤트 루프를 그대로 대체할 수 있는 빠른 이벤트 루프.**

    `uvloop`가 설치되어 있으면 Uvicorn은 기본적으로 이를 사용합니다.

- **[`httptools`](https://github.com/MagicStack/httptools) — Node.js HTTP 파서의 Python 바인딩.**

    `httptools`가 설치되어 있으면 Uvicorn은 HTTP/1.1 파싱에 기본적으로 이를 사용합니다.

    `h11`과 어떻게 다른지 이해하려면 이 이슈를 읽어 보세요: [h11/issues/9](https://github.com/python-hyper/h11/issues/9).

- **[`websockets`](https://websockets.readthedocs.io/en/stable/) — Python용 웹소켓 라이브러리.**

    `websockets`가 설치되어 있으면 Uvicorn은 웹소켓 처리에 기본적으로 이를 사용합니다.

    대신 **[`wsproto`](https://github.com/python-hyper/wsproto)**를 설치하고 `--ws` 옵션을 `wsproto`로 설정해 그것을 사용할 수도 있습니다.

- **[`watchfiles`](https://github.com/samuelcolvin/watchfiles) — 간단하고 현대적이며 성능이 높은 python용 파일 감시 및 코드 다시 로드 라이브러리.**

    `watchfiles`가 설치되어 있으면 Uvicorn은 `--reload` 옵션에 기본적으로 이를 사용합니다.

- **[`python-dotenv`](https://github.com/theskumar/python-dotenv) — `.env` 파일에서 키-값 쌍을 읽어 환경에 추가합니다.**

    `--env-file` 옵션을 사용할 수 있도록 설치됩니다.

- **[`PyYAML`](https://github.com/yaml/pyyaml) — Python용 YAML 파서 및 생성기.**

    `--log-config` 옵션에 `.yaml` 파일을 제공할 수 있도록 설치됩니다.
