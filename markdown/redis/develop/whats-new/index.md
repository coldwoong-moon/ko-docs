<!-- 원문: https://redis.io/docs/latest/develop/whats-new/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 새로운 기능

Develop 섹션의 주요 업데이트에 대한 개략적인 설명

## 2026년 4분기(10월-12월) 업데이트

### Redis 버전 업데이트

- [Redis 8.12](8-12.md): 압축(Roaring) 비트맵과 새로운 `BITRANGEINTARRAY` 명령, `SEXPIRE` 및 관련 명령을 사용한 개별 집합 멤버의 만료, `BLESS`를 사용한 제거 보호, HNSW 벡터 필드를 위한 SQ8 압축, 깊은 JSON 경로의 자동 생성, 구성 가능한 TLS 명명된 그룹, Redis 코어, 검색, JSON, 확률적 데이터 타입 전반의 성능 개선.

## 2026년 3분기(7월-9월) 업데이트

### Redis 버전 업데이트

- [Redis 8.10](8-10.md): 메모리 사용량을 낮추고 처리량을 높이는 압축 해시, 증분 백업 및 복원, 광범위한 JSONPath 확장, `LMOVEM/BLMOVEM`, `SUNIONCARD/SDIFFCARD`, `FT.ALIASLIST`, `TS.NRANGE/TS.NREVRANGE`, `TS.READ`를 포함한 리스트, 집합, 검색, 시계열의 새 명령, 새로운 `FT.AGGREGATE COLLECT` 리듀서, 더 엄격한 쿼리 타임아웃 적용, Redis 코어와 스트림 전반의 성능 개선.

---

### Redis Iris(컨텍스트 엔진)

