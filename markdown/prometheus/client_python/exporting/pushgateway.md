<!-- 원문: https://prometheus.github.io/client_python/exporting/pushgateway/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Pushgateway

[Pushgateway](https://github.com/prometheus/pushgateway)를 사용하면 수명이 짧은 작업과 배치 작업이 메트릭을 Prometheus에 노출할 수 있습니다. Prometheus가 이런 타깃을 스크레이프하지 못할 수 있으므로, 타깃은 별도의 Pushgateway 인스턴스로 메트릭을 푸시하고 Pushgateway가 이 메트릭을 Prometheus에 노출합니다.

```python
from prometheus_client import CollectorRegistry, Gauge, push_to_gateway

registry = CollectorRegistry()
g = Gauge('job_last_success_unixtime', 'Last time a batch job successfully finished', registry=registry)
g.set_to_current_time()
push_to_gateway('localhost:9091', job='batchA', registry=registry)
```

기본 레지스트리에는 프로세스 수집기의 메트릭 같은 다른 메트릭이 들어 있을 수 있으므로 별도의 레지스트리를 사용합니다.

Pushgateway 함수는 그룹화 키를 받습니다.

1. `push_to_gateway`는 같은 그룹화 키를 가진 메트릭을 대체합니다.
2. `pushadd_to_gateway`는 이름과 그룹화 키가 같은 메트릭만 대체합니다.
3. `delete_from_gateway`는 주어진 작업과 그룹화 키를 가진 메트릭을 삭제합니다.
4. `instance_ip_grouping_key`는 instance 레이블이 호스트의 IP 주소로 설정된 그룹화 키를 반환합니다.

자세한 내용은 [Pushgateway 문서](https://github.com/prometheus/pushgateway/blob/master/README.md)를 참고하세요.

# 인증을 위한 핸들러

연결하는 푸시 게이트웨이가 HTTP 기본 인증으로 보호되어 있다면 특수한 핸들러를 사용해 Authorization 헤더를 설정할 수 있습니다.

```python
from prometheus_client import CollectorRegistry, Gauge, push_to_gateway
from prometheus_client.exposition import basic_auth_handler

def my_auth_handler(url, method, timeout, headers, data):
    username = 'foobar'
    password = 'secret123'
    return basic_auth_handler(url, method, timeout, headers, data, username, password)
registry = CollectorRegistry()
g = Gauge('job_last_success_unixtime', 'Last time a batch job successfully finished', registry=registry)
g.set_to_current_time()
push_to_gateway('localhost:9091', job='batchA', registry=registry, handler=my_auth_handler)
```

# pushgateway로 보내기 전에 데이터 압축하기
Pushgateway(버전 >= 1.5.0)는 gzip과 snappy 압축(v > 1.6.0)을 지원합니다. 이는 네트워크가 제약된 환경에서 도움이 될 수 있습니다.
푸시 요청을 압축하려면 `compression` 인수를 `'gzip'` 또는 `'snappy'`로 설정합니다.

```python
push_to_gateway(
    'localhost:9091',
    job='batchA',
    registry=registry,
    handler=my_auth_handler,
    compression='gzip',
)
```
Snappy 압축에는 선택적 [`python-snappy`](https://github.com/andrix/python-snappy) 패키지가 필요합니다.

특수한 핸들러로 푸시 게이트웨이를 사용할 때 TLS 인증도 지원됩니다.

```python
from prometheus_client import CollectorRegistry, Gauge, push_to_gateway
from prometheus_client.exposition import tls_auth_handler


def my_auth_handler(url, method, timeout, headers, data):
    certfile = 'client-crt.pem'
    keyfile = 'client-key.pem'
    return tls_auth_handler(url, method, timeout, headers, data, certfile, keyfile)

registry = CollectorRegistry()
g = Gauge('job_last_success_unixtime', 'Last time a batch job successfully finished', registry=registry)
g.set_to_current_time()
push_to_gateway('localhost:9091', job='batchA', registry=registry, handler=my_auth_handler)
```

## API 레퍼런스

### `push_to_gateway(gateway, job, registry, grouping_key=None, timeout=30, handler=default_handler, compression=None)`

pushgateway로 메트릭을 푸시하며, 작업과 그룹화 키가 같은 모든 메트릭을 대체합니다. HTTP `PUT` 메서드를 사용합니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `gateway` | `str` | 필수 | pushgateway의 URL. 스킴을 제공하지 않으면 `http://`로 간주합니다. |
| `job` | `str` | 필수 | 푸시되는 모든 메트릭에 붙는 `job` 레이블의 값. |
| `registry` | `Collector` | 필수 | 메트릭을 푸시할 레지스트리. 일반적으로 `CollectorRegistry` 인스턴스입니다. |
| `grouping_key` | `Optional[Dict[str, Any]]` | `None` | 그룹을 식별하는 추가 레이블. 자세한 내용은 [Pushgateway 문서](https://github.com/prometheus/pushgateway/blob/master/README.md)를 참고하세요. |
| `timeout` | `Optional[float]` | `30` | 요청을 중단하기까지의 시간(초). 타임아웃을 두지 않으려면 `None`을 전달합니다. |
| `handler` | `Callable` | `default_handler` | HTTP 요청을 수행하는 함수. 아래의 [핸들러](#handlers)를 참고하세요. |
| `compression` | `Optional[str]` | `None` | 보내기 전에 페이로드를 압축합니다. `'gzip'` 또는 `'snappy'`를 받습니다. Snappy에는 [`python-snappy`](https://github.com/andrix/python-snappy) 패키지가 필요합니다. |

### `pushadd_to_gateway(gateway, job, registry, grouping_key=None, timeout=30, handler=default_handler, compression=None)`

pushgateway로 메트릭을 푸시하며, 이름, 작업, 그룹화 키가 같은 메트릭만 대체합니다. HTTP `POST` 메서드를 사용합니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `gateway` | `str` | 필수 | pushgateway의 URL. |
| `job` | `str` | 필수 | 푸시되는 모든 메트릭에 붙는 `job` 레이블의 값. |
| `registry` | `Optional[Collector]` | 필수 | 메트릭을 푸시할 레지스트리. 기본 `REGISTRY`를 사용하려면 `None`을 전달합니다. |
| `grouping_key` | `Optional[Dict[str, Any]]` | `None` | 그룹을 식별하는 추가 레이블. |
| `timeout` | `Optional[float]` | `30` | 요청을 중단하기까지의 시간(초). 타임아웃을 두지 않으려면 `None`을 전달합니다. |
| `handler` | `Callable` | `default_handler` | HTTP 요청을 수행하는 함수. |
| `compression` | `Optional[str]` | `None` | 페이로드를 압축합니다. `'gzip'` 또는 `'snappy'`를 받습니다. |

### `delete_from_gateway(gateway, job, grouping_key=None, timeout=30, handler=default_handler)`

주어진 작업과 그룹화 키에 대한 메트릭을 pushgateway에서 삭제합니다. HTTP `DELETE` 메서드를 사용합니다. `registry`나 `compression` 매개변수는 없습니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `gateway` | `str` | 필수 | pushgateway의 URL. |
| `job` | `str` | 필수 | 삭제할 그룹을 식별하는 `job` 레이블의 값. |
| `grouping_key` | `Optional[Dict[str, Any]]` | `None` | 그룹을 식별하는 추가 레이블. |
| `timeout` | `Optional[float]` | `30` | 요청을 중단하기까지의 시간(초). 타임아웃을 두지 않으려면 `None`을 전달합니다. |
| `handler` | `Callable` | `default_handler` | HTTP 요청을 수행하는 함수. |

### `instance_ip_grouping_key()`

`instance` 레이블이 현재 호스트의 IP 주소로 설정된 그룹화 키 딕셔너리를 반환합니다. 매개변수를 받지 않습니다.

```python
from prometheus_client.exposition import instance_ip_grouping_key

push_to_gateway('localhost:9091', job='batchA', registry=registry,
                grouping_key=instance_ip_grouping_key())
```

## 핸들러

핸들러는 다음 시그니처를 가진 호출 가능 객체입니다.

```python
def my_handler(url, method, timeout, headers, data):
    # url: str — full request URL
    # method: str — HTTP method (PUT, POST, DELETE)
    # timeout: Optional[float] — seconds before aborting, or None
    # headers: List[Tuple[str, str]] — HTTP headers to include
    # data: bytes — request body
    ...
    return callable_that_performs_the_request
```

핸들러는 실제 HTTP 요청을 수행하고 실패하면 예외(예: `IOError`)를 발생시키는, 인수가 없는 호출 가능 객체를 반환해야 합니다. `prometheus_client.exposition`에는 내장 핸들러 세 개가 있습니다.

### `default_handler`

표준 HTTP/HTTPS 핸들러입니다. 모든 푸시 함수에서 기본적으로 사용됩니다.

### `basic_auth_handler(url, method, timeout, headers, data, username=None, password=None)`

`default_handler`를 감싸고 HTTP 기본 인증 헤더를 추가합니다.

| 추가 매개변수 | 타입 | 기본값 | 설명 |
|----------------|------|---------|-------------|
| `username` | `Optional[str]` | `None` | HTTP 기본 인증 사용자 이름. |
| `password` | `Optional[str]` | `None` | HTTP 기본 인증 비밀번호. |

### `tls_auth_handler(url, method, timeout, headers, data, certfile, keyfile, cafile=None, protocol=ssl.PROTOCOL_TLS_CLIENT, insecure_skip_verify=False)`

TLS 클라이언트 인증서 인증을 사용해 HTTPS로 요청을 수행합니다.

| 추가 매개변수 | 타입 | 기본값 | 설명 |
|----------------|------|---------|-------------|
| `certfile` | `str` | 필수 | 클라이언트 인증서 PEM 파일의 경로. |
| `keyfile` | `str` | 필수 | 클라이언트 개인 키 PEM 파일의 경로. |
| `cafile` | `Optional[str]` | `None` | 서버 검증을 위한 CA 인증서 파일의 경로. 설정하지 않으면 시스템 기본값을 사용합니다. |
| `protocol` | `int` | `ssl.PROTOCOL_TLS_CLIENT` | SSL/TLS 프로토콜 버전. |
| `insecure_skip_verify` | `bool` | `False` | 서버 인증서 검증을 건너뜁니다. 통제된 환경에서만 사용하세요. |

### `passthrough_redirect_handler`

`default_handler`와 비슷하지만 `PUT`과 `POST`를 포함한 모든 HTTP 메서드에 대해 자동으로 리디렉션을 따릅니다. 리디렉션 응답의 출처를 제어하거나 신뢰하는 경우에만 사용하세요.
