<!-- 원문: https://deepeval.com/docs/troubleshooting | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 문제 해결

이 페이지에서는 가장 흔한 실패 유형과 이를 빠르게 디버깅하는 방법을 다룹니다.

## TLS 오류

`deepeval`이 다음과 같은 오류와 함께 Confident AI에 결과를 업로드하지 못하는 경우가 있습니다.

<!-- -->

=== "Python"

    ```text
    SSLCertVerificationError: [SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: unable to get local issuer certificate
    ```

=== "TypeScript"

    ```text
    Error: unable to verify the first certificate (UNABLE_TO_VERIFY_LEAF_SIGNATURE)
    ```

<!-- -->

이는 대개 (`deepeval` 내부가 아니라) 로컬 환경에서 인증서 검증이 실패하고 있다는 뜻입니다.

`deepeval`을 실행하는 것과 같은 컴퓨터와 환경에서 다음을 확인하세요.

1. `curl`로 확인합니다

```bash
curl -v https://api.confident-ai.com/
```

`curl`이 SSL/인증서 오류를 보고하면 전체 출력을 복사하세요.

2. 코드로 확인합니다

`deepeval`이 사용하는 것과 같은 HTTP 스택으로 API에 접근합니다.

<!-- -->

=== "Python"

    ```bash
    unset REQUESTS_CA_BUNDLE SSL_CERT_FILE SSL_CERT_DIR
    python -m pip install -U certifi
    python - << 'PY'
    import requests

    r = requests.get("https://api.confident-ai.com")
    print(r.status_code)
    PY
    ```

=== "TypeScript"

    ```bash
    node -e "require('https').get('https://api.confident-ai.com', r => console.log(r.statusCode)).on('error', e => console.error(e))"
    ```

<!-- -->

인증서 오류와 함께 실패하면 전체 출력을 복사하세요.

<!-- -->

=== "TypeScript"

    조직이 사설 CA로 TLS를 종료한다면 Node가 해당 CA 번들을 가리키게 하세요.

    ```bash
    export NODE_EXTRA_CA_CERTS=/path/to/your-ca.pem
    ```

<!-- -->

3. `deepeval`을 다시 실행합니다

이 코드 조각이 성공하면 같은 터미널 세션에서 `deepeval` 평가를 다시 실행하고 업로드가 여전히 실패하는지 확인하세요. TLS 오류가 계속 발생하면, 문제를 보고할 때 전체 오류와 위 두 가지 확인의 출력을 포함하세요.

### SSL 검증을 비활성화해야 하는 경우

`CONFIDENT_DISABLE_SSL=1`은 `deepeval`에서 Confident AI API로 보내는 요청의 인증서 검증을 끕니다.

!!! warning "Warning"
    SSL 검증 비활성화는 신뢰할 수 있는 인증서 체인을 고치는 동안의 임시 해결책으로만 사용해야 합니다. 영구 설정으로 사용하지 마세요. 특히 내부/자체 호스팅 환경이 아닌 곳에서는 더욱 그렇습니다.

다음과 같은 경우에 켜야 할 수 있습니다.

- `CONFIDENT_BASE_URL`을 사용해 `deepeval`이 내부 또는 자체 호스팅 Confident AI API를 가리키게 하는 경우.
- 해당 엔드포인트가 런타임의 인증서 저장소가 신뢰하지 않는 자체 서명 인증서, 사설 CA, 인증서 체인을 사용하는 경우.
- 실패가 인증서 검증과 관련되었음을 확인한 경우.

검증을 비활성화하기보다 신뢰할 수 있는 인증서 체인을 고치는 것을 우선하세요. 공개 Confident AI 엔드포인트(`https://api.confident-ai.com`, `https://eu.api.confident-ai.com`, `https://au.api.confident-ai.com`)에서는 SSL 검증을 활성화된 상태로 두고, 오류가 계속되면 전체 TLS 진단 정보를 보고하세요.

```bash
export CONFIDENT_BASE_URL=https://your-self-hosted-confident-api.example.com
export CONFIDENT_DISABLE_SSL=1
```

