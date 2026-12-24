<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/rag/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 도구

_백그라운드 인덱싱, 여러 검색 전략, 하이브리드 검색을 통해 에이전트가 문서 지식 베이스에 접근할 수 있게 합니다._

## 개요

`rag` 도구 세트를 사용하면 에이전트가 응답하기 전에 문서를 검색해 관련 정보를 찾을 수 있습니다. 지식 베이스는 구성 최상위의 `rag:` 아래에 한 번 선언한 다음 `type: rag, ref: <name>`으로 어떤 에이전트에서든 참조합니다. Docker Agent는 다음을 지원합니다.

- **백그라운드 인덱싱**: 파일이 자동으로 인덱싱되고 변경되면 다시 인덱싱됩니다.
- **여러 전략**: 시맨틱 임베딩, BM25 키워드 검색, LLM으로 강화된 검색
- **하이브리드 검색**: 최상의 결과를 위해 전략을 결합하고 결과를 융합합니다.
- **재순위화(reranking)**: 특화된 모델로 결과의 점수를 다시 매겨 관련성을 높입니다.

RAG는 문서 모음이 직접 인라인으로 넣기에 너무 크거나 여러 턴/세션에 걸쳐 반복적으로 조회될 때 선택할 전략입니다. `@`/`/attach` 첨부 파일 및 프롬프트 파일과의 비교는 [대용량 입력 전략 선택하기](../../guides/headless/index.md#choosing-a-large-input-strategy)를 참고하세요.

## 빠른 시작

```yaml
rag:
  my_docs:
    tool:
      description: "Technical documentation"
    docs: [./documents, ./some-doc.md]
    strategies:
      - type: chunked-embeddings
        embedding_model: openai/text-embedding-3-small
        database: ./docs.db
        vector_dimensions: 1536

agents:
  root:
    model: openai/gpt-4o
    instruction: |
      You have access to a knowledge base. Use it to answer questions.
    toolsets:
      - type: rag
        ref: my_docs
```

### 에이전트 간에 지식 베이스 공유하기

여러 에이전트가 같은 지식 베이스를 참조하면 하나의 인덱스를 공유합니다. 몇 개의 에이전트가 사용하든 Docker Agent는 각 문서를 한 번만 인덱싱하고, 파일 감시기를 하나만 실행하며, 변경된 파일을 한 번만 다시 임베딩합니다. 임베딩 호출은 에이전트 수만큼 곱해지지 않고 지식 베이스 자체의 `max_embedding_concurrency`로 제한됩니다.

참조는 같은 구성과 같은 자격 증명으로 해석될 때만 인덱스를 공유합니다. `name:`을 재정의하는 참조나 다른 자격 증명으로 로드된 세션은 자체 인덱스를 갖습니다. 공유 지식 베이스의 백그라운드 인덱싱은 어떤 세션에도 귀속되지 않습니다.

```yaml
agents:
  researcher:
    model: anthropic/claude-sonnet-4-5
    toolsets:
      - type: rag
        ref: my_docs   # shares one index...
  writer:
    model: anthropic/claude-sonnet-4-5
    toolsets:
      - type: rag
        ref: my_docs   # ...with this reference
```

## 검색 전략

### 청크 임베딩(시맨틱 검색)

임베딩 모델을 사용해 의미적으로 유사한 콘텐츠를 찾습니다. 의도, 동의어, 다른 표현을 이해하는 데 가장 적합합니다.

```yaml
strategies:
  - type: chunked-embeddings
    embedding_model: openai/text-embedding-3-small
    database: ./vector.db
    vector_dimensions: 1536
    similarity_metric: cosine_similarity
    threshold: 0.5
    limit: 10
    embedding_batch_size: 50
    chunking:
      size: 1000
      overlap: 100
```

지원되는 임베딩 공급자는 **OpenAI**(및 OpenAI 호환 사용자 지정 공급자), **DMR**, **Google Gemini**([임베딩](../../providers/google/index.md#embeddings) 참고)입니다. `vector_dimensions`는 모델의 출력 크기와 일치해야 합니다. 예를 들어 `openai/text-embedding-3-small`은 1536, `google/gemini-embedding-2`는 3072입니다.

### 시맨틱 임베딩(LLM 강화)

임베딩하기 전에 LLM을 사용해 각 청크의 의미 요약을 생성하여 의미와 의도를 담습니다. 코드 검색과 구현 이해에 가장 적합합니다.

```yaml
strategies:
  - type: semantic-embeddings
    embedding_model: openai/text-embedding-3-small
    vector_dimensions: 1536
    chat_model: openai/gpt-4o-mini
    database: ./semantic.db
    ast_context: true # include AST metadata
    chunking:
      size: 1000
      code_aware: true # AST-aware chunking
```

!!! note "Note"

    **장단점**

    시맨틱 임베딩은 검색 품질이 더 높지만 인덱싱이 더 느리고(청크마다 LLM 호출) API 비용이 추가로 듭니다.

### BM25(키워드 검색)

BM25 알고리즘을 사용하는 전통적인 키워드 일치 방식입니다. 정확한 용어, 기술 전문 용어, 코드 식별자에 가장 적합합니다.

```yaml
strategies:
  - type: bm25
    database: ./bm25.db
    k1: 1.5 # term frequency saturation
    b: 0.75 # length normalization
    threshold: 0.3
    limit: 10
    chunking:
      size: 1000
      overlap: 100
```

## 하이브리드 검색

최상의 결과를 위해 여러 전략을 결합합니다. 전략은 병렬로 실행되고 결과가 융합됩니다.

```yaml
rag:
  hybrid:
    docs: [./docs]
    strategies:
      - type: chunked-embeddings
        embedding_model: openai/text-embedding-3-small
        database: ./vector.db
        vector_dimensions: 1536
        limit: 20
        chunking: { size: 1000, overlap: 100 }
      - type: bm25
        database: ./bm25.db
        limit: 15
        chunking: { size: 1000, overlap: 100 }
    results:
      fusion:
        strategy: rrf # Reciprocal Rank Fusion
        k: 60
      deduplicate: true
      limit: 5
```

## 융합 전략

| 전략       | 적합한 경우                       | 설명                                                               |
| ---------- | --------------------------------- | ------------------------------------------------------------------ |
| `rrf`      | 일반적인 용도(권장)               | Reciprocal Rank Fusion. 순위 기반이며 점수 정규화가 필요 없음      |
| `weighted` | 성능 특성을 알고 있는 경우        | 전략에 서로 다른 가중치 부여(예: 임베딩: 0.7, BM25: 0.3)           |
| `max`      | 점수 척도가 같은 경우             | 모든 전략 중 가장 높은 점수를 사용                                 |

## 재순위화

특화된 모델로 검색된 문서의 점수를 다시 매겨 관련성을 높입니다.

```yaml
results:
  reranking:
    model: openai/gpt-4o-mini
    top_k: 10 # only rerank top 10
    threshold: 0.3 # minimum score after reranking
    criteria: |
      Prioritize official documentation over blog posts.
      Prefer recent information and practical examples.
  limit: 5
```

지원되는 재순위화 공급자는 **DMR**(네이티브 `/rerank` 엔드포인트), **OpenAI**, **Anthropic**, **Gemini**입니다.

## 코드 인식 청킹

소스 코드의 경우 AST 기반 청킹을 활성화해 함수와 메서드를 온전하게 유지하세요.

```yaml
chunking:
  size: 2000
  code_aware: true # Uses tree-sitter for AST-based chunking
```

!!! note "Note"

    **언어 지원**

    현재 Go(`.go`) 파일을 지원합니다. 더 많은 언어가 추가될 예정입니다. 지원되지 않는 파일 유형은 일반 텍스트 청킹으로 폴백합니다.

## 인덱싱 실패, 재시도, 백오프

임베딩 공급자가 요청에 속도 제한을 걸거나 일시적인 서버 오류를 반환하여 지식 베이스가 시작에 실패하면, Docker Agent는 에이전트 턴마다 공급자에 요청을 쏟아붓는 대신 제한된 지수 백오프로 재시도 간격을 벌립니다.

### 백오프를 유발하는 조건

**RAG 인덱싱**의 경우 도구 세트 게이트는 실패 유형에 따라 두 가지 신호로 작동합니다.

- **HTTP 429(속도 제한)**는 *첫 번째* 실패에서 전체 인덱싱 실행을 중단합니다. 계속하면 백오프를 요청한 공급자에 요청을 쏟아붓는 꼴이 되기 때문입니다. 이 중단 오류는 즉시 게이트에 도달합니다.
- 그 외에 **HTTP 408(요청 타임아웃)과 고정된 5xx 집합**(`500, 502, 503, 504, 529`)은 파일별로 처리됩니다. 단일 파일의 일시적인 실패는 건너뛰므로 나머지를 계속 인덱싱할 수 있습니다. 하지만 **실행에서 성공적으로 인덱싱된 파일이 하나도 없으면**, 즉 시도한 모든 파일이 이러한 재시도 가능 상태 중 하나를 받으면, 이를 일회성 문제가 아니라 지속적인 백엔드 실패로 취급하고 오류를 드러내어 다음 턴에 게이트가 작동하도록 합니다([#4097](https://github.com/docker/docker-agent/issues/4097)에서 수정됨. 이전에는 429만 게이트에 도달했습니다).

| 실패 종류 | 동작 |
|---|---|
| HTTP 429(속도 제한) | 첫 실패에서 실행을 중단하고 백오프: 다음 시도 지연 |
| 일부 파일에만 국한된 HTTP 408 또는 5xx | 파일별로 건너뜀. 실행은 성공하고 백오프 없음(인덱싱된 파일은 유지되고 실패한 파일은 다음 실행에서 재시도) |
| 모든 파일에 영향을 주는 HTTP 408 또는 5xx | 실행이 실패하고 백오프: 다음 시도 지연 |
| 기타 실패(구성 오류, 인증, 인식되지 않는 4xx) | 빠르게 실패: 추가 지연 없이 턴마다 재시도 |
| 컨텍스트 취소 또는 에이전트 종료 | 즉시: 지연 없음 |

!!! note "Note"

    이 유발 조건 집합(429는 항상, 408/5xx는 모든 파일에 걸쳐 지속될 때)은 RAG/임베딩 경로에만 해당합니다. 다른 도구 세트 유형은 같은 게이트에 대해 자체 유발 조건 집합을 갖습니다. 예를 들어 원격 MCP 도구 세트는 408과 같은 고정 5xx 집합에 대해 (지속적인 실패뿐 아니라) 모든 연결 시도의 간격을 조절하고([MCP 시작 실패 동작](../mcp/index.md#lifecycle-auto-restart-profiles) 참고), A2A 도구 세트는 같은 방식으로 에이전트 카드 가져오기의 간격을 조절합니다([A2A 시작 실패 동작](../a2a/index.md#startup-failure-behaviour) 참고).

### 재시도 정책과 매개변수

백오프는 **가산 지터가 있는 제한된 지수 방식**입니다.

- **기본 지연**: 15초
- **최대 지연**: 최대 약 6분(5분 상한에 최대 20%의 가산 지터)
- **증가**: 재시도 가능한 실패가 연속될 때마다 두 배로 증가(15s → 30s → 1m → 2m → 4m → 5m)
- **지터**: 각 대기 시간은 `[nominal, 1.2×nominal]` 범위의 임의 값(가산 0~20%)이므로, 동시에 실행되는 지식 베이스 소스의 재시도가 분산되어 공급자에 한꺼번에 요청을 쏟아붓지 않습니다.
- **Retry-After 재정의**: 임베딩 공급자가 `Retry-After` 헤더로 응답하면 그 힌트가 계산된 지연을 재정의합니다(최대 5분으로 제한되며, 동시 재시도를 분산하기 위해 같은 가산 지터가 적용됩니다).

게이트는 가벼운 실제 시각 검사이며 백그라운드 스레드나 타이머를 만들지 않습니다. 백오프 구간이 얼마나 남았든 Stop 명령이나 에이전트 종료는 즉시 적용됩니다.

### 오래 걸리는 인덱싱 실행

RAG를 포함한 모든 도구 세트의 시작은 30초 *대기* 예산(`tools.DefaultStartTimeout`)으로 제한됩니다. 도구 세트의 `Start`가 30초 안에 반환되지 않으면, 멈춘 MCP 서버의 경우와 똑같이 호출자가 대기를 멈추고 해당 도구 세트의 도구 없이 턴이 진행됩니다. 이 예산은 끝내 시작되지 않는 도구 세트를 감지하기 위한 것이며 인덱싱 자체의 기한이 아닙니다.

큰 지식 베이스는 인덱싱에 30초보다 훨씬 오래 걸리는 것이 정상일 수 있습니다. 예전에는 30초 시점에 진행 중인 인덱싱을 중단하여 처리 중인 파일의 아직 커밋되지 않은 임베딩이 모두 버려졌습니다. 이제 RAG 도구 세트는 이미 파일 감시기를 분리하는 것과 같은 방식으로 인덱싱을 호출자의 대기 예산에서 분리합니다. 30초 예산이 만료되면 다음과 같이 됩니다.

- 현재 턴은 RAG 도구 없이 진행됩니다(기존의 "taking too long to start" 경고와 TUI 진행 이벤트는 여전히 적용됩니다).
- 인덱싱은 백그라운드에서 계속 실행됩니다.
- 인덱싱이 끝난 파일은 파일별로 원자적으로 저장되므로(파일은 항상 완전히 인덱싱되었거나 손대지 않은 상태입니다. #4073/#4158 참고) 이 예산 때문에 진행 상황이 손실되는 일은 없습니다.
- 이후 턴의 `Start` 호출이 도구 세트를 이어받습니다. 인덱싱이 완료되었으면 도구를 즉시 사용할 수 있고, 아직 실행 중이면 그 턴도 도구 없이 진행됩니다.

이는 **눈에 보이는 동작 변경**입니다. 이전의 30초 구간 안에, 맨 첫 턴에서 인덱싱을 마치던(따라서 도구를 제공하던) 지식 베이스는 이제 인덱싱이 완료된 이후에 오는 턴에서 그렇게 합니다. 인덱싱에 30초가 걸리지 않으면 달라지는 것이 없습니다.

`indexing_timeout`은 30초 대기 예산과 별개로 인덱싱 자체를 제한합니다. 멈춘 공급자 연결이 지식 베이스의 인덱싱 잠금을 영원히 붙잡지 못하게 하려는 목적으로만 존재합니다.

```yaml
rag:
  codebase:
    indexing_timeout: 2h # Go duration; "0s" = unbounded; default 30m
    docs: [./knowledge-base]
    strategies:
      - type: chunked-embeddings
        embedding_model: openai/text-embedding-3-small
```

- 기본값: 생략하면 `30m`입니다.
- `0s`는 제한이 없음을 뜻합니다. 음수 값은 구성 유효성 검사 시점에 거부됩니다.
- 만료는 공급자 오류가 아니라 단순한 타임아웃입니다. 위에서 설명한 백오프 게이트를 작동시키지 **않으며**, 다음 턴의 `Start`는 대기 시간이 끝나기를 기다리지 않고 즉시 인덱싱을 재개합니다. 이미 저장된 파일은 유지되고, 완료되지 않은 파일은 재개할 때 다시 인덱싱됩니다.
- 분리된 인덱싱 실행 *중에* 공급자가 반환하는 429/408/5xx는 이 모든 것의 영향을 받지 않습니다. 여전히 위에서 설명한 그대로 실행을 중단하고 백오프 게이트를 작동시킵니다.

### 운영상의 영향

**이전**: 속도 제한이 걸린 지식 베이스가 에이전트 턴마다 다시 인덱싱되었습니다. `max_indexing_concurrency × max_embedding_concurrency`개의 동시 공급자 호출이 몇 밀리초 안에 다시 시작될 수 있어, 지식 베이스와 에이전트 자체의 모델 호출 모두 속도 제한에 쉽게 걸렸습니다.

**이후**: 재시도 간격이 벌어지고 지터가 적용되므로 공급자가 다음 시도 전에 회복할 여유가 생깁니다. 에이전트는 영향을 받지 않는 다른 도구 세트로 계속 작업합니다.

### 표시되는 내용

- 지식 베이스가 처음 시작에 실패하면 Docker Agent는 경고를 한 번 기록합니다. 그 사이의 반복된 실패는 디버그 수준으로만 기록되므로 턴마다 알림이 쏟아지지 않습니다. 복구는 의도적으로 아무 알림도 남기지 않습니다. 에이전트의 도구 목록에 도구가 나타나는 것이 인덱싱이 성공했다는 신호입니다.
- 지식 베이스 도구는 인덱싱이 성공할 때까지 에이전트의 도구 목록에 나타나지 않습니다. 시작에 성공해도 알림은 없으며, 도구가 목록에 표시되고 에이전트가 이를 사용합니다.

### 반복되는 429/5xx/408 오류 문제 해결

로그에 `429`, `5xx`, `408` 오류가 지속적으로 보이면 다음을 시도하세요.

1. **공급자의 속도 제한을 확인하세요.** 임베딩 API 키의 분당 요청 할당량이 낮을 수 있습니다. 요금제를 업그레이드하거나 다른 API 키를 사용하면 도움이 될 수 있습니다.
2. **동시성을 줄이세요.** chunked-embeddings와 semantic-embeddings 전략은 `max_indexing_concurrency`(기본값 `3`)와 `max_embedding_concurrency`(기본값 `3`) 매개변수를 받습니다. 이 값을 낮추면 동시 요청이 줄어듭니다.

    ```yaml
    rag:
      docs:
        docs: [./knowledge-base]
        strategies:
          - type: chunked-embeddings
            max_indexing_concurrency: 1
            max_embedding_concurrency: 1
    ```

3. **할당량이 더 높은 모델을 사용하세요.** 일부 공급자는 특정 임베딩 모델 등급에 더 높은 속도 제한을 제공합니다.

## RAG 디버깅

검색 세부 정보를 보려면 디버그 로깅을 활성화하세요.

```bash
$ docker agent run config.yaml --debug --log-file debug.log
```

`[RAG Manager]`, `[Chunked-Embeddings Strategy]`, `[BM25 Strategy]`, `[RRF Fusion]`, `[Reranker]` 로그 태그를 찾아보세요.

**영구적인 모델 오류는 조기에 중단됩니다.** 임베딩 모델, 시맨틱 LLM 모델, 재순위화 모델이 영구적인 오류(HTTP 400, 401, 404, 429: 잘못된 구성, 잘못된 인증, 알 수 없는 모델, 속도 제한)를 반환하면, Docker Agent는 모델 구성이 유효하지 않은 것으로 보고 실패가 뻔한 요청을 다시 시도하는 대신 즉시 중지합니다.

- **인덱싱**: 첫 번째 영구적인 실패(429 포함) 후 전체 인덱싱 실행이 중단됩니다. 오류가 로그에 드러나므로, 조용히 불완전한 결과가 만들어지는 대신 모델 이름이나 API 키가 잘못되었는지 바로 알 수 있습니다.
- **재순위화**: 영구적인 오류(429 포함)가 발생하면 매니저의 수명 동안 재순위화기가 영구적으로 비활성화됩니다. 이후의 질의는 재순위화되지 않은 결과로 폴백합니다. 일시적인 오류(5xx, 타임아웃)만 폴백한 뒤 다음 질의에서 다시 시도합니다.

!!! tip "Tip"

    **예제**

    실행 가능한 전체 구성은 GitHub 저장소의 [RAG 예제](https://github.com/docker/docker-agent/tree/main/examples/rag)를 참고하세요.

## 구성 레퍼런스

### 최상위 RAG 필드

| 필드               | 타입     | 기본값  | 설명                                                                                                                                           |
| ------------------ | -------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs`             | []string | —       | 문서 경로/디렉터리(모든 전략에서 공유)                                                                                                         |
| `description`      | string   | —       | 이 RAG 소스에 대한 사람이 읽을 수 있는 설명                                                                                                    |
| `respect_vcs`      | boolean  | `true`  | 문서를 인덱싱할 때 `.gitignore` 파일을 준수                                                                                                    |
| `indexing_timeout` | string   | `30m`   | 단일 인덱싱 실행의 상한으로, 30초 도구 세트 시작 대기 예산과 분리됨. `0s`는 무제한. [오래 걸리는 인덱싱 실행](#long-indexing-runs) 참고        |
| `strategies`       | []object | —       | 검색 전략 구성의 배열                                                                                                                          |
| `results`          | object   | —       | 후처리: 융합, 재순위화, 중복 제거, 최종 제한                                                                                                   |

### Chunked-Embeddings 전략

| 필드                        | 타입   | 기본값              | 설명                                                         |
| --------------------------- | ------ | ------------------- | ------------------------------------------------------------ |
| `embedding_model`           | string | —                   | **필수.** 임베딩 모델 참조                                   |
| `database`                  | string | —                   | 로컬 SQLite 데이터베이스의 경로                              |
| `vector_dimensions`         | int    | —                   | 임베딩 차원(예: text-embedding-3-small은 1536)               |
| `similarity_metric`         | string | `cosine_similarity` | 유사도 지표                                                  |
| `threshold`                 | float  | `0.5`               | 최소 유사도 점수(0~1)                                        |
| `limit`                     | int    | `5`                 | 이 전략의 최대 결과 수                                       |
| `embedding_batch_size`      | int    | `50`                | 임베딩 요청당 청크 수                                        |
| `max_embedding_concurrency` | int    | `3`                 | 최대 동시 임베딩 요청 수                                     |
| `max_indexing_concurrency`  | int    | `3`                 | 최대 동시 파일 인덱싱 작업 수                                |
| `chunking.size`             | int    | `1500`              | 청크 크기(문자 수). `code_aware`가 설정되면 `4000`           |
| `chunking.overlap`          | int    | `75`                | 청크 간 겹침(문자 수)                                        |
| `chunking.code_aware`       | bool   | `false`             | AST 기반 청킹(Go 파일 전용)                                  |

### Semantic-Embeddings 전략

| 필드                       | 타입   | 기본값     | 설명                                                               |
| -------------------------- | ------ | ---------- | ------------------------------------------------------------------ |
| `embedding_model`          | string | —          | **필수.** 임베딩 모델 참조                                         |
| `chat_model`               | string | —          | **필수.** 의미 요약을 생성할 LLM                                   |
| `vector_dimensions`        | int    | —          | **필수.** 임베딩 차원 수                                           |
| `database`                 | string | —          | 로컬 SQLite 데이터베이스 경로                                      |
| `semantic_prompt`          | string | (내장)     | 사용자 지정 프롬프트 템플릿(`${path}`, `${content}`, `${ast_context}`) |
| `ast_context`              | bool   | `false`    | tree-sitter AST 메타데이터를 프롬프트에 포함                       |
| `threshold`                | float  | `0.5`      | 최소 유사도 점수(0~1)                                              |
| `limit`                    | int    | `5`        | 최대 결과 수                                                       |
| `max_indexing_concurrency` | int    | `3`        | 동시에 인덱싱할 최대 파일 수                                       |
| `chunking.size`            | int    | `1500`     | 청크 크기(문자 수, `code_aware`를 설정하면 `4000`)                 |
| `chunking.overlap`         | int    | `75`       | 청크 간 겹침                                                       |
| `chunking.code_aware`      | bool   | `false`    | AST 기반 청킹                                                      |

### BM25 전략

| 필드               | 타입   | 기본값  | 설명                                            |
| ------------------ | ------ | ------- | ----------------------------------------------- |
| `database`         | string | —       | 로컬 SQLite 데이터베이스 경로                   |
| `k1`               | float  | `1.5`   | 용어 빈도 포화도(1.2~2.0 권장)                  |
| `b`                | float  | `0.75`  | 길이 정규화(0~1)                                |
| `threshold`        | float  | `0.0`   | 최소 BM25 점수                                  |
| `limit`            | int    | `5`     | 최대 결과 수                                    |
| `chunking.size`    | int    | `1500`  | 청크 크기(문자 수)                              |
| `chunking.overlap` | int    | `75`    | 청크 간 겹침                                    |

### 결과(후처리)

| 필드                  | 타입   | 기본값  | 설명                                                        |
| --------------------- | ------ | ------- | ----------------------------------------------------------- |
| `fusion.strategy`     | string | `rrf`   | 융합 방법: `rrf`, `weighted`, `max` 중 하나                 |
| `fusion.k`            | int    | `60`    | RRF 순위 상수                                               |
| `deduplicate`         | bool   | `true`  | 중복 결과 제거                                              |
| `limit`               | int    | `15`    | 최종 결과 수                                                |
| `include_score`       | bool   | `false` | 결과에 관련도 점수 포함                                     |
| `return_full_content` | bool   | `false` | 일치한 청크만이 아니라 문서 전체 내용 반환                  |
| `reranking.model`     | string | —       | 재순위화 모델 참조                                          |
| `reranking.top_k`     | int    | (`limit`) | 상위 K개 결과만 재순위화합니다. 결과의 `limit`가 설정되어 있으면 그 값이 기본값입니다. |
| `reranking.threshold` | float  | `0.5`   | 재순위화 후 최소 관련도 점수                                |
| `reranking.criteria`  | string | —       | 재순위화 모델에 제공할 사용자 지정 관련도 지침              |
