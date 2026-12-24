<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/observability/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# OpenTelemetry로 시맨틱 캐시 관찰하기

RedisVL은 [OpenTelemetry](https://opentelemetry.io/)를 통해 `SemanticCache`가 하는 일을 보고할 수 있습니다. 임베딩 시간과 검색 시간을 분리하는 모든 조회의 트레이스, 적중률, 그리고 적중과 미스를 가리지 않고 모든 조회에서 가장 가까운 일치 항목의 거리를 보고합니다. 이 마지막 신호가 `distance_threshold`를 튜닝하는 데 필요한 것입니다.

RedisVL은 OpenTelemetry API에만 의존합니다. SDK와 익스포터는 애플리케이션이 소유하며, 이를 구성할 때까지 RedisVL은 아무것도 내보내지 않습니다. SDK를 구성하지 않은 경우, Apple M4 Pro에서 측정했을 때 계측은 임베딩하는 조회에 약 11 µs를 추가합니다.

`LangCacheSemanticCache`는 구현하는 작업에 대해 같은 작업 스팬과 소요 시간 포인트를 내보냅니다. [LangCache]()에서 설명하는 이유로 검색 스팬과 거리는 없습니다.

캐시 자체를 사용하는 방법은 [LLM 응답 캐싱하기](https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/../llmcache/)를 참고하세요.

## 설치

`otel` 추가 패키지와 함께 RedisVL을 설치하고, SDK와 원하는 익스포터도 설치합니다(`LangCacheSemanticCache` 배포에는 `langcache` 추가 패키지도 더합니다).

```bash
pip install "redisvl[otel]" "opentelemetry-sdk>=1.32" opentelemetry-exporter-otlp-proto-http
```

`opentelemetry-sdk` 1.32.0 이상을 사용하세요. RedisVL의 히스토그램에는 버킷 조언이 포함되어 있는데, 이전 SDK 릴리스는 OTLP로 내보낼 때 이를 버리거나(1.31.0에서 수정됨) 첫 번째 히스토그램의 조언만 적용합니다(1.32.0에서 수정됨).

## SDK 구성하기

애플리케이션을 시작할 때 전역 트레이서 및 미터 프로바이더를 한 번 설정합니다. 캐시를 그 전에 만들든 후에 만들든 RedisVL이 자동으로 이를 사용하며, RedisVL 전용으로 호출할 것은 없습니다.

```python
from opentelemetry import metrics, trace
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

from redisvl.extensions.cache.llm import SemanticCache
from redisvl.utils.vectorize import HFTextVectorizer

tracer_provider = TracerProvider()
tracer_provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter()))
trace.set_tracer_provider(tracer_provider)

metrics.set_meter_provider(
    MeterProvider(metric_readers=[PeriodicExportingMetricReader(OTLPMetricExporter())])
)

cache = SemanticCache(
    name="llmcache",
    vectorizer=HFTextVectorizer(model="redis/langcache-embed-v2"),
    redis_url="redis://localhost:6379",
)
cache.store(prompt="What is the capital of France?", response="Paris")
cache.check(prompt="What's the capital of France?")
```

OTLP 익스포터는 `OTEL_EXPORTER_OTLP_ENDPOINT`를 설정하지 않으면 `http://localhost:4318`로 전송하므로, 그곳에서 OpenTelemetry Collector를 실행하거나 OTLP를 받는 백엔드를 가리키게 하세요. 수신하는 것이 없으면 익스포터가 연결 오류를 로깅하고 재시도하여 종료가 지연될 수 있지만, 애플리케이션은 계속 동작합니다.

모든 RedisVL 텔레메트리는 계측 범위 `redisvl`을 사용하며, RedisVL의 버전과 대상으로 하는 시맨틱 규칙 스키마 URL이 함께 들어갑니다.

## RedisVL이 내보내는 것

### 스팬

각 `check`, `store`, `update`, `drop` 호출은 스팬 트리를 생성합니다. 조회는 다음과 같은 모습입니다.

```default
semantic_cache.check     INTERNAL
├── embeddings {model}   CLIENT
└── retrieval {index}    CLIENT
```

`store`, `update`, `drop`은 `semantic_cache.store`, `semantic_cache.update`, `semantic_cache.drop`을 생성하며, 비동기 메서드는 동기 형태와 같은 트리를 생성합니다. 임베딩 스팬은 작업이 프롬프트를 임베딩할 때만 있습니다. 미리 계산된 `vector`를 받은 `check`나 `store`에는 없으며, `update`와 `drop`은 절대 임베딩하지 않습니다. 임베딩 스팬은 벡터라이저에서 나오므로 `SemanticRouter`, `SemanticMessageHistory`, 그리고 `embed`와 `embed_many`의 직접 호출도 이를 생성합니다.

| 스팬 | 속성 | 값 |
|----------------------|-----------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `semantic_cache.*`   | `redisvl.cache.name`                          | 캐시 이름 |
|                      | `redisvl.cache.result`                        | `hit` 또는 `miss`. `check`에만 있음 |
| `embeddings {model}` | `gen_ai.operation.name`                       | `embeddings`                                                                                                                                                       |
|                      | `gen_ai.provider.name`                        | 예: `openai`, `azure.ai.openai`, `cohere`, `mistral_ai`, `gcp.vertex_ai`, `gcp.gemini` 또는 `aws.bedrock`. 다른 벡터라이저는 `hf`와 같은 자체 타입을 보고함 |
|                      | `gen_ai.request.model`                        | 벡터라이저의 모델 |
|                      | `gen_ai.embeddings.dimension.count`           | 알려진 경우 벡터라이저의 차원 |
|                      | `redisvl.embeddings_cache.result`             | `hit`, `miss` 또는 배치의 경우 `partial`. 벡터라이저에 `EmbeddingsCache`가 있고 호출에서 `skip_cache=True`를 전달하지 않을 때만 있음 |
| `retrieval {index}`  | `gen_ai.operation.name`                       | `retrieval`                                                                                                                                                        |
|                      | `gen_ai.data_source.id`, `db.collection.name` | 인덱스 이름 |
|                      | `gen_ai.retrieval.top_k`                      | `num_results`                                                                                                                                                      |
|                      | `db.system.name`                              | `redis`                                                                                                                                                            |
|                      | `db.operation.name`                           | `FT.SEARCH`                                                                                                                                                        |
|                      | `redisvl.cache.distance_threshold`            | 조회에 사용한 임곗값 |
|                      | `redisvl.cache.distance`                      | 후보가 있었던 경우 가장 가까운 후보의 거리 |

실패한 작업은 통과하는 모든 RedisVL 스팬에 오류 상태와 `error.type`을 설정합니다. `error.type`은 예외의 클래스이며, 내장 예외가 아니면 `redis.exceptions.ConnectionError`처럼 앞에 모듈이 붙습니다.

### 메트릭

| 메트릭 | 단위 | 속성 | 기록 대상 |
|---------------------------------------------|--------|-----------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| `redisvl.semantic_cache.operation.duration` | `s`    | `redisvl.cache.name`, `redisvl.cache.operation`, `redisvl.cache.result`(`check`의 경우), `error.type`(실패 시) | 동기 또는 비동기의 모든 `check`, `store`, `update`, `drop` |
| `redisvl.semantic_cache.distance`           | `1`    | `redisvl.cache.name`, `redisvl.cache.result`                                                                    | 후보를 하나 이상 찾은 모든 완료된 조회 |
| `gen_ai.client.operation.duration`          | `s`    | `gen_ai.operation.name`, `gen_ai.provider.name`, `gen_ai.request.model`, `error.type`(실패 시) | 제공자에 도달하는 모든 임베딩 호출. 임베딩 캐시 적중은 제외. 하나의 `embed_many` 호출은 모든 배치를 포함하는 포인트 하나를 기록함 |

카운터는 없습니다. 소요 시간 히스토그램의 개수가 작업 수입니다. 로컬 Redis에 대한 조회는 임베딩 전에 약 250 µs가 걸리므로 캐시 작업 버킷은 100 µs에서 시작하고, 임베딩 소요 시간 버킷은 GenAI 규칙의 조언에 따라 10 ms부터 시작합니다. 거리 버킷은 0.1까지는 0.01 너비이고, 그 후로는 최대 코사인 거리인 2까지 더 성깁니다. 이 중 무엇이든 변경하려면 SDK [View](https://opentelemetry.io/docs/languages/python/instrumentation/#metrics)를 사용하세요.

`gen_ai.*` 네임스페이스의 이름은 OpenTelemetry GenAI 규칙을 따릅니다. 이 규칙은 아직 Development 상태이며 향후 릴리스에서 변경될 수 있습니다.

## LangCache

LangCache 서비스의 수명 종료가 가까워지고 있으므로 `LangCacheSemanticCache`는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 무엇을 사용해야 하는지는 [LLM 캐시](https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/../../api/cache/)를 참고하세요.

`LangCacheSemanticCache`는 보유한 작업을 보고합니다. `check`와 `acheck`에는 `redisvl.cache.result`가 있고, `store`와 `astore`는 `store`를 기록하며, 네 가지 `delete_by_*` 메서드는 `drop`을 기록합니다. 이 백엔드에서 `update`는 `NotImplementedError`를 발생시키므로 `update` 포인트는 기록되지 않습니다. 두 캐시를 구분하려면 `redisvl.cache.name`으로 필터링하세요.

두 가지 신호가 없으며, 모두 관리형 서비스가 검색을 실행하기 때문입니다. LangCache는 별도로 시간을 측정할 벡터 검색이 없는 하나의 HTTP 호출이므로 `retrieval` 스팬이 없고, 미스는 거리를 구할 후보를 반환하지 않으므로 `redisvl.semantic_cache.distance` 포인트가 없습니다. 아래의 튜닝에는 `SemanticCache`가 필요합니다.

## 거리 임곗값 튜닝하기

결과별로 나눈 거리 히스토그램은 조회가 임곗값(기본값 0.1)에 얼마나 가까이 오는지 보여 줍니다.

| 패턴 | 시사하는 것 | 해야 할 일 |
|-----------------------------------------|---------------------------------------------------|---------------------------------------------------------------------|
| 임곗값 바로 위에 미스가 몰려 있음 | 일부는 캐시가 거부하고 있는 거의 중복된 항목일 수 있음 | 진짜 중복을 적중으로 바꾸기 위해 임곗값을 완화하는 것을 고려 |
| 임곗값 바로 아래에 적중이 몰려 있음 | 잘못되었을 가능성이 가장 높은 일치 항목임 | 적중률을 희생하고 정확도를 얻기 위해 임곗값을 강화하는 것을 고려 |
| 미스가 임곗값보다 훨씬 위에 퍼져 있음 | 정말로 새로운 프롬프트 | 없음: 어떤 임곗값으로도 처리할 수 없음 |

히트맵으로 나타낸 미스의 거리는 다음과 같습니다.

```promql
sum by (le) (rate(redisvl_semantic_cache_distance_bucket{redisvl_cache_result="miss"}[1h]))
```

임곗값 0.1에서 0.05 이내에 있는 미스의 비율은 다음과 같습니다.

```promql
sum(rate(redisvl_semantic_cache_distance_bucket{redisvl_cache_result="miss", le="0.15"}[1h]))
/
sum(rate(redisvl_semantic_cache_distance_count{redisvl_cache_result="miss"}[1h]))
```

이 비율은 후보를 찾은 미스만 셉니다. 필터가 모든 항목을 제외했거나 빈 캐시에 대해 실행된 조회는 거리를 기록하지 않습니다. `le` 값은 버킷 경계 중 하나여야 하며, `0.23`처럼 그 사이의 값은 아무것도 반환하지 않습니다. 이 메트릭은 조회에 어떤 임곗값을 사용했는지 기록하지 않으므로, 임곗값을 변경한 후에는 변경 전후의 기간을 섞지 말고 비교하세요.

거리로는 일치가 올바른지 알 수 없습니다. 임곗값을 옮기기 전에 [개인 정보 보호]()에서 설명하는 대로 콘텐츠 캡처를 켜고 해당 거리에 있는 프롬프트를 살펴보세요.

## 시작용 쿼리

이러한 PromQL 쿼리는 OpenTelemetry Prometheus 익스포터가 생성하는 이름을 사용합니다. 다른 파이프라인은 이름을 다르게 변환할 수 있으므로 먼저 백엔드의 메트릭 이름을 확인하세요.

캐시별 적중률은 다음과 같습니다.

```promql
(
  sum by (redisvl_cache_name) (rate(redisvl_semantic_cache_operation_duration_seconds_count{redisvl_cache_operation="check", redisvl_cache_result="hit"}[5m]))
  or
  0 * sum by (redisvl_cache_name) (rate(redisvl_semantic_cache_operation_duration_seconds_count{redisvl_cache_operation="check", redisvl_cache_result="miss"}[5m]))
)
/
sum by (redisvl_cache_name) (rate(redisvl_semantic_cache_operation_duration_seconds_count{redisvl_cache_operation="check", redisvl_cache_result=~"hit|miss"}[5m]))
```

`or` 항은 적중한 적이 없는 캐시에 0을 보고합니다. 그렇지 않으면 이러한 캐시는 `hit` 시계열이 없어 결과에서 빠집니다. 실패한 확인에는 `error.type`이 있고 결과가 없으므로 어느 쪽에도 집계되지 않습니다.

작업별 95번째 백분위수 소요 시간은 다음과 같습니다.

```promql
histogram_quantile(0.95, sum by (le, redisvl_cache_operation) (rate(redisvl_semantic_cache_operation_duration_seconds_bucket[5m])))
```

제공자 및 모델별 95번째 백분위수 임베딩 지연 시간은 다음과 같습니다.

```promql
histogram_quantile(0.95, sum by (le, gen_ai_provider_name, gen_ai_request_model) (rate(gen_ai_client_operation_duration_seconds_bucket{gen_ai_operation_name="embeddings"}[5m])))
```

## 로컬 스택으로 살펴보기

리포지토리의 [`docs/user_guide/how_to_guides/observability-stack`](https://github.com/redis/redis-vl-python/tree/main/docs/user_guide/how_to_guides/observability-stack)에는 이 모든 것을 자신의 컴퓨터에서 시도해 볼 수 있는 Docker Compose 스택이 있습니다. 로컬 전용입니다. 모든 포트가 `127.0.0.1`에서 수신하며, Grafana는 접근할 수 있는 누구나 로그인하지 않고 대시보드를 편집하고 저장할 수 있게 합니다. 저장된 변경 사항은 Grafana 컨테이너에 있으므로 `docker compose down`을 실행하면 버려집니다. 사용자 정의한 대시보드를 보관하려면 대시보드의 **Export** > **Export as JSON**을 사용하세요.

```bash
cd docs/user_guide/how_to_guides/observability-stack
docker compose up -d
```

작업을 마치면 `docker compose down -v`가 스택을 중지하고 저장한 메트릭을 삭제합니다.

| 서비스 | 주소 | 역할 |
|-------------------------|-----------------------------------------------------|--------------------------------------------------------------------------------------------|
| Redis 8                 | `localhost:6379`, 또는 설정한 경우 `REDIS_PORT` | 캐시의 데이터베이스 |
| OpenTelemetry Collector | `localhost:4318`(HTTP) 및 `localhost:4317`(gRPC) | 애플리케이션에서 OTLP를 수신하여 메트릭은 Prometheus에, 트레이스는 Jaeger에 전달 |
| Prometheus              | [http://localhost:9090](http://localhost:9090)      | 메트릭 저장 |
| Jaeger                  | [http://localhost:16686](http://localhost:16686)    | 트레이스 저장 및 표시 |
| Grafana                 | [http://localhost:3000](http://localhost:3000)      | 시작용 대시보드로 열림 |

이를 채우려면 `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318`을 설정하고 [텔레메트리로 시맨틱 캐시 튜닝하기](https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/../semantic_cache_observability/) 노트북을 실행합니다. 마지막 셀은 3분 동안 조회를 보냅니다.

시작용 대시보드인 **RedisVL Semantic Cache**에는 네 개의 행이 있습니다.

- **Hit rate**: 선택한 범위 전체와 시간에 따른 캐시별 적중률, 그리고 결과별 초당 조회 수.
- **Threshold tuning**: 미스와 적중의 가장 가까운 거리 히트맵과 두 개의 "what if" 패널. 하나는 더 느슨한 임곗값이었다면 제공했을 미스의 비율을, 다른 하나는 더 엄격한 임곗값이었다면 거부했을 적중의 비율을 보여 줍니다. 버킷 경계만 제공하는 대시보드의 **Looser threshold** 및 **Tighter threshold** 변수로 후보 임곗값을 선택하세요.
- **Latency**: 작업 및 임베딩 백분위수와 redis-py의 `FT.SEARCH` 및 `PIPELINE` 지연 시간. 주의 사항은 다음 절에 있습니다.
- **Traces**: Jaeger에 있는 서비스의 최근 조회와 가장 느린 조회에 대한 링크.

대시보드를 다른 곳에서 사용하려면 [`grafana/semantic-cache.json`](https://github.com/redis/redis-vl-python/blob/main/docs/user_guide/how_to_guides/observability-stack/grafana/semantic-cache.json)을 자체 Grafana로 가져오고, **Metrics** 변수에서 Prometheus 데이터 소스를 선택하고, **Jaeger URL**을 트레이스 UI로 설정합니다. 이 대시보드의 쿼리는 Collector의 Prometheus 익스포터 이름과 Prometheus의 `honor_labels: true`를 예상하므로 `job`이 애플리케이션의 `service.name`이 됩니다.

## redis-py 자체 메트릭 추가하기

redis-py 7.4 이상은 연결과 명령에 대한 자체 OpenTelemetry 메트릭을 제공합니다. RedisVL은 이를 절대 초기화하지 않으므로 미터 프로바이더를 설정한 후 직접 켜세요. 명령 지연 시간은 기본 그룹에 없습니다.

```python
from redis.observability import MetricGroup, OTelConfig, get_observability_instance

get_observability_instance().init(
    OTelConfig(
        metric_groups=[
            MetricGroup.CONNECTION_BASIC,
            MetricGroup.RESILIENCY,
            MetricGroup.COMMAND,
        ]
    )
)
```

redis-py는 스팬 없이 메트릭만 내보내므로, RedisVL은 검색 자체를 `retrieval` 스팬으로 추적합니다.

명령 지연 시간은 `db.operation.name`으로 레이블이 지정된 `db.client.operation.duration`으로 도착합니다. 조회의 검색은 `FT.SEARCH`입니다. 캐시에 TTL이 있으면 적중의 갱신은 하나의 파이프라인으로 전송되어 `PIPELINE`으로 기록되며, 모든 `store`도 마찬가지입니다. 어느 쪽에도 캐시 이름이 없으며, 둘 다 프로세스가 보내는 다른 모든 검색과 파이프라인을 포함합니다.

redis-py는 메트릭에 이전의 `db.system` 속성으로 레이블을 지정하고, RedisVL의 스팬은 현재 시맨틱 규칙에서 이를 대체하는 `db.system.name`을 사용합니다. 둘 다 값은 `redis`이므로, 조인할 때는 각 계층이 내보내는 이름으로 일치시키세요.

OpenAI SDK용 계측처럼 제공자 자체의 GenAI 계측도 실행한다면 둘 다 같은 임베딩 호출을 보고할 수 있습니다. 중첩된 클라이언트 스팬과, 해당 라이브러리의 계측 범위 아래에 있는 두 번째 `gen_ai.client.operation.duration` 포인트 집합을 예상하세요.

## 개인 정보 보호와 콘텐츠 캡처

기본적으로 RedisVL은 어떤 스팬, 이벤트, 메트릭에도 프롬프트, 응답, 메타데이터 또는 필터 값을 기록하지 않습니다. 예외 메시지에는 프롬프트 텍스트가 들어 있을 수 있으므로 스팬에 예외 메시지도 절대 기록하지 않으며, 실패는 예외의 클래스만 기록합니다. 캐시 이름과 모델 식별자는 내보내므로, 캐시 이름에 테넌트 또는 사용자 ID를 넣지 마세요.

캐시가 무엇과 일치했는지 보려면 다음을 설정합니다.

```bash
export OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=SPAN_ONLY
```

`SPAN_ONLY` 또는 `SPAN_AND_EVENT`를 사용하면 `retrieval` 스팬은 다음도 기록합니다.

- `gen_ai.retrieval.query.text`: 프롬프트. 벡터와 함께 전달된 경우에도 조회에 프롬프트가 전달되었다면 항상 기록합니다.
- `gen_ai.retrieval.documents`: 후보의 항목 ID와 점수의 JSON 목록. 각 `score`는 코사인 유사도인 `1 - distance`이므로, GenAI 규칙이 관련성 점수를 정의하는 것처럼 높을수록 더 가깝습니다. 가장 가까운 원시 거리는 `redisvl.cache.distance`에 유지됩니다. 항목 ID는 저장된 프롬프트와 필터의 솔트 없는 SHA-256 해시이므로 이 역시 콘텐츠로 취급하세요.

RedisVL은 응답 텍스트를 절대 기록하지 않지만 이 변수는 프로세스 전체에 적용됩니다. 이를 읽는 다른 GenAI 계측도 프롬프트와 응답을 기록하기 시작할 수 있습니다. 일부 다른 계측과 달리 RedisVL은 `true`를 스팬 모드로 취급하지 않으며, 안정성 옵트인이 필요하지 않습니다. 첫 번째 캐시 조회에서 변수를 한 번 읽습니다.

프롬프트에는 개인 정보가 포함될 수 있습니다. 프로덕션 트래픽을 다른 곳으로 복사하지 말고 제자리에서 콘텐츠를 캡처하고, 프롬프트 데이터를 보관하도록 승인된 트레이스 백엔드로만 보내고, 샘플링하여 양을 제한하고, 필요한 것을 얻으면 캡처를 다시 끄세요. 끄려면 다시 시작해야 합니다.

## 끄기

애플리케이션의 나머지 텔레메트리는 유지하면서 RedisVL의 텔레메트리만 중단하려면 다음을 설정합니다.

```bash
export REDISVL_OTEL_DISABLED=true
```

`true`(대소문자 구분 안 함)만 이를 비활성화합니다. RedisVL은 텔레메트리를 처음 기록할 때 변수를 한 번 읽으므로 애플리케이션을 시작하기 전에 설정하세요.