## 로깅 설정하기

<!-- -->

=== "Python"

    `deepeval`은 표준 Python `logging` 모듈을 사용합니다. 로그를 보려면 애플리케이션(또는 테스트 실행기)에서 로깅 출력을 설정해야 합니다.

    ```python
    import logging

    logging.basicConfig(level=logging.DEBUG)
    ```

=== "TypeScript"

    `deepeval`은 별도 설정 없이 `WARNING` 이상을 콘솔에 씁니다. 나머지를 보려면 `LOG_LEVEL`을 낮추세요.

    ```bash
    export LOG_LEVEL=DEBUG
    ```

<!-- -->

`deepeval`은 디버깅을 더 쉽게 해 주는 몇 가지 환경 플래그도 제공합니다.

- `LOG_LEVEL`: `deepeval`이 사용하는 전역 로그 수준을 설정합니다(`DEBUG`, `INFO` 같은 표준 이름을 받습니다).
- `DEEPEVAL_VERBOSE_MODE`: 추가 경고와 진단 정보를 활성화합니다.
- `DEEPEVAL_LOG_STACK_TRACES`: 재시도 로그에 스택 추적을 포함합니다.
- `DEEPEVAL_RETRY_BEFORE_LOG_LEVEL`: 재시도 "대기 전" 메시지의 로그 수준입니다.
- `DEEPEVAL_RETRY_AFTER_LOG_LEVEL`: 재시도 "시도 후" 메시지의 로그 수준입니다.

재시도 로깅 수준은 호출 시점에 읽는다는 점에 유의하세요.

<!-- -->

=== "Python"

    ## 타임아웃 조정하기

    평가가 자주 타임아웃되거나 멈춘 것처럼 보인다면, 가장 빠른 해결책은 대개 작업별 전체 시간 예산을 늘리고 재시도 횟수를 줄이는 것입니다.

    `deepeval`은 작업(지표/테스트 케이스)마다 바깥쪽 시간 예산을 사용합니다. 개별 제공자 호출에 시도별 타임아웃을 적용할 수도 있습니다. 시도별 재정의를 설정하지 않으면 `deepeval`이 바깥쪽 예산과 재시도 설정에서 값을 도출할 수 있습니다.

    주요 설정은 다음과 같습니다.

    - `DEEPEVAL_PER_TASK_TIMEOUT_SECONDS_OVERRIDE`: 재시도를 포함한 작업별 전체 시간 예산(초)입니다.
    - `DEEPEVAL_PER_ATTEMPT_TIMEOUT_SECONDS_OVERRIDE`: 제공자 호출의 시도별 타임아웃(초)입니다.
    - `DEEPEVAL_TASK_GATHER_BUFFER_SECONDS_OVERRIDE`: 비동기 수집/정리를 위해 확보하는 추가 버퍼입니다.
    - `DEEPEVAL_RETRY_MAX_ATTEMPTS`: 전체 시도 횟수입니다(첫 시도 + 재시도).
    - `DEEPEVAL_RETRY_INITIAL_SECONDS`, `DEEPEVAL_RETRY_EXP_BASE`, `DEEPEVAL_RETRY_JITTER`, `DEEPEVAL_RETRY_CAP_SECONDS`: 재시도 백오프를 조정합니다.
    - `DEEPEVAL_SDK_RETRY_PROVIDERS`: `deepeval` 재시도 대신 SDK가 관리하는 재시도를 사용할 제공자 슬러그 목록입니다(모두 적용하려면 `['*']`를 사용하세요).

    일반적인 디버깅 방법은 예산을 일시적으로 늘리는 것입니다.

    ```bash
    export LOG_LEVEL=DEBUG
    export DEEPEVAL_VERBOSE_MODE=1
    export DEEPEVAL_PER_TASK_TIMEOUT_SECONDS_OVERRIDE=600
    export DEEPEVAL_RETRY_MAX_ATTEMPTS=2

    ```

    !!! tip "Tip"
        지연 시간이 길거나 속도 제한이 심한 네트워크에서는 바깥쪽 예산(`DEEPEVAL_PER_TASK_TIMEOUT_SECONDS_OVERRIDE`)을 늘리는 것이 대개 가장 안전한 출발점입니다.

    !!! note "Note"
        `DEEPEVAL_PER_TASK_TIMEOUT_SECONDS_OVERRIDE`만 설정하면 `deepeval`이 전체 예산과 재시도 설정에서 시도별 타임아웃을 도출할 수 있습니다.
        시도별 타임아웃이 설정되지 않았거나 `0`으로 결정되면, `deepeval`은 안쪽 `asyncio.wait_for`를 건너뛰고 바깥쪽 작업별 예산에 의존합니다.
        동기 타임아웃의 경우 `deepeval`은 상한이 있는 세마포어를 사용합니다. `DEEPEVAL_TIMEOUT_THREAD_LIMIT`와 `DEEPEVAL_TIMEOUT_SEMAPHORE_WARN_AFTER_SECONDS`를 참고하세요.

