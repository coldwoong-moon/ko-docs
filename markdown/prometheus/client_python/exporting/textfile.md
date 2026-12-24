<!-- 원문: https://prometheus.github.io/client_python/exporting/textfile/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Node exporter textfile 수집기

[textfile 수집기](https://github.com/prometheus/node_exporter#textfile-collector)를 사용하면 Node exporter를 통해 머신 수준의 통계를 내보낼 수 있습니다.

이는 크론 작업을 모니터링하거나, Node exporter가 지원하지 않거나 스크레이프마다 수행하는 것이 타당하지 않은(예를 들어 하위 프로세스가 관련된 모든 것) 머신 시스템 메트릭을 노출하는 크론 작업을 작성하는 데 유용합니다.

```python
from prometheus_client import CollectorRegistry, Gauge, write_to_textfile

registry = CollectorRegistry()
g = Gauge('raid_status', '1 if raid array is okay', registry=registry)
g.set(1)
write_to_textfile('/configured/textfile/path/raid.prom', registry)
```

기본 레지스트리에는 프로세스 수집기의 메트릭 같은 다른 메트릭이 들어 있을 수 있으므로 별도의 레지스트리를 사용합니다.

## API 레퍼런스

### `write_to_textfile(path, registry, escaping='allow-utf-8', tmpdir=None)`

레지스트리의 메트릭을 Prometheus 텍스트 형식으로 파일에 씁니다.

파일은 원자적으로 기록됩니다. 메트릭은 먼저 `path`와 같은 디렉터리(또는 제공된 경우 `tmpdir`)의 임시 파일에 기록된 다음, 이름을 바꿔 제자리에 놓입니다. 이렇게 하면 Node exporter가 일부만 기록된 파일을 읽는 것을 막을 수 있습니다.

| 매개변수 | 타입 | 기본값 | 설명 |
|-----------|------|---------|-------------|
| `path` | `str` | 필수 | 대상 파일 경로. Node exporter textfile 수집기가 처리하려면 `.prom`으로 끝나야 합니다. |
| `registry` | `Collector` | 필수 | 메트릭을 기록할 레지스트리. |
| `escaping` | `str` | `'allow-utf-8'` | 메트릭과 레이블 이름의 이스케이프 방식. 허용되는 값: `'allow-utf-8'`, `'underscores'`, `'dots'`, `'values'`. |
| `tmpdir` | `Optional[str]` | `None` | 원자적 쓰기 중에 사용하는 임시 파일의 디렉터리. 기본값은 `path`와 같은 디렉터리입니다. 제공하는 경우 `path`와 같은 파일 시스템에 있어야 합니다. |

`None`을 반환합니다. 파일을 쓸 수 없으면 예외를 발생시키며, 실패 시 임시 파일은 자동으로 정리됩니다.
