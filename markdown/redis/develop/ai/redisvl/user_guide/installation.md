<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/installation/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# RedisVL 설치하기

RedisVL을 설치하는 방법은 몇 가지가 있습니다. 가장 쉬운 방법은 pip를 사용하는 것입니다.

## Pip로 RedisVL 설치하기

`pip`를 사용하여 Python(>=3.11) 환경에 `redisvl`을 설치합니다.

```bash
$ pip install -U redisvl
```

RedisVL에는 자동으로 설치되는 몇 가지 의존성이 포함되어 있지만, 필요에 따라 여러 선택적
의존성을 별도로 설치할 수 있습니다.

```bash
# Vectorizer providers
$ pip install redisvl[openai]              # OpenAI embeddings
$ pip install redisvl[cohere]              # Cohere embeddings and reranking
$ pip install redisvl[mistralai]           # Mistral AI embeddings
$ pip install redisvl[voyageai]            # Voyage AI embeddings and reranking
$ pip install redisvl[sentence-transformers]  # HuggingFace local embeddings
$ pip install redisvl[google-genai]        # Google embeddings (Vertex AI + Gemini API)
$ pip install redisvl[vertexai]            # Google Vertex AI embeddings (legacy; deprecated)
$ pip install redisvl[bedrock]             # AWS Bedrock embeddings

# Other optional features
$ pip install redisvl[mcp]                 # RedisVL MCP server support (Python 3.11+)
$ pip install redisvl[langcache]           # LangCache managed service integration (deprecated)
$ pip install redisvl[sql-redis]           # SQL query support
$ pip install redisvl[otel]                # OpenTelemetry traces and metrics (API only)
```

ZSH를 사용한다면 대괄호를 이스케이프해야 합니다.

```bash
$ pip install redisvl\[openai\]
```

여러 선택적 의존성을 한 번에 설치할 수 있습니다.

```bash
$ pip install redisvl[mcp,openai,cohere,sentence-transformers]
```

**모든** 선택적 의존성을 한 번에 설치하려면 다음과 같이 합니다.

```bash
$ pip install redisvl[all]
```

!!! note "참고"

    `voyageai` 패키지는 3.15 미만의 Python을, `sql-redis`는 3.14 미만의 Python을 지원한다고 선언합니다. 더 새로운 버전에서는 유지 관리자가 제한을 해제할 때까지 `pip`가 해당 추가 패키지와 이를 포함하는 `all`을 거부합니다. `uv`는 이와 관계없이 설치합니다.

## 소스에서 RedisVL 설치하기

소스에서 RedisVL을 설치하려면 리포지토리를 복제하고 `pip`를 사용하여 패키지를 설치합니다.

```bash
$ git clone https://github.com/redis/redis-vl-python.git && cd redis-vl-python
$ pip install .

# or for an editable installation (for developers of RedisVL)
$ pip install -e .
```

## 개발용 설치

