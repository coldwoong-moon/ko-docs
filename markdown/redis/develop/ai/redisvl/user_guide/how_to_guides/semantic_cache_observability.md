<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/semantic_cache_observability/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 텔레메트리로 시맨틱 캐시 튜닝하기

이 노트북에서는 작은 FAQ 캐시를 실행하고, 다양한 조회를 보내고, RedisVL이 [OpenTelemetry](https://opentelemetry.io/)를 통해 내보내는 텔레메트리를 다시 읽습니다. 여기에는 모든 조회의 트레이스, 적중률, 그리고 적중과 미스를 가리지 않고 모든 조회에서 가장 가까운 일치 항목의 거리가 포함됩니다. 마지막 부분에서는 이 거리를 사용하여 `distance_threshold` 변경을 저울질합니다.

[OpenTelemetry로 시맨틱 캐시 관찰하기](observability.md)는 여기에서 사용하는 모든 스팬, 메트릭, 속성에 대한 레퍼런스입니다.

## 필수 조건

- `otel` 추가 패키지를 포함한 RedisVL, OpenTelemetry SDK, sentence-transformers: `pip install "redisvl[otel]" "opentelemetry-sdk>=1.32" sentence-transformers`
- 로컬 스택에만 필요: OTLP 익스포터(`pip install opentelemetry-exporter-otlp-proto-http`)와 명령 메트릭을 위한 redis-py 7.4 이상
- `localhost:6379`에서 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud)), 또는 `REDIS_URL` 설정

