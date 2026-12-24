<!-- 원문: https://prometheus.github.io/client_python/instrumenting/info/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Info

Info는 빌드 버전, 설정, 환경 메타데이터처럼 타깃을 설명하는 키-값 쌍을 추적합니다. 값은 정적입니다. 한 번 설정하면 메트릭은 모든 키-값 쌍을 레이블로 갖고 값이 항상 1인 단일 시계열을 출력합니다.

```python
from prometheus_client import Info
i = Info('my_build_version', 'Description of info')
i.info({'version': '1.2.3', 'buildhost': 'foo@bar'})
```

Info는 메트릭마다 하나의 시계열을 노출합니다.

- `<name>_info{<key>="<value>", ...}` - 항상 1이며, 키-값 쌍은 레이블이 됩니다.

참고: Info 메트릭은 다중 프로세스 모드에서 작동하지 않습니다.

## 생성자

```python
Info(name, documentation, labelnames=(), namespace='', subsystem='', unit='', registry=REGISTRY)
```

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `name` | `str` | 필수 | 메트릭 이름. 시계열을 노출할 때 `_info` 접미사가 자동으로 덧붙습니다. |
| `documentation` | `str` | 필수 | `/metrics` 출력과 Prometheus UI에 표시되는 도움말 텍스트. |
| `labelnames` | `Iterable[str]` | `()` | 이 메트릭의 레이블 이름. [레이블](labels.md)을 참고하세요. `.info()`에 전달하는 키는 이 레이블 이름과 겹치지 않아야 합니다. |
| `namespace` | `str` | `''` | 선택적 접두사. |
| `subsystem` | `str` | `''` | 선택적 중간 구성 요소. |
| `unit` | `str` | `''` | 지원되지 않으며 `ValueError`를 발생시킵니다. Info 메트릭은 단위를 가질 수 없습니다. |
| `registry` | `CollectorRegistry` | `REGISTRY` | 등록할 레지스트리. 등록을 건너뛰려면 `None`을 전달합니다. 전역 레지스트리에 넣고 싶지 않은 메트릭을 만드는 테스트에서 유용합니다. |

`namespace`, `subsystem`, `name`은 밑줄로 결합되어 전체 메트릭 이름을 구성합니다.

```python
# namespace='myapp', subsystem='http', name='build'
# produces: myapp_http_build_info
Info('build', 'Build information', namespace='myapp', subsystem='http')
```

## 메서드

### `info(val)`

이 메트릭의 키-값 쌍을 설정합니다. `val`은 `dict[str, str]`이어야 하며 키와 값이 모두 문자열이어야 합니다. 키는 메트릭의 레이블 이름과 겹치지 않아야 하고 값은 `None`일 수 없습니다. `info()`를 다시 호출하면 이전 값을 덮어씁니다.

```python
i.info({'version': '1.4.2', 'revision': 'abc123', 'branch': 'main'})
```

## 레이블

`.labels()`, `.remove()`, `.remove_by_labels()`, `.clear()`를 사용하는 방법은 [레이블](labels.md)을 참고하세요.

## 실제 예제

대시보드에서 버전을 기준으로 조인할 수 있도록 애플리케이션 빌드 메타데이터 노출:

```python
from prometheus_client import Info, start_http_server

BUILD_INFO = Info(
    'build',
    'Application build information',
    namespace='myapp',
)

BUILD_INFO.info({
    'version': '1.4.2',
    'revision': 'abc123def456',
    'branch': 'main',
    'build_date': '2024-01-15',
})

if __name__ == '__main__':
    start_http_server(8000)  # exposes metrics at http://localhost:8000/metrics
    # ... start your application ...
```

이는 다음을 생성합니다.

```
myapp_build_info{branch="main",build_date="2024-01-15",revision="abc123def456",version="1.4.2"} 1.0
```
