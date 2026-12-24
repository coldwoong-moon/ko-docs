<!-- 원문: https://opentelemetry.io/docs/zero-code/python/troubleshooting/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Python 자동 계측 문제 해결

## 설치 문제 {#설치-문제}

### Python 패키지 설치 실패 {#python-패키지-설치-실패}

Python 패키지를 설치하려면 `gcc`와 `gcc-c++`가 필요하며, CentOS처럼 경량 버전의 Linux를 실행한다면 이를 설치해야 할 수 있다.


=== "CentOS"

    ```sh
    yum -y install python3-devel
    yum -y install gcc-c++
    ```

=== "Debian/Ubuntu"

    ```sh
    apt install -y python3-dev
    apt install -y build-essential
    ```

=== "Alpine"

    ```sh
    apk add python3-dev
    apk add build-base
    ```


{#bootstrap-using-uv}

### uv로 부트스트랩하기 {#uv로-부트스트랩하기}

[uv](https://docs.astral.sh/uv/) 패키지 관리자를 사용할 때 `opentelemetry-bootstrap -a install`을 실행하면 의존성 설정에 오류가 있거나 예상과 다를 수 있다.

대신 오픈텔레메트리 요구 사항을 동적으로 생성하고 `uv`를 사용하여 설치할 수 있다.

먼저 적절한 패키지를 설치한다(또는 프로젝트 파일에 추가하고 `uv sync`를 실행한다).

```sh
uv add opentelemetry-distro opentelemetry-exporter-otlp
```

이제 자동 계측을 설치할 수 있다.

```sh
uv run opentelemetry-bootstrap -a requirements | uv add --requirement -
```

마지막으로 `uv run`을 사용하여 애플리케이션을 시작한다([에이전트 구성하기](index.md#configuring-the-agent) 참고).

```sh
uv run opentelemetry-instrument python myapp.py
```

`uv sync`를 실행하거나 기존 패키지를 업데이트할 때마다 자동 계측을 다시 설치해야 한다는 점에 유의한다. 따라서 설치를 빌드 파이프라인의 일부로 만드는 것을 권장한다.

## 계측 문제 {#계측-문제}

### 리로더를 사용하는 Flask 디버그 모드가 계측을 깨뜨리는 경우 {#리로더를-사용하는-flask-디버그-모드가-계측을-깨뜨리는-경우}

Flask 앱에서 디버그 모드를 다음과 같이 활성화할 수 있다.

```python
if __name__ == "__main__":
    app.run(port=8082, debug=True)
```

디버그 모드는 리로더를 활성화하므로 계측이 일어나지 않게 할 수 있다. 디버그 모드가 활성화된 상태에서 계측을 실행하려면 `use_reloader` 옵션을 `False`로 설정한다.

```python
if __name__ == "__main__":
    app.run(port=8082, debug=True, use_reloader=False)
```

### 프리포크 서버 문제 {#프리포크-서버-문제}

여러 워커를 사용하는 Gunicorn 같은 프리포크(pre-fork) 서버는 다음과 같이 실행할 수 있다.

```sh
gunicorn myapp.main:app --workers 4
```

하지만 `--workers`를 둘 이상 지정하면 자동 계측이 적용될 때 메트릭 생성이 깨질 수 있다. 이는 포크, 즉 워커/자식 프로세스의 생성이 주요 오픈텔레메트리 SDK 컴포넌트가 가정하는 백그라운드 스레드와 락에서 각 자식 간의 불일치를 만들기 때문이다. 구체적으로 `PeriodicExportingMetricReader`는 데이터를 익스포터로 주기적으로 플러시하기 위해 자체 스레드를 생성한다. 이슈 [#2767](https://github.com/open-telemetry/opentelemetry-python/issues/2767)과 [#3307](https://github.com/open-telemetry/opentelemetry-python/issues/3307#issuecomment-1579101152)도 참고한다. 포크한 후 각 자식은 실제로는 실행되지 않는 메모리의 스레드 객체를 찾으며, 원래의 락은 각 자식에서 해제되지 않을 수 있다. [Python 이슈 6721](https://bugs.python.org/issue6721)에 설명된 포크와 교착 상태도 참고한다.

#### 해결 방법 {#해결-방법}

서버가 포크한 후에 오픈텔레메트리를 초기화하는 것이 선호되는 해결 방법이다. 그러면 각 워커가 자체 SDK 컴포넌트와 리소스를 가지므로, 공유된 백그라운드 스레드와 락을 피하고 각 메트릭 작성자에게 고유한 리소스 식별 정보를 부여한다.

OpenTelemetry Python SDK 1.44.0 이상에서는 SDK가 각 Python 프로세스에 대해 고유한 `service.instance.id` 리소스 속성을 자동으로 생성하고, 포크된 자식 프로세스에서 구성된 다른 프로세스 의존 리소스 속성과 함께 이를 다시 생성한다. 이를 통해 선택적인 프로세스 리소스 감지기를 활성화하지 않고도 각 워커에 고유한 메트릭 스트림 식별 정보가 부여된다. 하지만 상속된 백그라운드 스레드를 복원하거나 락을 해결하지는 않는다. 이러한 문제를 피하려면 포크 후에 SDK를 초기화한다. 여러 워커에 공유된 하나의 `service.instance.id`를 구성하지 않는다. 메트릭 생산자는 [단일 작성자 원칙](https://opentelemetry.io/docs/specs/otel/metrics/data-model/#single-writer)을 따라야 한다.

오픈텔레메트리를 사용하는 프리포크 서버에는 몇 가지 해결 방법이 있다. 다음 표는 여러 워커로 프리포크되고 자동 계측된 여러 웹 서버 게이트웨이 스택의 현재 시그널 내보내기 지원을 요약한다. 자세한 내용과 옵션은 아래를 참고한다.

| 여러 워커를 사용하는 스택 | 트레이스 | 메트릭 | 로그 |
| --------------------------- | ------ | ------- | ---- |
| Uvicorn                     | x      |         | x    |
| Gunicorn                    | x      |         | x    |
| Gunicorn + UvicornWorker    | x      | x       | x    |

##### Gunicorn과 UvicornWorker로 배포하기 {#gunicorn과-uvicornworker로-배포하기}

여러 워커를 사용하는 서버를 자동 계측하려면, 비동기 서버 게이트웨이 인터페이스(ASGI) 앱(FastAPI, Starlette 등)인 경우 `uvicorn.workers.UvicornWorker`와 함께 Gunicorn을 사용하여 배포하는 것을 권장한다. UvicornWorker 클래스는 백그라운드 프로세스와 스레드를 보존하면서 포크를 처리하도록 특별히 설계되었다. 예:

```sh
opentelemetry-instrument gunicorn \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --bind 0.0.0.0:8000 \
  myapp.main:app
```

##### 프로그래밍 방식 자동 계측 사용하기 {#프로그래밍-방식-자동-계측-사용하기}

`opentelemetry-instrument`를 사용하는 대신, 서버가 포크한 후 [프로그래밍 방식 자동 계측](https://github.com/open-telemetry/opentelemetry-python-contrib/blob/main/opentelemetry-instrumentation/README.rst#programmatic-auto-instrumentation)으로 워커 프로세스 안에서 오픈텔레메트리를 초기화한다. 예:

```python
from opentelemetry.instrumentation.auto_instrumentation import initialize
initialize()

from your_app import app
```

FastAPI를 사용한다면 계측이 패치되는 방식 때문에 `FastAPI`를 가져오기 전에 `initialize()`를 호출해야 한다는 점에 유의한다. 예:

```python
from opentelemetry.instrumentation.auto_instrumentation import initialize
initialize()

from fastapi import FastAPI

app = FastAPI()

@app.get("/")
async def root():
    return {"message": "Hello World"}
```

그런 다음 서버를 실행한다.

```sh
uvicorn main:app --workers 2
```

##### 프로그래밍 방식 자동 계측에 Gunicorn post-fork 사용하기 {#프로그래밍-방식-자동-계측에-gunicorn-post-fork-사용하기}

Gunicorn을 사용한다면 `opentelemetry-instrument`를 사용하는 대신, post-fork 훅의 일부로 [프로그래밍 방식 자동 계측](https://github.com/open-telemetry/opentelemetry-python-contrib/blob/main/opentelemetry-instrumentation/README.rst#programmatic-auto-instrumentation)을 사용하여 오픈텔레메트리를 초기화할 수 있다. 예를 들어 `your_app.py`와 나란히 있는 `gunicorn_config.py` 파일에서 다음과 같이 한다.

```python
from opentelemetry.instrumentation.auto_instrumentation import initialize

def post_fork(server, worker):
    initialize()
```

그런 다음 실행한다.

```sh
gunicorn --config gunicorn_config.py --workers=2 your_app:app
```

##### 직접 OTLP로 Prometheus 사용하기 {#직접-otlp로-prometheus-사용하기}

최신 버전의 [Prometheus](../../languages/python/exporters.md#prometheus-setup)를 사용하여 OTLP 메트릭을 직접 수신하는 것을 고려한다. 프로세스마다 `PeriodicExportingMetricReader`와 OTLP 워커 하나를 설정하여 Prometheus 서버로 푸시한다. 포크와 함께 `PrometheusMetricReader`를 사용하는 것은 권장하지 _않는다_. 이슈 [#3747](https://github.com/open-telemetry/opentelemetry-python/issues/3747)을 참고한다.

##### 단일 워커 사용하기 {#단일-워커-사용하기}

또는 제로 코드 계측과 함께 프리포크에서 단일 워커를 사용한다.

```sh
opentelemetry-instrument gunicorn your_app:app --workers 1
```

## 연결 문제 {#연결-문제}

### gRPC 연결 {#grpc-연결}

Python gRPC 연결 문제를 디버깅하려면 다음 gRPC 디버그 환경 변수를 설정한다.

```sh
export GRPC_VERBOSITY=debug
export GRPC_TRACE=http,call_error,connectivity_state
opentelemetry-instrument python YOUR_APP.py
```