<!-- -->

## Dotenv 불러오기

`deepeval`은 처음 임포트될 때 dotenv 파일을 불러옵니다. 따라서 테스트 모음을 실행할 때 의도하지 않은 프로젝트 `.env`를 가져올 수 있습니다. Dotenv는 기존 프로세스 환경 변수를 절대 재정의하지 않습니다. 우선순위는 낮은 것부터 `.env`, `.env.{APP_ENV}`, `.env.local` 순입니다.

제어 방법은 `DEEPEVAL_DISABLE_DOTENV=1`(건너뛰기)과 `ENV_DIR_PATH`(dotenv 디렉터리, 기본값은 현재 작업 디렉터리)입니다.

!!! tip "Tip"
    무엇이든 `deepeval`을 임포트하기 **전에** `DEEPEVAL_DISABLE_DOTENV=1`을 설정하세요.

<!-- -->

=== "Python"

    ```bash
    DEEPEVAL_DISABLE_DOTENV=1 pytest -q
    ENV_DIR_PATH=/path/to/project pytest -q
    APP_ENV=production pytest -q
    ```

=== "TypeScript"

    ```bash
    DEEPEVAL_DISABLE_DOTENV=1 npx deepeval test run tests/evals
    ENV_DIR_PATH=/path/to/project npx deepeval test run tests/evals
    APP_ENV=production npx deepeval test run tests/evals
    ```

<!-- -->

## 설정 저장하기

`deepeval` 설정은 캐시됩니다. 런타임에 환경 변수를 바꿨는데 변경 사항이 보이지 않으면 프로세스를 다시 시작하세요.

<!-- -->

=== "Python"

    제자리에서 다시 불러올 수도 있습니다.

    ```python
    from deepeval.config.settings import reset_settings

    reset_settings(reload_dotenv=True)
    ```

    코드에서 바꾼 설정을 저장하려면 `edit()`을 사용하세요.

    ```python
    from deepeval.config.settings import get_settings

    settings = get_settings()
    with settings.edit(save="dotenv"):
        settings.DEEPEVAL_VERBOSE_MODE = True
    ```

    (도출된 타임아웃 설정 같은) 계산된 필드는 저장되지 않습니다.

=== "TypeScript"

    세션마다 내보내는 대신 설정을 저장하려면 CLI로 dotenv 파일에 쓰세요.

    ```bash
    npx deepeval settings --set DEEPEVAL_VERBOSE_MODE=1 --save
    ```

<!-- -->

## 이슈 보고하기

GitHub 이슈를 열 때는 다음을 포함하세요.

- `deepeval` 버전
- 운영 체제와 `python --version`의 출력
- 최소 재현 스크립트
- 전체 스택 추적
- `LOG_LEVEL=DEBUG`로 얻은 로그
- 설정한 기본값이 아닌 `deepeval` 환경 변수

API 키와 그 밖의 비밀 정보는 가리세요.