같은 텔레메트리를 Grafana에서 보려면 안내서의 [로컬 스택으로 살펴보기](observability.md#explore-with-a-local-stack) 절에 설명된 로컬 스택을 시작하고, Jupyter를 시작하기 전에 `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318`을 설정하세요. 설정하지 않으면 모든 것이 메모리에 남습니다.

## 배울 내용

- 애플리케이션이 OpenTelemetry를 구성하는 방법과 RedisVL에 그 이상이 필요하지 않은 이유
- 하나의 캐시 조회가 트레이스로 어떻게 보이는지
- 메트릭에서 적중률과 거리 분포를 읽는 방법
- 이러한 거리를 사용하여 임곗값 변경을 판단하는 방법과 그것만으로 충분하지 않게 되는 지점

## OpenTelemetry 구성하기

RedisVL은 OpenTelemetry API에만 의존합니다. SDK는 애플리케이션이 소유합니다. 애플리케이션이 시작할 때 트레이서 프로바이더와 미터 프로바이더를 한 번 설정하면, 계측된 모든 라이브러리가 이를 사용합니다.

여기에서는 두 프로바이더가 모두 데이터를 메모리에 보관하므로 노트북이 이를 다시 읽을 수 있습니다. `OTEL_EXPORTER_OTLP_ENDPOINT`가 설정되면 OTLP로도 내보내며, 대시보드가 검색과 TTL 갱신 지연 시간을 표시할 수 있도록 redis-py 자체의 명령 메트릭이 켜집니다.

```python
import os

from opentelemetry import metrics, trace
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import (
    InMemoryMetricReader,
    PeriodicExportingMetricReader,
)
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor, SimpleSpanProcessor
from opentelemetry.sdk.trace.export.in_memory_span_exporter import (
    InMemorySpanExporter,
)

# The service name identifies this process in every backend.
resource = Resource.create({"service.name": "redisvl-semantic-cache-example"})

spans = InMemorySpanExporter()
tracer_provider = TracerProvider(resource=resource)
tracer_provider.add_span_processor(SimpleSpanProcessor(spans))

reader = InMemoryMetricReader()
metric_readers = [reader]

export_otlp = "OTEL_EXPORTER_OTLP_ENDPOINT" in os.environ
if export_otlp:
    from opentelemetry.exporter.otlp.proto.http.metric_exporter import (
        OTLPMetricExporter,
    )
    from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter

    tracer_provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter()))
    metric_readers.append(
        PeriodicExportingMetricReader(OTLPMetricExporter(), export_interval_millis=10_000)
    )

trace.set_tracer_provider(tracer_provider)
meter_provider = MeterProvider(resource=resource, metric_readers=metric_readers)
metrics.set_meter_provider(meter_provider)

if export_otlp:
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

print("Exporting over OTLP" if export_otlp else "Keeping telemetry in memory only")
```

```
Keeping telemetry in memory only
```

## FAQ 캐시 만들기

캐시는 시맨틱 캐싱용으로 학습된 임베딩 모델인 `redis/langcache-embed-v2`, 코사인 거리로 0.1인 기본 임곗값, 그리고 적중할 때마다 갱신되는 1시간의 TTL을 사용합니다. 이 셀에는 OpenTelemetry에 특화된 것이 없습니다. 캐시는 애플리케이션이 설정한 프로바이더에 보고합니다.

```python
from redisvl.extensions.cache.llm import SemanticCache
from redisvl.utils.vectorize import HFTextVectorizer

os.environ["TOKENIZERS_PARALLELISM"] = "false"

vectorizer = HFTextVectorizer(
    model="redis/langcache-embed-v2",
    cache_folder=os.getenv("SENTENCE_TRANSFORMERS_HOME"),
)
cache = SemanticCache(
    name="faq_cache",
    vectorizer=vectorizer,
    distance_threshold=0.1,
    ttl=3600,
    redis_url=os.getenv("REDIS_URL", "redis://localhost:6379"),
    overwrite=True,
)

faq = {
    "What is the capital of France?": "Paris.",
    "How do I reset my password?": "Choose 'Forgot password' on the sign-in page.",
    "What are your opening hours?": "9am to 6pm, Monday to Saturday.",
    "How long does shipping take?": "Three to five working days.",
    "Can I return an item after 30 days?": "Yes, returns are accepted up to 45 days after delivery.",
}
for prompt, response in faq.items():
    cache.store(prompt=prompt, response=response)

print(f"Stored {len(faq)} entries")
```

```
Stored 5 entries
```

## 다양한 조회 보내기

조회는 세 그룹으로 나뉩니다. 저장된 질문을 바꿔 쓴 것으로 캐시에서 제공되기를 원하는 조회, 우연히 저장된 질문에 가까이 있는 다른 질문으로 캐시에서 제공되기를 원하지 않는 조회, 그리고 관련 없는 질문입니다.

```python
lookups = {
    "How can I reset my password?": "paraphrase",
    "Which city is the capital of France?": "paraphrase",
    "What's the capital city of France?": "paraphrase",
    "What hours are you open?": "paraphrase",
    "How many days does shipping take?": "paraphrase",
    "I forgot my password, how do I reset it?": "paraphrase",
    "Can I exchange an item after 30 days?": "different question",
    "Can I return an item after 60 days?": "different question",
    "What's the weather like today?": "unrelated",
    "Recommend a good book": "unrelated",
    "How do I delete my account?": "unrelated",
}

spans.clear()
for prompt in lookups:
    cache.check(prompt=prompt)
```

`check`는 일치하는 항목 또는 빈 목록을 반환하지만 이를 결정한 거리는 절대 반환하지 않습니다. 대신 RedisVL은 텔레메트리를 통해 그 거리를 보고합니다. 각 조회의 `retrieval` 스팬에는 적중뿐 아니라 미스에서도 가장 가까운 후보의 거리인 `redisvl.cache.distance`가 있습니다. 각 조회 스팬을 해당 검색 스팬과 연결하면 거리를 알 수 있습니다.

```python
def lookup_rows(finished):
    by_trace = {}
    for span in finished:
        by_trace.setdefault(span.context.trace_id, {})[span.name.split(" ")[0]] = span
    checks = [s for s in finished if s.name == "semantic_cache.check"]
    for prompt, check in zip(lookups, sorted(checks, key=lambda s: s.start_time)):
        retrieval = by_trace[check.context.trace_id]["retrieval"]
        yield (
            prompt,
            lookups[prompt],
            check.attributes["redisvl.cache.result"],
            retrieval.attributes["redisvl.cache.distance"],
        )

rows = list(lookup_rows(spans.get_finished_spans()))
print(f"{'lookup':42} {'kind':20} {'result':6} distance")
for prompt, kind, result, distance in sorted(rows, key=lambda row: row[3]):
    print(f"{prompt:42} {kind:20} {result:6} {distance:.3f}")
```

```
lookup                                     kind                 result distance
How can I reset my password?               paraphrase           hit    0.025
Which city is the capital of France?       paraphrase           hit    0.074
What's the capital city of France?         paraphrase           hit    0.077
Can I exchange an item after 30 days?      different question   miss   0.113
How many days does shipping take?          paraphrase           miss   0.126
What hours are you open?                   paraphrase           miss   0.137
I forgot my password, how do I reset it?   paraphrase           miss   0.142
Can I return an item after 60 days?        different question   miss   0.144
How do I delete my account?                unrelated            miss   0.521
Recommend a good book                      unrelated            miss   0.632
What's the weather like today?             unrelated            miss   0.645
```

바꿔 쓴 질문 세 개는 적중합니다. 다른 세 개는 0.1을 약간 넘는 거리로 아깝게 빗나가고, 다른 질문 두 개도 같은 구간에 있습니다. 관련 없는 조회는 멀리 떨어져 있습니다. 이 패턴을 기억하세요. 아래의 임곗값 절에서 다루는 내용이 바로 이것입니다.

## 트레이스 하나 읽기

**트레이스**는 하나의 작업에 대한 기록으로, 각각 이름, 부모, 속성이 있는 시간이 측정된 단계인 **스팬**으로 이루어집니다. 모든 `check`는 두 개의 자식이 있는 `semantic_cache.check` 스팬을 생성합니다. 하나는 프롬프트 임베딩이고 다른 하나는 벡터 검색입니다.

```python
def print_trace(finished, trace_id):
    members = sorted(
        (s for s in finished if s.context.trace_id == trace_id),
        key=lambda s: s.start_time,
    )
    for span in members:
        depth = 0 if span.parent is None else 1
        duration_ms = (span.end_time - span.start_time) / 1e6
        print(f"{'    ' * depth}{span.name}  [{span.kind.name}]  {duration_ms:.2f} ms")
        for key, value in span.attributes.items():
            print(f"{'    ' * depth}    {key} = {value}")

finished = spans.get_finished_spans()
first_check = min(
    (s for s in finished if s.name == "semantic_cache.check"), key=lambda s: s.start_time
)
print_trace(finished, first_check.context.trace_id)
```

```
semantic_cache.check  [INTERNAL]  19.93 ms
    redisvl.cache.name = faq_cache
    redisvl.cache.result = hit
    embeddings redis/langcache-embed-v2  [CLIENT]  13.06 ms
        gen_ai.operation.name = embeddings
        gen_ai.provider.name = hf
        gen_ai.request.model = redis/langcache-embed-v2
        gen_ai.embeddings.dimension.count = 768
    retrieval faq_cache  [CLIENT]  2.46 ms
        gen_ai.operation.name = retrieval
        gen_ai.data_source.id = faq_cache
        gen_ai.retrieval.top_k = 1
        db.system.name = redis
        db.collection.name = faq_cache
        db.operation.name = FT.SEARCH
        redisvl.cache.distance_threshold = 0.1
        redisvl.cache.distance = 0.0253240466118
```

보통 프롬프트 임베딩이 대부분의 시간을 차지합니다. 여기에서는 로컬 모델을 실행하며, 호스팅 프로바이더를 사용하면 네트워크 호출이 됩니다. 스팬에는 프롬프트 텍스트가 기록되지 않습니다. 안내서의 [개인 정보 보호](observability.md#privacy-and-content-capture) 절에 설명된 것처럼 RedisVL은 명시적으로 선택한 경우에만 프롬프트를 수집합니다.

## 메트릭 읽기

트레이스는 단일 작업을 설명하고 **메트릭**은 이를 집계합니다. RedisVL은 캐시에 대해 두 개의 히스토그램을 기록합니다.

- `redisvl.semantic_cache.operation.duration`: 작업마다 한 점을 기록하며, `redisvl.cache.operation`으로 나뉘고 조회의 경우 `redisvl.cache.result`로도 나뉩니다. `check` 개수가 조회 수이므로 적중률도 알 수 있습니다.
- `redisvl.semantic_cache.distance`: 모든 조회의 가장 가까운 거리를 버킷으로 기록합니다.

실제 애플리케이션은 1분 정도마다 이를 내보냅니다. 여기에서는 인메모리 리더가 필요할 때 수집합니다.

```python
def histogram_points(name):
    data = reader.get_metrics_data()
    for resource_metrics in data.resource_metrics:
        for scope_metrics in resource_metrics.scope_metrics:
            for metric in scope_metrics.metrics:
                if metric.name == name:
                    yield from metric.data.data_points

lookups_by_result = {
    point.attributes["redisvl.cache.result"]: point.count
    for point in histogram_points("redisvl.semantic_cache.operation.duration")
    if point.attributes["redisvl.cache.operation"] == "check"
}
hits, misses = lookups_by_result.get("hit", 0), lookups_by_result.get("miss", 0)
print(f"{hits} hits, {misses} misses: hit rate {hits / (hits + misses):.0%}")
```

```
3 hits, 8 misses: hit rate 27%
```

거리 히스토그램은 버킷별 조회 수를 셉니다. 버킷 경계는 0.1까지 0.01 간격이고, 그 이후로는 최대 코사인 거리인 2까지 간격이 더 넓어집니다. 미스의 비어 있지 않은 버킷을 출력하면 어디에 분포하는지 볼 수 있습니다.

```python
distances = {
    point.attributes["redisvl.cache.result"]: point
    for point in histogram_points("redisvl.semantic_cache.distance")
}
miss_distances = distances["miss"]
lower = 0.0
for upper, count in zip(miss_distances.explicit_bounds, miss_distances.bucket_counts):
    if count:
        print(f"{lower:.3f} to {upper:.3f}  {'#' * count}  {count}")
    lower = upper
```

```
0.100 to 0.125  #  1
0.125 to 0.150  ####  4
0.500 to 0.750  ###  3
```

## 임곗값 변경 저울질하기

히스토그램은 "만약 이렇다면" 질문에 직접 답합니다. 더 느슨한 임곗값이었다면 오늘의 미스 중 얼마나 많은 것을 제공했을까요? 각 버킷은 개수이므로, 후보 임곗값 이하인 미스의 비율은 그 임곗값까지의 버킷 합계를 거리가 기록된 모든 미스 수로 나눈 값입니다. 필터가 모든 항목을 제외한 경우처럼 후보가 전혀 없는 미스는 거리를 기록하지 않습니다. 후보 임곗값은 버킷 경계여야 합니다.

```python
def share_of_misses_within(threshold):
    within = sum(
        count
        for upper, count in zip(miss_distances.explicit_bounds, miss_distances.bucket_counts)
        if upper <= threshold
    )
    return within / miss_distances.count

for candidate in (0.125, 0.15, 0.2):
    print(f"threshold {candidate}: {share_of_misses_within(candidate):.0%} of misses would hit")
```

```
threshold 0.125: 12% of misses would hit
threshold 0.15: 62% of misses would hit
threshold 0.2: 62% of misses would hit
```

더 느슨한 임곗값은 더 많은 조회를 제공하겠지만, 메트릭은 그 일치가 올바른지 알려 줄 수 없습니다. 이 노트북은 어떤 조회가 어떤 것인지 알고 있으므로 0.15로 완화했을 때 실제로 무엇이 제공되는지 보여 줄 수 있습니다.

```python
for prompt, kind, result, distance in sorted(rows, key=lambda row: row[3]):
    if result == "miss" and distance <= 0.15:
        print(f"{distance:.3f}  {kind:20} {prompt}")
```

```
0.113  different question   Can I exchange an item after 30 days?
0.126  paraphrase           How many days does shipping take?
0.137  paraphrase           What hours are you open?
0.142  paraphrase           I forgot my password, how do I reset it?
0.144  different question   Can I return an item after 60 days?
```

바꿔 쓴 질문은 이득입니다. 다른 질문 두 개는 그렇지 않습니다. 각각 아무도 묻지 않은 질문에 대한 답변을 받게 됩니다. 60일 후의 반품에 대해 묻는 사람은 반품 기간이 45일에 끝나는데도 가능하다는 답변을 듣게 됩니다.

프로덕션에는 `kind` 열이 없습니다. 어떤 프롬프트가 임곗값 근처에 있는지 보려면 한동안 콘텐츠 수집을 켜서 각 검색 스팬에 프롬프트를 넣고, 임곗값을 옮기기 전에 그 구간의 트레이스를 살펴보세요. 안내서의 [거리 임곗값 튜닝하기](observability.md#tune-the-distance-threshold) 절에서 이 내용과 실제 백엔드에서 실행할 PromQL을 다룹니다.

## 대시보드로 트래픽 보내기

이 셀은 로컬 스택으로 내보내는 경우에만 적용됩니다. 대시보드에 그릴 데이터가 생기도록 같은 조회를 3분 동안 꾸준히 보낸 다음 플러시합니다. 실행되는 동안 http://localhost:3000 에서 Grafana를 여세요.

```python
# NBVAL_SKIP
import random
import time

if export_otlp:
    deadline = time.monotonic() + 180
    while time.monotonic() < deadline:
        cache.check(prompt=random.choice(list(lookups)))
        time.sleep(0.2)
    tracer_provider.force_flush()
    meter_provider.force_flush()
    print("Done. Open http://localhost:3000")
else:
    print("Set OTEL_EXPORTER_OTLP_ENDPOINT before starting Jupyter, then rerun the notebook to export.")
```

```
Set OTEL_EXPORTER_OTLP_ENDPOINT before starting Jupyter, then rerun the notebook to export.
```

## 정리하기

```python
cache.delete()
tracer_provider.shutdown()
meter_provider.shutdown()
```