- 네 가지 Redis Iris 서비스([LangCache](https://redis.io/docs/latest/operate/rc/langcache/self-managed/), [Agent Memory](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/), Context Retriever, [Data Integration](https://redis.io/docs/latest/integrate/redis-data-integration/)) 모두에 대한 자체 관리형 배포 문서 추가
- [LangCache](../ai/langcache/index.md), [Agent Memory](../ai/context-engine/agent-memory/index.md), Context Retriever, [Data Integration](https://redis.io/docs/latest/integrate/redis-data-integration/) 빠른 시작에 완전 관리형 및 자체 관리형 배포 경로를 추가하여 업데이트
- 에이전트가 Redis Iris에서 컨텍스트를 얻는 방법을 설명하는 [Redis Iris 개념](../ai/context-engine/concepts/index.md) 추가
- 지식 도우미(RAG)와 Redis Iris 대화형 도우미를 위한 새로운 [AI 에이전트 빌더](../ai/agent-builder/index.md) 템플릿 추가

## 2026년 2분기(4월-6월) 업데이트

### Redis 버전 업데이트

- [Redis 8.8](8-8.md): 새로운 Array 데이터 구조, `INCREX` 속도 제한기, `FT.AGGREGATE`를 위한 그룹 내 정렬 리듀서, 검색의 Rust 이터레이터와 가상 호출을 제거한 벡터 핫 경로, HyperLogLog 및 `MGET`/`MSET`/`HGETALL` 성능 개선.

## 2026년 1분기(1월-3월) 업데이트

### 도구

- Redis Insight [v3.2.0 릴리스 노트](https://redis.io/docs/latest/develop/tools/insight/release-notes/v.3.2.0/)
- Redis Insight [v3.0.3 릴리스 노트](https://redis.io/docs/latest/develop/tools/insight/release-notes/v.3.0.3/)
- Redis Insight [v2.68.0 릴리스 노트](https://redis.io/docs/latest/develop/tools/insight/release-notes/v.2.68.0/)
- Redis Insight [v2.66.0 릴리스 노트](https://redis.io/docs/latest/develop/tools/insight/release-notes/v.2.66.0/)

---

### Redis AI와 벡터

- [n8n 벡터 저장소 통합](https://redis.io/docs/latest/integrate/n8n-vector-store/) 추가
- [RedisVL 0.7.0 문서](https://redis.io/docs/latest/develop/ai/redisvl/0.7.0/) 업데이트
- [RedisVL 0.9.1 문서](https://redis.io/docs/latest/develop/ai/redisvl/0.9.1/) 업데이트
- [RedisVL 0.12.1 문서](https://redis.io/docs/latest/develop/ai/redisvl/0.12.1/) 업데이트(28페이지)

---

### 데이터 타입

- 다음에 대한 메타데이터로 [예제 진행 순서](../data-types/index.md) 개선:

    - [문자열](../data-types/strings/index.md)
    - [해시](../data-types/hashes.md)
    - [리스트](../data-types/lists.md)
    - [집합](../data-types/sets.md)
    - [정렬된 집합](../data-types/sorted-sets.md)
    - [비트맵](../data-types/strings/bitmaps.md)
    - [지리 공간](../data-types/geospatial.md)
    - [JSON](../data-types/json/index.md)
    - [시계열](../data-types/timeseries/index.md)
    - [벡터 집합](../data-types/vector-sets/index.md)

---

### 클라이언트 라이브러리

#### Ruby(신규)

- [Ruby 클라이언트 문서](https://redis.io/docs/latest/develop/clients/ruby/) 추가
- redis-rb용 랜딩 페이지 코드 예제

#### ioredis(신규)

- [ioredis 연결 페이지](https://redis.io/docs/latest/develop/clients/ioredis/connect/) 추가

#### node-redis (JavaScript)

- 연결 페이지에 스마트 클라이언트 핸드오프 섹션 추가

#### Rust

- [Rust AMR/EntraID 연결 페이지](https://redis.io/docs/latest/develop/clients/rust/amr/) 추가
- Rust 오류 처리 문서 추가
- Rust 트랜잭션 및 파이프라인 문서 추가

#### Python (redis-py)

- 초기 상태 확인을 포함하도록 장애 조치 문서 업데이트
- 장애 복구 구성 세부 정보 추가
- 관측성 페이지 추가
- 연결 페이지에 스마트 클라이언트 핸드오프 섹션 추가

#### Java (Jedis)

- 장애 복구 구성 섹션 추가
- 장애 조치 동작 문서 업데이트

#### Java (Lettuce)

- 장애 조치 문서 추가
- `LagAwareStrategy` 종속성 추가
- 연결 페이지에 스마트 클라이언트 핸드오프 섹션 추가

#### .NET (NRedisStack)

- [FusionCache 통합 페이지](https://redis.io/docs/latest/integrate/fusioncache/) 추가

#### Go

- 관측성 페이지 추가
- 연결 페이지에 스마트 클라이언트 핸드오프 섹션 추가

---

### 문서 업데이트

- Python 예제의 "브라우저에서 실행" 기능을 위한 BinderHub 지원 추가
- 미리 구성된 환경을 갖춘 Jupyter 노트북 지원 추가
- 모든 데이터 타입의 예제 진행 순서 메타데이터 개선
- 언어별 마커가 있는 테스트 가능한 코드 예제 숏코드 추가
- 구체적인 어트리뷰트 예제로 퍼지 검색 문서 수정
- 모든 주요 클라이언트의 클라이언트 라이브러리 설명 차이 업데이트
- OpenTelemetry 지표를 포함한 관측성 개요 추가
- 스마트 클라이언트 핸드오프 개요 추가
- n8n Redis 벡터 저장소 통합 문서
- 모든 명령 페이지에 철도 다이어그램과 API 메서드 추가

---

### Redis 버전 업데이트

- [Redis 8.6](8-6.md): 스트림 멱등성, 가장 오래전에 수정된 기준의 제거 정책, 핫 키 감지, TLS 인증서 기반 인증, NaN 지원으로 향상된 시계열, 메모리 최적화
- [Redis 8.4](8-4.md): 문서 업데이트(RC1 표기 제거)

## 2025년 4분기(10월-12월) 업데이트

### 도구

- 자동 완성 기능으로 Redis Insight 문서 개선

---

### Redis AI와 벡터

- 프로덕션에 바로 사용할 수 있는 AI 에이전트용 대화형 코드 생성기 [AI 에이전트 빌더](../ai/agent-builder/index.md) 출시
- [RedisVL 0.9.0](../ai/redisvl/index.md) 문서화(28페이지):

    - 벡터 검색과 인덱싱
    - 시맨틱 캐싱
    - 메시지 기록 관리
    - 리랭커와 라우터
    - 벡터라이저

- YouTube 콘텐츠가 있는 [AI 비디오 튜토리얼](../ai/ai-videos.md) 추가
- 노트북 링크가 있는 [AI 노트북 모음](../ai/notebook-collection.md) 추가
- API 예제가 있는 [LangCache 문서](../ai/langcache/index.md) 추가

---

### 클라이언트 라이브러리

#### Rust(신규)

- [Rust 클라이언트 문서](https://redis.io/docs/latest/develop/clients/rust/) 추가
- Rust-Sync 및 Rust-Async 클라이언트 변형 활성화
- Rust용 랜딩 페이지 코드 예제

#### Java (Jedis)

- [벡터 집합 임베딩 예제](https://redis.io/docs/latest/develop/clients/jedis/vecsets/) 추가

#### .NET (NRedisStack)

- [벡터 집합 임베딩 예제](https://redis.io/docs/latest/develop/clients/dotnet/vecsets/) 추가
- 비동기 예제가 있는 C#-Sync 및 C#-Async 클라이언트 변형 활성화

---

### 문서 업데이트

- Python 예제의 "브라우저에서 실행" 기능을 위한 BinderHub 통합
- 실습 학습을 위한 테스트 가능한 코드 예제(TCE) 프레임워크 출시
- 새 통합 안내서 추가(클라우드 플랫폼, 모니터링 도구, AI/ML 프레임워크)

---

## 2025년 3분기(7월-9월) 업데이트

### 도구

- [redis-cli 설치 지침](../tools/cli.md) 추가

---

### Redis AI와 벡터

- INT8 및 UINT8에 대한 [벡터 타입 문서](../ai/search-and-query/vectors/index.md) 업데이트
- [GEO 검색 정밀도 정보](../ai/search-and-query/indexing/geoindex.md) 추가
- 절감액 계산기와 개선된 API 문서로 [LangCache SDK](../ai/langcache/index.md) 개선

---

### 데이터 타입

- [비트맵](../data-types/strings/bitmaps.md):

    - 테스트 가능한 Python 코드 예제가 있는 BITOP 문서 추가
    - 비트 연산 다이어그램 추가

---

### 클라이언트 라이브러리

#### Java (Jedis)

- [벡터 집합 임베딩 예제](https://redis.io/docs/latest/develop/clients/jedis/vecsets/) 추가

#### .NET (NRedisStack)

- [벡터 집합 임베딩 예제](https://redis.io/docs/latest/develop/clients/dotnet/vecsets/) 추가
- 랜딩 페이지에 비동기 예제가 있는 C#-Sync 및 C#-Async 클라이언트 변형 활성화

#### Rust(신규)

- 초기 [Rust 클라이언트 문서](https://redis.io/docs/latest/develop/clients/rust/) 추가
- Rust-Sync 및 Rust-Async 클라이언트 변형 활성화
- Rust용 랜딩 페이지 코드 예제

---

### 문서 업데이트

- 클라이언트 랜딩 페이지에 [닫기/종료 세부 정보](../clients/index.md) 추가
- Redlock 구현 목록에 [redlock-universal](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/) 추가
- [키 공간 알림](../pubsub/keyspace-notifications.md) 오타 수정
- 문서 전체의 유니코드 따옴표를 ASCII로 업데이트
- 깨진 링크 수정 및 상호 참조 개선

## 2025년 2분기(4월-6월) 업데이트

### 도구

- Redis Insight [v2.70.1 릴리스 노트](https://redis.io/docs/latest/develop/tools/insight/release-notes/v.2.70.1/)
- Redis Insight [v1.4.0 릴리스 노트](https://redis.io/docs/latest/develop/tools/insight/release-notes/v1.4.0/)
- 일관된 이미지 카드 레이아웃으로 [Redis Insight 페이지](https://redis.io/docs/latest/develop/tools/insight/) 업데이트
- [도구 문서](../tools/index.md) 전체에 Redis Insight SVG 아이콘과 다운로드 링크 추가

---

### Redis AI와 벡터

- [검색 및 쿼리 문서](../ai/search-and-query/index.md)를 AI 섹션 아래로 재구성
- YouTube 콘텐츠가 있는 [AI 비디오 튜토리얼](../ai/ai-videos.md) 추가
- 새 노트북 링크 8개가 있는 [AI 노트북 모음](../ai/notebook-collection.md) 추가
- 여러 클라이언트의 벡터 예제 확장:

    - [Python 벡터 집합](../clients/redis-py/vecsets.md)
    - [Go 벡터 집합](https://redis.io/docs/latest/develop/clients/go/vecsets/)
    - [JavaScript 벡터 집합](https://redis.io/docs/latest/develop/clients/nodejs/vecsets/)
    - [Lettuce 벡터 쿼리](https://redis.io/docs/latest/develop/clients/lettuce/vecsearch/)
    - [Lettuce 벡터 집합](https://redis.io/docs/latest/develop/clients/lettuce/vecsets/)

- 버전 0.6.0-0.8.2에 대한 [redisvl 문서](../ai/redisvl/index.md) 업데이트
- [API 레퍼런스](../ai/langcache/api-examples.md)가 있는 [LangCache SDK](../ai/langcache/index.md) 문서 추가

---

### Redis 8.0 및 8.2 기능

- [Redis Open Source 8.2 문서](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/release-notes/redisce/redisos-8.2-release-notes/)
- [Redis 8.0 릴리스 노트](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/release-notes/redisce/redisos-8.0-release-notes/) 업데이트
- Redis 8의 [Redis Search 만료 기능](../ai/search-and-query/advanced-concepts/expiration.md)
- GitHub 이슈에 따라 [TAG 문서](../ai/search-and-query/advanced-concepts/tags.md) 개선
- [벡터 양자화와 압축](../ai/search-and-query/vectors/svs-compression.md)을 전용 페이지로 이동

---

### 데이터 타입

- 시계열:

    - 쿼리 및 집계 정보로 [개선된 시계열 예제](../data-types/timeseries/index.md)
    - 테스트 가능한 코드 예제(TCE) 지원 추가

- 확률적 데이터 타입:

    - [Python](../clients/redis-py/prob.md), [C#](https://redis.io/docs/latest/develop/clients/dotnet/nredisstack/prob/), [Java](https://redis.io/docs/latest/develop/clients/jedis/prob/), [Go](https://redis.io/docs/latest/develop/clients/go/prob/)용 테스트 가능한 예제 추가
    - [쿠쿠 필터 문서](../data-types/probabilistic/cuckoo-filter.md) 업데이트

---

### 클라이언트 라이브러리

#### Python (redis-py)

- [재연결 예제](../clients/redis-py/connect.md#retrying-connections) 추가
- [타임아웃 및 재시도 세부 정보](../clients/redis-py/produsage.md#timeouts) 개선
- redis-py entraid 확장의 [pip install 명령](../clients/redis-py/amr.md) 수정
- Python 예제용 [Binder 환경 링크](../clients/redis-py/index.md#connect-and-test) 추가

#### Java (Jedis)

- [최신 Jedis 버전](https://redis.io/docs/latest/develop/clients/jedis/#install)으로 업데이트
- [재연결 예제](https://redis.io/docs/latest/develop/clients/jedis/connect/#retrying-a-command-after-a-connection-failure) 추가
- [확률적 데이터 타입 예제](https://redis.io/docs/latest/develop/clients/jedis/prob/) 개선

#### Node.js

- [명령 안정성 정보](https://redis.io/docs/latest/develop/clients/nodejs/produsage/#command-execution-reliability) 추가
- [재연결 세부 정보](https://redis.io/docs/latest/develop/clients/nodejs/connect/#reconnect-after-disconnection) 수정

#### .NET (StackExchange.Redis/NRedisStack)

- 프로덕션 사용 조언에 [재시도와 타임아웃](https://redis.io/docs/latest/develop/clients/dotnet/produsage/) 추가
- [방언 2 참고 사항](https://redis.io/docs/latest/develop/clients/dotnet/nredisstack/queryjson/) 개선

#### Go (go-redis)

- 프로덕션 사용에 [재시도와 타임아웃](https://redis.io/docs/latest/develop/clients/go/produsage/) 추가
- [방언 2 참고 사항](https://redis.io/docs/latest/develop/clients/go/queryjson/) 개선
- [AMR로 연결](https://redis.io/docs/latest/develop/clients/go/amr/) 페이지 추가.

#### Lettuce

- [최신 Lettuce 버전](https://redis.io/docs/latest/develop/clients/lettuce/#install)으로 업데이트
- [명령 안정성 정보](https://redis.io/docs/latest/develop/clients/lettuce/produsage/#connection-and-execution-reliability) 추가
- [JSON 쿼리 예제](https://redis.io/docs/latest/develop/clients/lettuce/queryjson/) 추가

#### PHP (Predis)

- [방언 2 참고 사항](https://redis.io/docs/latest/develop/clients/php/queryjson/) 개선

---

### 문서 구조와 탐색

- 개선된 사이드바 구조로 [Develop 섹션 탐색](https://redis.io/docs/latest/develop/) 재구성
- [프로그래밍 기능 섹션](../programmability/index.md)을 Develop 영역으로 이동
- [패턴 폴더](https://redis.io/docs/latest/develop/clients/patterns/)를 클라이언트 섹션으로 이동
- Develop 영역에 [명령 사용하기 섹션](../using-commands/index.md) 추가
- [키 공간 알림](../pubsub/keyspace-notifications.md) 및 [게시/구독](../pubsub/index.md) 문서 개선
- [트랜잭션](../using-commands/transactions.md) 및 [파이프라인](../using-commands/pipelining.md) 페이지 업데이트
- 하위 호환성을 위한 포괄적인 별칭 추가

---

### 프로토콜 및 기술 업데이트

- [RESP 프로토콜 사양](../reference/protocol-spec.md)의 어트리뷰트 바이트 문서 수정
- [FT.AGGREGATE 표현식 우선순위](../ai/search-and-query/advanced-concepts/aggregations-syntax.md) 문서 개선
- [분산 잠금](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/) 문서 업데이트
- [FP32 벡터 집합 엔디언](../data-types/vector-sets/index.md#endianness-considerations-for-fp32-format) 문서 수정

## 2025년 1분기(1월-3월) 업데이트

### 도구

- Redis Insight [v2.66 릴리스 노트](https://redis.io/docs/latest/develop/tools/insight/release-notes/v.2.66.0/)
- [`bigkeys`, `memkeys`, `keystats`](../tools/cli.md)의 CLI 출력 샘플 업데이트

---

### Redis AI와 벡터

- 벡터 예제 확장:

    - [Python](../clients/redis-py/vecsearch.md)
    - [Node.js](https://redis.io/docs/latest/develop/clients/nodejs/vecsearch/)
    - [Java (Jedis)](https://redis.io/docs/latest/develop/clients/jedis/vecsearch/)
    - [Go](https://redis.io/docs/latest/develop/clients/go/vecsearch/)
    - [.NET](https://redis.io/docs/latest/develop/clients/dotnet/nredisstack/vecsearch/)

- AI 통합 업데이트:

    - [AI 개요](../ai/index.md)
    - [RAG 소개](../get-started/rag.md)
    - [AI에서의 Redis](../get-started/redis-in-ai.md)

---

### 데이터 타입

- 시계열:

    - [`COMPACTION_POLICY`](../data-types/timeseries/configuration.md)
    - [클라이언트 측 캐싱 업데이트](../clients/client-side-caching.md)

- JSON:

    - [활성 메모리 단편화 제거](https://redis.io/docs/latest/commands/?group=json)

- 확률적 데이터 타입:

    - [블룸 필터](../data-types/probabilistic/bloom-filter.md)
    - [카운트-민 스케치](../data-types/probabilistic/count-min-sketch.md)
    - [Top-K](../data-types/probabilistic/top-k.md)
    - [쿠쿠 필터](../data-types/probabilistic/cuckoo-filter.md)

---

### 명령 및 API 문서

- 형식과 정확성을 위해 업데이트된 페이지:

    - [ACL SETUSER](https://redis.io/docs/latest/commands/acl-setuser/)
    - [JSON.GET](https://redis.io/docs/latest/commands/json.get)
    - [TS.ADD](https://redis.io/docs/latest/commands/ts.add)
    - [SCAN](https://redis.io/docs/latest/commands/scan/)
    - [SORT](https://redis.io/docs/latest/commands/sort/)

- [Hiredis 명령 페이지](https://redis.io/docs/latest/develop/clients/hiredis/issue-commands/)에 RESP3 응답 타입 문서화
- [CSC 동작 명확화](../clients/client-side-caching.md)

---

### 검색 및 쿼리

- 모범 사례:

    - [개발에서 프로덕션까지의 안내서](../ai/search-and-query/best-practices/dev-to-prod-best-practices.md)
    - [확장 가능한 쿼리](../ai/search-and-query/best-practices/scalable-query-best-practices.md)
    - [인덱스 수명 주기](../ai/search-and-query/best-practices/index-mgmt-best-practices.md)

- 새 주제/업데이트된 주제:

    - [자동 완성](../ai/search-and-query/advanced-concepts/autocomplete.md)
    - [이스케이프와 토큰화](../ai/search-and-query/advanced-concepts/escaping.md)
    - [지리 인덱싱](../ai/search-and-query/indexing/geoindex.md)
    - [정렬, 점수 계산, 어간 추출](../ai/search-and-query/advanced-concepts/sorting.md)

---

### 클라이언트 라이브러리

#### Go

- [트랜잭션/파이프라인 예제](https://redis.io/docs/latest/develop/clients/go/transpipe/)
- [JSON 쿼리](https://redis.io/docs/latest/develop/clients/go/queryjson/)

#### .NET

- [벡터 검색](https://redis.io/docs/latest/develop/clients/dotnet/nredisstack/vecsearch/)
- [트랜잭션/파이프라인 사용법](https://redis.io/docs/latest/develop/clients/dotnet/transpipe/)
- [JSON 쿼리](https://redis.io/docs/latest/develop/clients/dotnet/nredisstack/queryjson/)

#### Java (Jedis)

- [벡터 검색](https://redis.io/docs/latest/develop/clients/jedis/vecsearch/)
- [트랜잭션/파이프라인 사용법](https://redis.io/docs/latest/develop/clients/jedis/transpipe/)

#### Node.js

- [벡터 쿼리](https://redis.io/docs/latest/develop/clients/nodejs/vecsearch/)
- [트랜잭션/파이프라인 예제](https://redis.io/docs/latest/develop/clients/nodejs/transpipe/)
- [JSON 쿼리](https://redis.io/docs/latest/develop/clients/nodejs/queryjson/)

#### Redis-py

- [ScanIter 사용법](../clients/redis-py/scaniter.md)
- [벡터 검색](../clients/redis-py/vecsearch.md)
- [트랜잭션/파이프라인 사용법](../clients/redis-py/transpipe.md)
- [JSON 쿼리](../clients/redis-py/queryjson.md)

#### Lettuce

- [클러스터 연결](https://redis.io/docs/latest/develop/clients/lettuce/connect/)
- [프로덕션 사용](https://redis.io/docs/latest/develop/clients/lettuce/produsage/)

#### Hiredis

- 전체 클라이언트 안내서:

    - [개요](https://redis.io/docs/latest/develop/clients/hiredis/)
    - [연결](https://redis.io/docs/latest/develop/clients/hiredis/connect/)
    - [명령 실행](https://redis.io/docs/latest/develop/clients/hiredis/issue-commands/)
    - [응답 처리](https://redis.io/docs/latest/develop/clients/hiredis/handle-replies/)
    - [트랜잭션과 파이프라인](https://redis.io/docs/latest/develop/clients/hiredis/transpipe/)

## 2024년 4분기(10월-12월) 업데이트

- [어트리뷰트 타입](../reference/protocol-spec.md#attributes)을 포함하도록 RESP3 사양 문서를 업데이트했습니다.
- [키 제거](../reference/eviction/index.md) 페이지를 업데이트했습니다.
- 새로운 Redis Search 자동 완성 [기능](https://redis.io/docs/latest/develop/tools/insight/#workbench)과 관련하여 Redis Insight 페이지를 업데이트했습니다.
- [클라이언트 페이지](../clients/index.md)를 재구성하고 테스트 가능한 연결 예제를 추가했습니다.
- [Redis Open Source](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/release-notes/redisce/) 및 [Redis Stack](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/release-notes/redisstack/) 릴리스 노트를 추가했습니다.
- 새로운 [AI를 위한 Redis](../ai/index.md) 페이지를 추가했습니다.
- 새로운 [Predis(PHP 클라이언트 라이브러리)](https://redis.io/docs/latest/develop/clients/php/) 페이지를 추가했습니다.

## 2024년 3분기(7월-9월) 업데이트

- [Redis를 사용한 RAG 빠른 시작 안내서](../get-started/rag.md)를 업데이트했습니다.
- [Redis Open Source 버전 7.4](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/release-notes/redisce/)에 대한 업데이트입니다.
- 새로운 [Redis Insight 디버깅](https://redis.io/docs/latest/develop/tools/insight/debugging/) 페이지를 추가했습니다.
- [벡터 인덱싱 페이지](../ai/search-and-query/vectors/index.md)의 대대적인 재작성/재구성을 완료했습니다.
- 새로운 [클라이언트 측 캐싱 페이지](../clients/client-side-caching.md)를 추가했습니다.
- [Redis Insight의 RDI 기능](https://redis.io/docs/latest/develop/tools/insight/rdi-connector/)에 대한 새 문서를 추가했습니다.
- [Redis for VS Code 기능](../tools/redis-for-vscode/index.md)에 대한 새 문서를 추가했습니다.
- Redis Search [쿼리](../ai/search-and-query/query/index.md) 페이지에 여러 언어의 코드 예제를 추가했습니다.
- [지원되는 클라이언트](../clients/client-side-caching.md#which-client-libraries-support-client-side-caching) 페이지에 클라이언트 측 캐싱 정보를 추가했습니다.
- [Redis 클라이언트 콘텐츠](../clients/index.md)에 수많은 변경을 적용했습니다.
