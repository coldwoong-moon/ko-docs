<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/overview | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# TypeScript SDK

추적, 평가, 플랫폼 상호작용을 위한 가벼운 TypeScript 패키지

Phoenix의 TypeScript SDK는 모듈식으로 설계되어 필요한 것만 설치할 수 있습니다. 각 패키지는 특정한 목적을 수행하며, 독립적으로 사용하거나 함께 사용할 수 있습니다.

- **[@arizeai/phoenix-client](https://www.npmjs.com/package/@arizeai/phoenix-client)**

    Phoenix 플랫폼을 위한 API

- **[@arizeai/phoenix-otel](https://www.npmjs.com/package/@arizeai/phoenix-otel)**

    Node.js용 OpenTelemetry 추적

- **[@arizeai/phoenix-evals](https://www.npmjs.com/package/@arizeai/phoenix-evals)**

    LLM 평가 및 지표 도구 모음

- **[@arizeai/openinference-core](arizeai-openinference-core.md)**

    계측 도우미

- **[@arizeai/phoenix-cli](https://www.npmjs.com/package/@arizeai/phoenix-cli)**

    트레이스용 명령줄 인터페이스

## 설치

필요에 따라 모든 패키지를 함께 설치하거나 개별적으로 설치하세요.

```bash
# Install everything
npm install @arizeai/phoenix-client @arizeai/phoenix-otel @arizeai/phoenix-evals

# Or install individually
npm install @arizeai/phoenix-client   # REST API client
npm install @arizeai/phoenix-otel     # Tracing + manual helpers
npm install @arizeai/phoenix-evals    # Evaluations
npm install @arizeai/openinference-core  # Framework-agnostic instrumentation core

# Install CLI globally
npm install -g @arizeai/phoenix-cli   # Command-line interface
```

!!! note

    이제 각 Phoenix SDK 패키지는 AI SDK가 사용하는 것과 같은 로컬 설치 패턴을 따라, 엄선된 문서와 소스 코드를 `node_modules`에 직접 담아 제공합니다.

    - `node_modules/@arizeai/phoenix-client/docs/`와 `src/`
    - `node_modules/@arizeai/phoenix-evals/docs/`와 `src/`
    - `node_modules/@arizeai/phoenix-otel/docs/`와 `src/`

    이 번들 문서는 설치한 패키지와 버전이 일치하고, 네트워크 접근이 필요 없으며, 이 탐색 트리의 패키지 문서 절과 구성이 같습니다.

## 환경 변수

모든 패키지는 매끄럽게 설정할 수 있도록 공통 Phoenix 환경 변수를 따릅니다.

| 변수 | 설명 | 사용하는 곳 |
|---|---|---|
| `PHOENIX_ENDPOINT` | Phoenix 기본 URL. 트레이스 내보내기를 제외한 모든 것의 정식 설정 | 클라이언트, CLI |
| `PHOENIX_COLLECTOR_ENDPOINT` | 트레이스를 내보낼 기본 URL | OTEL(`PHOENIX_ENDPOINT`가 설정되지 않으면 클라이언트와 CLI가 이 값에서 추론) |
| `PHOENIX_API_KEY` | 인증용 API 키 | 클라이언트, OTEL, CLI |
| `PHOENIX_CLIENT_HEADERS` | 사용자 지정 HTTP 헤더(JSON) | 클라이언트, OTEL, CLI |
| `PHOENIX_PROJECT` | 프로젝트 이름 또는 ID | OTEL, CLI |

---

## @arizeai/phoenix-client

[![NPM Version](https://img.shields.io/npm/v/%40arizeai%2Fphoenix-client)](https://www.npmjs.com/package/@arizeai/phoenix-client)

Phoenix REST API용 TypeScript 클라이언트입니다. 프롬프트, 데이터셋, 실험을 관리하고, TypeScript 자동 완성을 완전히 지원받으며 모든 Phoenix 엔드포인트에 접근합니다.

- **프롬프트**: OpenAI, Anthropic, Vercel AI용 SDK 도우미로 프롬프트 템플릿을 만들고, 버전을 관리하고, 가져옵니다
- **데이터셋**: 실험과 평가를 위한 데이터셋을 만들고 관리합니다
- **실험**: 자동 추적과 함께 평가를 실행하고 실험 결과를 추적합니다
- **평가 테스트**: `@arizeai/phoenix-client/vitest`와 `/jest`를 통해 데이터셋 기반 평가를 Vitest나 Jest 테스트로 실행합니다
- **REST API**: 강하게 타입이 지정된 요청으로 모든 Phoenix 엔드포인트에 접근합니다

- **[사용 가이드](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-client)**

    예제와 시작하기

- **[API 레퍼런스](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-client.html)**

    TypeScript API 문서

- **[npm](https://www.npmjs.com/package/@arizeai/phoenix-client)**

    npm의 패키지

---

## @arizeai/phoenix-otel

[![NPM Version](https://img.shields.io/npm/v/%40arizeai%2Fphoenix-otel)](https://www.npmjs.com/package/@arizeai/phoenix-otel)

Phoenix로 트레이스를 보내기 위한 OpenTelemetry 래퍼입니다. 자동 구성과 Node.js 애플리케이션 계측 지원으로 설정을 간소화합니다.

- **간단한 설정**: `register()` 호출 한 번으로 추적을 구성합니다
- **Phoenix를 인식하는 기본값**: `PHOENIX_COLLECTOR_ENDPOINT`, `PHOENIX_API_KEY`와 그 밖의 환경 변수를 읽습니다
- **OpenInference 도우미 표면**: `withSpan`, `traceChain`, `traceAgent`, `traceTool`, `observe`, 컨텍스트 세터, 어트리뷰트 빌더, `OITracer`를 다시 내보냅니다
- **제공자 교체에 안전한 래퍼**: 다시 내보낸 도우미는 래핑된 함수가 실행될 때 기본 트레이서를 확인합니다
- **프로덕션 준비 완료**: 배치 처리와 인증 지원이 내장되어 있습니다
- **자동 계측**: HTTP, Express와 그 밖의 OpenTelemetry 계측을 지원합니다
- **수동 추적**: OpenTelemetry API로 사용자 지정 스팬을 만듭니다

- **[사용 가이드](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-otel)**

    예제와 시작하기

- **[API 레퍼런스](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-otel.html)**

    TypeScript API 문서

- **[npm](https://www.npmjs.com/package/@arizeai/phoenix-otel)**

    npm의 패키지

---

## @arizeai/phoenix-evals

[![NPM Version](https://img.shields.io/npm/v/%40arizeai%2Fphoenix-evals)](https://www.npmjs.com/package/@arizeai/phoenix-evals)

LLM 애플리케이션을 위한 TypeScript 평가 라이브러리입니다. 충실도 감지, 관련성 채점, 그 밖의 평가 작업을 위해 사용자 지정 평가자를 만들거나 미리 만들어진 평가자를 사용합니다.

- **공급업체에 구애받지 않음**: 모든 AI SDK 제공자(OpenAI, Anthropic 등)와 동작합니다
- **미리 만들어진 평가자**: 충실도 감지, 관련성 채점 등
- **사용자 지정 분류기**: 사용자 지정 프롬프트로 자체 평가자를 만듭니다
- **실험 통합**: 실험을 위해 `@arizeai/phoenix-client`와 매끄럽게 동작합니다

- **[사용 가이드](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-evals)**

    예제와 시작하기

- **[API 레퍼런스](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.html)**

    TypeScript API 문서

- **[npm](https://www.npmjs.com/package/@arizeai/phoenix-evals)**

    npm의 패키지

---

## @arizeai/openinference-core

[![NPM Version](https://img.shields.io/npm/v/%40arizeai%2Fopeninference-core)](https://www.npmjs.com/package/@arizeai/openinference-core)

OpenInference는 LLM 애플리케이션을 추적하기 위한 계측 유틸리티를 제공합니다. 코어 패키지(`@arizeai/openinference-core`)는 추적 도우미, 데코레이터, 컨텍스트 어트리뷰트 전파를 제공합니다.

이미 Phoenix를 사용하고 있다면 `@arizeai/phoenix-otel`이 같은 패키지 경로에서 이 도우미를 다시 내보냅니다. Phoenix의 추적 등록 계층 없이 프레임워크에 구애받지 않는 도우미만 원할 때 `@arizeai/openinference-core`를 직접 설치하세요.

### 추적 도우미

OpenInference 스팬으로 함수를 계측하는 편리한 래퍼입니다.

- **`withSpan`**: 모든 함수(동기 또는 비동기)를 OpenTelemetry 추적으로 감쌉니다
- **`traceChain`**: 워크플로 시퀀스와 파이프라인을 추적합니다
- **`traceAgent`**: 자율 에이전트를 추적합니다
- **`traceTool`**: 외부 도구 호출을 추적합니다

### 데코레이터

- **`@observe`**: 설정 가능한 스팬 종류로 클래스 메서드를 자동 추적하는 데코레이터

### 어트리뷰트 도우미

일반적인 LLM 작업에 맞는 형식의 어트리뷰트를 생성합니다.

- **`getLLMAttributes`**: LLM 추론용 어트리뷰트(모델, 메시지, 토큰)
- **`getEmbeddingAttributes`**: 임베딩 작업용 어트리뷰트
- **`getRetrieverAttributes`**: 문서 검색용 어트리뷰트
- **`getToolAttributes`**: 도구 정의용 어트리뷰트

### 컨텍스트 전파

컨텍스트 세터로 트레이스 전반의 메타데이터를 추적합니다.

- **`setSession`**: 세션 ID로 멀티턴 대화를 그룹화합니다
- **`setUser`**: 사용자 ID로 대화를 추적합니다
- **`setMetadata`**: 운영에 필요한 사용자 지정 메타데이터를 추가합니다
- **`setTags`**: 스팬 필터링을 위한 태그를 추가합니다
- **`setPromptTemplate`**: 프롬프트 템플릿, 버전, 변수를 추적합니다

### 프레임워크 계측기

널리 쓰이는 AI 프레임워크를 자동 계측하려면 추가 패키지를 설치하세요.

```bash
npm install @arizeai/openinference-instrumentation-openai      # OpenAI
npm install @arizeai/openinference-instrumentation-langchain   # LangChain
npm install @arizeai/openinference-instrumentation-anthropic   # Anthropic
```

- **[사용 가이드](arizeai-openinference-core.md)**

    예제와 시작하기

- **[API 레퍼런스](https://openinf.dev/js/openinference-core.html)**

    TypeScript API 문서

- **[npm](https://www.npmjs.com/package/@arizeai/openinference-core)**

    npm의 패키지

---

## @arizeai/phoenix-cli

[![NPM Version](https://img.shields.io/npm/v/%40arizeai%2Fphoenix-cli)](https://www.npmjs.com/package/@arizeai/phoenix-cli)

Phoenix 프로젝트에서 트레이스 데이터를 가져오는 명령줄 인터페이스입니다. 터미널에서 직접 트레이스를 가져오고, 디버깅하고, 분석하거나 AI 코딩 어시스턴트와 통합합니다.

- **즉각적인 디버깅**: 명령 하나로 최근 트레이스를 가져옵니다
- **대량 내보내기**: 분석이나 데이터셋을 위해 트레이스를 JSON 파일로 내보냅니다
- **파이프라인 친화적**: 출력을 `jq`나 다른 Unix 유틸리티로 파이프합니다
- **AI 어시스턴트 통합**: 자동 분석을 위해 코딩 에이전트에 트레이스를 제공합니다

- **[사용 가이드](arizeai-phoenix-cli.md)**

    예제와 시작하기

- **[npm](https://www.npmjs.com/package/@arizeai/phoenix-cli)**

    npm의 패키지