RedisVL을 개발하려는 기여자에게는 의존성 관리에 [uv](https://docs.astral.sh/uv/)를 사용할 것을 권장합니다.

```bash
# Clone the repository
$ git clone https://github.com/redis/redis-vl-python.git && cd redis-vl-python

# Install uv if you don't have it
$ pip install uv

# Install all dependencies (including dev and docs)
$ uv sync

# Or use make
$ make install
```

이렇게 하면 모든 개발 의존성(테스트, 린팅, 타입 검사) 및 문서화 의존성과 함께 패키지가 편집 가능 모드로 설치됩니다.

### 테스트와 린팅 실행하기

```bash
# Run tests (no external APIs required)
$ make test

# Run all tests (includes API-dependent tests)
$ make test-all

# Format code
$ make format

# Run type checking
$ make check-types

# Run full check (lint + test)
$ make check
```

### 프리커밋 훅

코드 품질을 보장하기 위해 프리커밋 훅을 사용합니다. 다음과 같이 설치합니다.

```bash
$ pre-commit install
```

모든 파일에 대해 훅을 수동으로 실행합니다.

```bash
$ pre-commit run --all-files
```

## Redis 설치하기

RedisVL에는 [Redis Search](https://redis.io/docs/latest/develop/ai/search-and-query/)를 사용할 수 있는 Redis가 필요합니다. 여러 선택지가 있습니다.

1. [Redis Cloud](https://redis.io/cloud): 무료 등급이 있는 완전 관리형 클라우드 제품
2. [Redis 8+ (Docker)](https://redis.io/downloads/): 로컬 개발 및 테스트용
3. [Redis Software](https://redis.io/software/): 상용 자체 호스팅 옵션

### Redis Cloud

Redis Cloud는 RedisVL을 시작하는 가장 쉬운 방법입니다. [여기](https://redis.io/cloud)에서 무료 계정에 가입할 수 있습니다. 데이터베이스를 만들 때 `Redis Search`를
활성화해야 합니다.

### Redis 8+(로컬 개발)

로컬 개발과 테스트에는 Docker 컨테이너에서 Redis 8+를 실행할 것을 권장합니다.

```bash
docker run -d --name redis -p 6379:6379 redis:8.4
```

Redis 8에는 Redis Search와 기본 제공 벡터 검색 기능이 포함되어 있습니다.

### Redis Software(자체 호스팅)

Redis Software는 자체 호스팅할 수 있는 상용 제품입니다. [여기](https://redis.io/downloads/)에서 최신 버전을 다운로드할 수 있습니다.

Kubernetes에서 자체 호스팅 Redis Software 배포를 고려하고 있다면 Kubernetes용 [Redis Software Operator](https://docs.redis.com/latest/kubernetes/)가 있습니다. 이를 사용하면 Kubernetes에서 Redis Software 클러스터를 쉽게 배포하고 관리할 수 있습니다.

### Redis Sentinel

고가용성 배포를 위해 RedisVL은 Sentinel을 통한 Redis 연결을 지원합니다. 연결하려면 `redis+sentinel://` URL 스킴을 사용합니다. 동기 및 비동기 연결을 모두 완전히 지원합니다.

```python
from redisvl.index import SearchIndex, AsyncSearchIndex

# Sync connection via Sentinel
# Format: redis+sentinel://[username:password@]host1:port1,host2:port2/service_name[/db]
index = SearchIndex.from_yaml(
    "schema.yaml",
    redis_url="redis+sentinel://sentinel1:26379,sentinel2:26379/mymaster"
)

# Async connection via Sentinel
async_index = AsyncSearchIndex.from_yaml(
    "schema.yaml",
    redis_url="redis+sentinel://sentinel1:26379,sentinel2:26379/mymaster"
)

# With authentication and database selection
index = SearchIndex.from_yaml(
    "schema.yaml",
    redis_url="redis+sentinel://user:pass@sentinel1:26379,sentinel2:26379/mymaster/0"
)
```

Sentinel URL 형식은 다음을 지원합니다.

- 여러 sentinel 호스트(쉼표로 구분)
- 선택적 인증(username:password)
- 서비스 이름(지정하지 않으면 기본값은 `mymaster`)
- 선택적 데이터베이스 번호(기본값은 0)
- 동기(`SearchIndex`) 및 비동기(`AsyncSearchIndex`) 연결

## Redis 권한(ACL)

RedisVL은 Redis Search 명령을 통해 Redis에 접근하지만, 모든 명령에 `@search` 범주가 필요한 것은 아닙니다. 쿼리와 로드는 일반적인 `+@read +@write` 역할로 동작합니다. `@search`나 명시적 부여가 필요한 것은 인덱스를 살펴보거나 관리하는 명령인 `FT.INFO`, `FT.CREATE`, `FT._LIST`입니다.

아래의 명령과 범주 매핑은 게시된 문서에서 인용한 것이 아니라 라이브 서버에서 측정한 것입니다. 게시된 문서에는 `FT.*` 명령별 ACL 범주가 나열되어 있지 않습니다. 이 매핑은 Redis 8.0.6, 8.2.7, 8.4.5, 8.6.4, 8.8.0, 8.8.1에서 동일했습니다. `COMMAND INFO ft.info`, `ACL CAT search` 또는 `ACL DRYRUN <user> FT.INFO <index>`로 자체 배포를 확인하세요.

### 각 작업에 필요한 권한

| 작업 | Redis 명령 | `+@all -@admin`   | `+@read +@write`   |
|------------------------------------------------------------------------------------------------|-----------------------------------------|-------------------|--------------------|
| `index.query()`, `index.search()`, `index.aggregate()`                                         | `FT.SEARCH`, `FT.AGGREGATE`             | 예 | 예 |
| `index.load()`                                                                                 | `HSET` 또는 `JSON.SET`(키 접근 권한 필요) | 예 | 예 |
| `index.clear()`                                                                                | `FT.SEARCH`, 그다음 배치마다 `DEL` | 예 | 예 |
| `index.exists()`, `index.info()`, `SearchIndex.from_existing()`, `rvl index info`, `rvl stats` | `FT.INFO`                               | 예 | **아니요** |
| `index.create()`                                                                               | `FT.CREATE`                             | 예 | **아니요** |
| `index.delete()`, `rvl index delete`, `rvl index destroy`                                      | `FT.DROPINDEX`                          | 예 | 예 |
| 인덱스 열거(아래 참고) | `FT._LIST`                              | **아니요** | **아니요** |

`FT.CREATE`를 제외하고 위의 모든 `예`는 키 패턴이 인덱스 접두사를 포함한다고 가정합니다([키 권한]() 참고). `FT.CREATE`는 이러한 패턴에 대해 확인되지 않으므로, 자격 증명으로 쿼리할 수 없는 인덱스를 만들 수 있습니다. 두 번째 열에 `-@dangerous`를 추가하면 `FT.DROPINDEX`도 거부되므로 `index.delete()`는 `아니요`가 됩니다. SVS-VAMANA 스키마에는 `FT.CREATE` 이상의 권한이 필요합니다. `index.create()`가 먼저 `INFO`(`@slow @dangerous`)와 `MODULE LIST`(`@admin @slow @dangerous`)로 기능을 탐지하므로, `-@admin`과 `-@dangerous` 정책은 모두 이러한 스키마의 생성을 막습니다.

위의 행 중 두 개는 별도로 설명할 필요가 있습니다.

`FT._LIST`에는 `@search`와 `@slow`뿐 아니라 `@admin` 태그도 있으며, ACL 규칙은 왼쪽에서 오른쪽으로 적용됩니다. 따라서 `+@search -@admin`이나 `+@all -@admin`처럼 검색 접근을 부여한 다음 관리 명령을 회수하는 규칙은 이 명령을 거부합니다.

```text
User <name> has no permissions to run the 'FT._LIST' command
```

`FT._LIST`에 `@admin`이 *필요한* 것은 아닙니다. `+@search`만 부여해도 허용됩니다. 검색을 부여한 후 `@admin`을 빼는 규칙만 영향을 받습니다. 이러한 정책을 유지하면서 인덱스를 열거하려면 `+ft._list`로 명령을 명시적으로 다시 부여하세요. 열거는 `SearchIndex.listall()`과 `AsyncSearchIndex.listall()`, `rvl index listall`, 그리고 인덱스를 대신 찾아 주는 마이그레이션 진입점인 `rvl migrate helper`, `-i/--index`를 지정하지 않은 `rvl migrate wizard`, `rvl migrate batch-plan --pattern`에서 사용합니다.

`FT.DROPINDEX`에는 `@search`뿐 아니라 `@dangerous`와 `@write` 태그도 있으므로, `@dangerous`를 빼는 정책은 `index.delete()`, `rvl index delete`, `rvl index destroy`를 거부합니다.

### `@read`와 `@write`로 만든 역할

`FT.INFO`는 `@read`에도 `@write`에도 없으며 유일한 범주는 `@search`입니다. `FT.CREATE`도 마찬가지입니다. 따라서 `+@read +@write -@dangerous`로 구성한 애플리케이션 역할은 쿼리하고 로드할 수 있지만, 인덱스가 존재하는지 물어볼 수 없고 인덱스를 만들거나 삭제할 수도 없습니다. 이는 쿼리와 로드는 해야 하지만 인덱스를 관리해서는 안 되는 런타임에 자연스러운 최소 권한 형태입니다. `FT.INFO`나 `FT.CREATE`를 거부하는 것은 `@dangerous`를 빼는 것이 아닙니다. `+@all -@dangerous`는 둘 다 허용합니다. 이러한 명령은 단지 `@read`나 `@write`로는 절대 부여되지 않을 뿐입니다.

모든 확장의 생성자는 인덱스가 존재하는지 확인하므로, 이러한 자격 증명에서는 모두 생성 도중에 실패합니다.

```text
RedisSearchError: Error while fetching llmcache index info:
User <name> has no permissions to run the 'FT.INFO' command
```

캐시를 읽는 것도 읽기 전용이 아닙니다. 캐시에 TTL이 구성되어 있으면(생성할 때 또는 나중에 `set_ttl()`로) 적중하는 모든 읽기가 기본적으로 일치한 항목의 TTL을 갱신하므로 `EXPIRE`를 실행합니다. 여기에는 `SemanticCache.check()`, 모든 `EmbeddingsCache` 게터, 이들의 비동기 버전, 그리고 `cache=`로 생성했을 때 벡터라이저가 대신 수행하는 읽기가 포함됩니다. `EXPIRE`는 `@read`가 아니라 `@write`에 있으므로(`ACL CAT write`로 측정), 조회 전용 자격 증명은 캐시를 채운 쓰기가 아니라 캐시 *적중*에서 실패합니다. `EmbeddingsCache` 게터는 조회와 같은 파이프라인에서 `EXPIRE`를 보내므로 미스에서도 실패합니다.

명령을 부여하는 것은 절반에 불과합니다. 키 패턴도 쓰기를 허용해야 하기 때문입니다. 다음은 8.4.5에서 `ACL DRYRUN <user> EXPIRE llmcache:abc 60`으로 측정한 결과입니다.

| 규칙 | 결과 |
|--------------------------------|---------------------------------------------------|
| `+@read ~llmcache:*`           | `no permissions to run the 'expire' command`      |
| `+@read +expire ~llmcache:*`   | 허용됨 |
| `+@read +expire %R~llmcache:*` | `no permissions to access the 'llmcache:abc' key` |

따라서 아래 [키 권한]() 표에서 쿼리에 충분하다고 제시하는 읽기 전용 형태인 `%R~llmcache:*`는 명령이 아니라 키에서 거부됩니다. `+@read +@write`는 영향을 받지 않으며, TTL이 없는 캐시도 마찬가지입니다. `refresh_ttl_on_hit=False`로 생성한 `SemanticCache`나 단일 `check(..., refresh_ttl=False)` 호출은 일치한 항목에 `EXPIRE`를 보내지 않으므로 이러한 조회에서는 읽기 전용 형태가 동작합니다. `cache=`를 사용하는 벡터라이저의 읽기를 포함하여 `EmbeddingsCache` 게터는 여전히 갱신합니다. TTL 없이 저장된 항목에 `set_ttl()`이 TTL을 추가하기 시작한다는 점을 포함한 갱신 동작 자체에 대해서는 [LLM 응답 캐싱하기](how_to_guides/llmcache.md)를 참고하세요.

### "no permissions to run the ‘FT.INFO’ command" 오류

RedisVL은 추측으로 이를 우회하지 않습니다. 인덱스가 존재하는지 물어볼 수 없는 자격 증명은 인덱스를 만들 수도 없으므로 유용하게 추론할 것이 없습니다. 대신 인덱스가 이미 있다고 RedisVL에 알려 주세요.

```python
cache = SemanticCache(
    name="llmcache",
    # Use the model that wrote the cache: the schema check is skipped, so a
    # different model of the same size matches the wrong entries silently.
    vectorizer=HFTextVectorizer(model="redis/langcache-embed-v2"),
    redis_url="redis://localhost:6379",
    create_index=False,
)
```

`create_index=False`는 `SemanticCache`, `MessageHistory`, `SemanticMessageHistory`, `SemanticRouter`에서 사용할 수 있습니다. 존재 여부 확인, 스키마와 라이브 인덱스의 비교, 인덱스 생성을 건너뛰므로 생성자가 인덱스 명령을 전혀 실행하지 않습니다. 인덱스를 외부에서 관리하거나 자격 증명이 `FT.INFO`를 실행할 수 없을 때 전달하세요. 반대를 요청하는 `overwrite=True`와는 결합할 수 없습니다.

직접 사용하는 `SearchIndex`에는 특별한 것이 필요하지 않습니다. `from_dict()` 또는 `from_yaml()`로 만든 다음 로드하고 쿼리하세요. 계속 사용할 수 없는 메서드는 인덱스 메타데이터를 읽는 것, 즉 `exists()`, `info()`, 그리고 Redis에서 스키마를 재구성하는 `from_existing()`입니다. `clear()`는 여기에 포함되지 않습니다. `FT.SEARCH`로 열거하고 배치로 삭제하므로 쿼리에 필요한 것 이상의 권한이 필요하지 않습니다.

이 플래그는 위에서 설명한 SVS-VAMANA 기능 탐지도 건너뜁니다. 이 탐지는 `create()` 안에서 실행되기 때문입니다.

### 라우터 프로비저닝하기

`create_index=False`를 사용한 `SemanticRouter` 생성자는 아무것도 기록하지 않습니다. 라우트의 참조 벡터도, `SemanticRouter.from_existing()`이 읽는 저장된 라우트 구성도 기록하지 않습니다. 따라서 이 모드를 위해 라우터를 준비하려면 권한 있는 자격 증명으로 한 번 생성해야 합니다. 참조 벡터도 임베딩하여 기록해야 하므로 직접 작성한 `FT.CREATE`로는 충분하지 않습니다. 참조 벡터가 없으면 라우터는 아무것도 일치시키지 못하며, 이는 빈 인덱스가 아니라 거리 임곗값 문제처럼 보입니다.

그 후에는 `SemanticRouter.from_existing(name, create_index=False)`로 라우터에 연결합니다. 이 방법은 `JSON.GET`으로 라우트와 임곗값을 복구하며 `FT.INFO`가 필요하지 않습니다. 저장된 구성에는 전체 라우트 집합이 들어 있어야 합니다. 각 라우트의 거리 임곗값은 복구된 목록에서 적용되므로, 저장된 구성이 불완전하면 일치 범위가 알림 없이 좁아집니다. 또한 `add_route()`와 `remove_route()`는 같은 목록으로 저장된 구성을 다시 쓰므로, 불완전한 구성을 변경하면 다른 모든 클라이언트가 읽는 구성에서 누락된 라우트가 영구적으로 제거됩니다. `update_route_thresholds()`와 `update_routing_config()`는 저장된 구성의 임곗값이나 라우팅 설정만 변경하고 저장된 라우트는 유지합니다.

네 메서드는 모두 `JSON.SET`으로 구성을 기록하므로, 변경 사항을 저장하려면 읽기 전용 복제본이 아닌 기본 노드에 대한 연결에서 `{name}:route_config` 키에 `JSON.SET`을 실행할 수 있는 자격 증명이 필요합니다. 그렇지 않으면 `add_route()`와 `remove_route()`는 예외를 발생시킵니다. `update_route_thresholds()`와 `update_routing_config()`는 대신 경고를 로깅하고 해당 라우터 객체에만 변경을 적용하므로, 읽기 전용 자격 증명도 자체 라우터를 튜닝할 수 있습니다. 여기에서든 다른 프로세스에서든 `from_existing()`은 여전히 이전 값을 로드합니다. `%R~` 키 선택자는 구성을 읽기 전용으로 만들지 않습니다. Redis는 `JSON.SET`에 대해 키의 읽기 또는 쓰기 권한을 확인하지 않으므로, `%R~* +@all` 자격 증명은 여전히 모든 클라이언트에 적용되는 변경을 저장합니다. 대신 `-json.set`이나 `+@read`만 있는 명령 집합으로 명령을 거부하거나, 자격 증명의 `~` 패턴에서 해당 키를 제외하세요.

### 스키마가 다를 때

`create_index=False`를 사용하면 라이브 인덱스가 사용자가 설명한 스키마와 일치하는지 아무것도 확인하지 않습니다. 일부 불일치는 처음 사용할 때 분명히 드러나지만 몇 가지는 알림이 없습니다.

| 불일치 | 발생하는 일 |
|--------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 인덱스가 존재하지 않음 | 첫 쿼리에서 누락된 인덱스의 이름을 알려 주는 `RedisSearchError` 발생 |
| 벡터 차원이 다름 | `Error parsing vector similarity query: query vector blob size (32) does not match index's expected size (16)`. 단, 인덱스에 문서가 있을 때만 발생합니다. 빈 인덱스에서는 같은 쿼리가 아무것도 반환하지 않으므로, 새로 프로비저닝한 인덱스는 첫 쓰기가 이루어질 때까지 이 문제를 숨깁니다 |
| 접두사가 키를 포함하지 않음 | **알림 없음.** 문서는 기록되지만 절대 인덱싱되지 않으므로 쿼리는 영원히 아무것도 반환하지 않습니다 |
| 인덱스는 `ON JSON`인데 해시를 기록함(또는 그 반대) | 마찬가지로 **알림 없음** |
| 데이터 타입 또는 거리 지표가 다름 | **알림 없음.** 쿼리에서 둘 다 다시 명시하지 않으므로 아무것도 이를 비교하지 않습니다. 결과는 사용자가 의도한 지표가 아니라 인덱스의 지표로 순위가 매겨져 반환됩니다 |

알림이 없는 경우의 단서는 `FT.INFO`의 `key_type`, `prefixes`, `attributes`입니다. 해당 키는 인덱싱 대상이 된 적이 없으므로 `0`으로 유지되는 `hash_indexing_failures`는 단서가 되지 않습니다. 따라서 이를 진단하려면 `FT.INFO`를 실행할 수 있는 자격 증명이 필요합니다.

### 연결 전용 인스턴스가 여전히 할 수 있는 일 {#what-an-attach-only-instance-may-still-do}

*항목* 제거는 모든 경로에서 사용할 수 있으며, 호출자가 프로비저닝 자격 증명 없이 외부에서 관리되는 캐시를 무효화하는 방법입니다. `clear()`(그리고 `SemanticCache.aclear()`)와 특정 캐시 항목, 메시지 또는 라우트의 대상 지정 제거가 여기에 해당합니다. 이 중 어느 것도 인덱스를 제거하지 않으며, 모두 `+@read +@write`로 실행됩니다.

`create_index=False`가 거부하는 것은 인덱스를 삭제하는 `delete()`(그리고 `SemanticCache.adelete()`)입니다. 이를 거부하면 별칭을 통해 접근하는 인덱스를 포함하여 외부에서 관리되는 인덱스가 연결 전용 인스턴스를 통해 파괴되지 않도록 보호합니다. 인덱스는 이를 소유한 권한 있는 프로비저닝 경로를 통해 삭제하세요.

두 종류의 `clear()`는 *어떤 키를 삭제할지* 다르게 결정하며, 이 플래그에서는 어느 쪽도 라이브 인덱스에 대해 확인되지 않습니다.

| 메서드 | 삭제 대상 | 키를 선택하는 방법 |
|--------------------------------------------------------------------------------------|--------------------------------------|-----------------------------------------------------------------------------|
| `SemanticCache.clear()`, `aclear()`                                                  | `{name}:` 아래의 모든 키 | 이 인스턴스가 선언한 접두사에 대한 `SCAN`/`DEL`. 인덱스 명령은 전혀 사용하지 않음 |
| `MessageHistory.clear()`, `SemanticMessageHistory.clear()`, `SemanticRouter.clear()` | 라이브 인덱스가 포함하는 모든 문서 | `SearchIndex.clear()`를 통한 `FT.SEARCH` 페이징 |

`FT.SEARCH`는 `@search`뿐 아니라 `@read`에도 있으므로 `+@read +@write` 자격 증명에 부여됩니다. 이는 둘 중 어디에도 없어서 이전에 이 세 가지를 사용할 수 없게 했던 `FT.INFO`와 다릅니다. `FT.SEARCH`에는 추가로 자격 증명의 키 패턴이 인덱스 접두사의 상위 집합이어야 한다는 점에 유의하세요. 이는 [키 권한]()에서 설명하는 것과 같은 규칙입니다.

두 방식은 다르게 열거하므로 실패하는 방식도 다르며, 어떤 실패가 발생할지는 위의 절에 따라 결정됩니다. 둘 다 알림이 없습니다.

- **접두사 기반 지우기는 너무 많이 삭제하거나 아무것도 삭제하지 않습니다.** `SCAN`/`DEL`은 인덱스와 키 타입을 알지 못하므로 `{name}:` 아래의 모든 키를 제거합니다. 여기에는 다른 작성자의 항목과 같은 네임스페이스 루트를 공유하는 관련 없는 애플리케이션 데이터도 포함됩니다. 그리고 라이브 인덱스가 *다른* 접두사를 포함하거나 그런 인덱스에 대한 별칭이면, `clear()`는 이 인스턴스가 직접 기록한 것만 삭제하고 제공되는 모든 항목을 그대로 둡니다. 성공을 보고하지만 캐시는 무효화하려고 했던 오래된 적중을 여전히 반환합니다.
- **인덱스 기반 지우기는 기록한 적 없는 문서를 삭제합니다.** `SearchIndex.clear()`는 라이브 인덱스가 포함하는 것을 삭제하므로, 다른 접두사의 인덱스, 여러 `PREFIX`가 있는 인덱스 또는 별칭에 대해서는 다른 애플리케이션의 문서를 제거하고 이 인스턴스의 인덱싱되지 않은 항목은 남겨 둡니다.

어느 쪽이든 진단하려면 `FT.INFO`가 필요한데, 이는 연결 전용 자격 증명에 없는 명령입니다. 다른 담당자가 인덱스를 프로비저닝한다면, 성공한 쿼리에서 추론하지 말고 담당자에게서 `prefixes`와 `key_type`을 받아 확장의 이름을 이에 맞추세요.

### 키 권한

명령 범주는 절반에 불과합니다. Redis는 키 패턴으로도 검색 명령의 범위를 지정합니다. [ACL 문서](https://redis.io/docs/latest/operate/oss_and_stack/management/security/acl/#command-categories)에 따르면 인덱스를 만들 때 정의된 접두사의 *상위 집합*에 접근할 수 있는 사용자만 인덱스를 만들거나, 수정하거나, 읽을 수 있습니다.

다음은 명령 범주를 `+@all`로 고정하고 접두사가 `doc:`인 인덱스에 대해 8.4.5에서 측정한 결과입니다.

| 키 패턴 | `FT.SEARCH`, `FT.INFO`, `FT.AGGREGATE`                                  |
|-----------------------------------|-------------------------------------------------------------------------|
| `~doc:*`(상위 집합) | 허용됨 |
| `%R~doc:*`(읽기 권한만) | 허용됨 |
| `~doc:1`(부분 중첩) | `NOPERM User does not have the required permissions to query the index` |
| `~other:*`(중첩 없음) | 같은 거부 |

부분 중첩은 강조할 가치가 있습니다. 읽을 수 있는 부분 집합을 반환하는 것이 아니라 중첩이 전혀 없을 때와 똑같이 실패합니다. `FT.CREATE`는 이런 방식으로 확인되지 않으므로, 자격 증명으로 인덱스를 만들고도 쿼리하지 못할 수 있습니다.

키 패턴은 glob 방식이며 `SCAN MATCH`와 같은 엔진으로 일치시키므로, 접두사의 메타 문자는 보이는 것과 의미가 다릅니다. 8.4.5에서 측정한 결과 `~cache[ab]:*`는 `cachea:1`과 `cacheb:1`을 허용하지만 리터럴 키 `cache[ab]:1`은 *거부*합니다. `~cache\[ab]:*`로 이스케이프하면 그 반대입니다. 접두사의 `*`, `?`, `[`, `\`를 이스케이프하고 `ACL DRYRUN`으로 규칙을 확인하세요.

`create_index=False`는 여기에서 도움이 되지 않습니다. 피할 수 있게 해 주는 명령뿐 아니라 피할 수 없는 명령도 영향을 받으므로, 대신 키 패턴을 넓히세요.

Redis Search 외에도 RedisVL은 연결할 때 `CLIENT SETINFO`로 자신을 식별합니다. 이 명령에는 `@connection`과 `@slow` 태그가 있고 `@read`에도 `@write`에도 속하지 않으므로, 이러한 범주로 만든 규칙은 이 명령을 절대 부여하지 않습니다. 이를 실행할 수 없는 자격 증명도 연결은 됩니다. 식별은 `CLIENT LIST`와 `CLIENT INFO`가 표시하는 `lib-name` 필드를 채울 뿐이므로 거부는 무시됩니다(로깅을 디버그 수준으로 구성했다면 로깅됩니다). RedisVL이 연결 라이브러리로 표시되게 하려면 `+client|setinfo`를 부여하세요. 이는 RedisVL이 여는 연결에 레이블을 지정하며, redis-py는 풀의 나머지를 일반 `redis-py`로 레이블 지정한다는 점에 유의하세요.

클러스터 배포에는 권한이 하나 더 필요합니다. `RedisCluster`는 `@slow` 태그만 있는 `CLUSTER SLOTS`로 토폴로지를 검색하므로, `+@read +@write`로 구성한 자격 증명은 클러스터 연결을 아예 열 수 없습니다. redis-py는 이를 `Redis Cluster cannot be connected`로 보고하며 기반 권한 오류가 그 아래에 연결됩니다. 위의 규칙과 함께 `+cluster|slots`를 부여하세요.

### Redis Cloud와 Redis Software

둘 다 `ACL SETUSER` 명령이 아니라 자체 컨트롤 플레인을 통해 ACL을 관리하므로, 권한은 연결에 설정되는 것이 아니라 역할과 사용자에 연결됩니다.

- **Redis Cloud**는 편집할 수 없는 세 가지 미리 정의된 ACL 규칙인 Full-Access, Read-Write("read and write commands and excludes dangerous commands"), Read-Only를 제공하며, 이를 데이터 접근 역할에 할당합니다. [Redis ACL로 권한 구성하기](https://redis.io/docs/latest/operate/rc/security/access-control/data-access-control/configure-acls/)를 참고하세요. 사용자 정의 규칙은 위와 같은 구문을 사용합니다.
- **Redis Software**는 미리 정의된 ACL 하나인 Full Access를 제공하며, 다른 ACL은 Cluster Manager UI나 [`POST /v1/redis_acls`](https://redis.io/docs/latest/operate/rs/security/access-control/create-db-roles/) 요청으로 정의합니다. [모든 `ACL` 명령을 지원하지는 않으며](https://redis.io/docs/latest/operate/rs/security/access-control/redis-acl-overview/#acl-command-support), 중첩된 선택자와 키 패턴의 `(` 및 `)`도 지원하지 않습니다.

미리 정의된 규칙의 정확한 명령 집합은 게시되어 있지 않으므로, 정책 이름이 암시하는 것에서 추론하지 말고 데이터베이스에서 자격 증명을 확인하세요. `ACL DRYRUN <user> FT.INFO <index>`가 직접 답을 줍니다. 영향을 받지 않는다고 가정하기 전에 설명을 주의 깊게 읽으세요. Read-Only는 읽기 명령을 허용하고, Read-Write는 "allows read and write commands and excludes dangerous commands"이므로, 둘 다 `@read`/`@write` 형태로 읽힙니다. 이는 `FT.INFO`와 `FT.CREATE`를 거부하고 `create_index=False`가 필요한 형태입니다. 분명히 영향을 받지 않는 것은 Full-Access뿐입니다.

Redis Software 문서에서는 `+@read +FT.INFO +FT.SEARCH`를 예제 규칙으로 사용하며, 이는 좋은 예입니다. 쿼리와 `index.exists()`는 허용하지만 `index.create()`나 인덱스 열거는 허용하지 않습니다. 애플리케이션이 자체 인덱스를 만든다면 `FT.CREATE`를 명시적으로 부여하세요. 대신 애플리케이션을 위해 인덱스가 프로비저닝된다면 이를 제외하고 `create_index=False`로 생성하세요.
