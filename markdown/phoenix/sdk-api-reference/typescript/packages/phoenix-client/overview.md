<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/overview | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 개요

Phoenix 플랫폼 API를 위한 타입이 지정된 TypeScript 클라이언트

`@arizeai/phoenix-client`는 Phoenix 플랫폼 API를 위한 타입이 지정된 TypeScript 클라이언트입니다. 작은 루트 REST 클라이언트와 함께 프로젝트, 프롬프트, 데이터셋, 실험, 평가자, 스팬, 세션, 트레이스, 비밀, 사용자, CI에 적합한 데이터셋 기반 평가 테스트를 위한 용도별 모듈 진입점을 제공합니다.

## 설치

```bash
npm install @arizeai/phoenix-client
```

## 최소 예제

```ts
import { createClient } from "@arizeai/phoenix-client";
import { listDatasets } from "@arizeai/phoenix-client/datasets";

const client = createClient();
const datasets = await listDatasets({ client });
```

## `node_modules`의 문서와 소스

설치한 뒤에는 코딩 에이전트가 설치된 패키지를 직접 살펴볼 수 있습니다.

```text
node_modules/@arizeai/phoenix-client/docs/
node_modules/@arizeai/phoenix-client/src/
```

이렇게 하면 에이전트는 버전이 일치하는 문서와 함께, 프로젝트에 실제로 포함된 구현과 생성된 API 타입을 그대로 얻습니다.

## 모듈 맵

| 임포트 | 용도 |
|---|---|
| `@arizeai/phoenix-client` | `createClient`, 생성된 OpenAPI 타입, 설정 헬퍼 |
| `@arizeai/phoenix-client/projects` | 프로젝트 목록 조회와 보존 정책 할당 |
| `@arizeai/phoenix-client/prompts` | 프롬프트 CRUD와 `toSDK` 변환 |
| `@arizeai/phoenix-client/models` | 내장 모델 제공자 목록 조회 |
| `@arizeai/phoenix-client/datasets` | 데이터셋 생성과 조회, 전역 데이터셋 레이블 CRUD와 페이지네이션 |
| `@arizeai/phoenix-client/experiments` | 실험 실행과 수명 주기 |
| `@arizeai/phoenix-client/evaluators` | 평가자 정의, 코드 버전, 데이터셋 및 프로젝트 바인딩 |
| `@arizeai/phoenix-client/spans` | 스팬 검색, 노트, 스팬/문서 주석 |
| `@arizeai/phoenix-client/sessions` | 세션 목록 조회, 개별 조회, 세션 주석 |
| `@arizeai/phoenix-client/traces` | 프로젝트 트레이스 조회, 이전, 트레이스 주석 |
| `@arizeai/phoenix-client/secrets` | 원자적인 비밀 생성, 교체, 삭제 |
| `@arizeai/phoenix-client/users` | 현재 인증된 사용자 조회 |
| `@arizeai/phoenix-client/vitest` | 데이터셋 기반 평가 테스트를 위한 Vitest 진입점 |
| `@arizeai/phoenix-client/vitest/reporter` | Phoenix 평가 요약을 위한 Vitest 리포터 |
| `@arizeai/phoenix-client/jest` | 데이터셋 기반 평가 테스트를 위한 Jest 진입점 |
| `@arizeai/phoenix-client/jest/reporter` | Phoenix 평가 요약을 위한 Jest 리포터 |

## 설정

`createClient()`는 Phoenix 클라이언트 옵션을 라이브러리 기본값, 환경 변수, 명시적 옵션 순서로 결정합니다. 대부분의 애플리케이션에서는 환경에 `PHOENIX_ENDPOINT`와 `PHOENIX_API_KEY`를 설정하고 재정의 없이 `createClient()`를 호출하는 것이 일반적인 설정입니다.

### 권장 설정

코드에서 클라이언트 옵션을 재정의해야 할 특별한 이유가 없다면 환경 변수를 사용하는 방식을 쓰세요.

```bash
export PHOENIX_ENDPOINT=http://localhost:6006
export PHOENIX_API_KEY=<your-api-key>
```

원격 배포의 경우 `PHOENIX_ENDPOINT`는 해당 인스턴스의 기본 URL입니다(예: `https://your-phoenix.example.com`).

```ts
import { createClient } from "@arizeai/phoenix-client";

const client = createClient();

const datasets = await client.GET("/v1/datasets");
```

`PHOENIX_API_KEY`는 자동으로 `Authorization: Bearer <key>`로 변환됩니다. `headers`를 명시적으로 재정의하는 경우가 아니라면 이 헤더를 직접 만들 필요가 없습니다.

### 명시적 재정의

```ts
import { createClient } from "@arizeai/phoenix-client";

const client = createClient({
  options: {
    baseUrl: "https://phoenix.example.com",
    headers: {
      Authorization: `Bearer ${process.env.PHOENIX_API_KEY}`,
    },
  },
});
```

설정을 코드에 두고 싶거나 특정 클라이언트 인스턴스에서 환경 설정을 재정의해야 할 때는 명시적 옵션을 사용하세요.

### createClient 매개변수

| 필드 | 타입 | 설명 |
|---|---|---|
| `options` | `Partial<ClientOptions>` | 내부의 `openapi-fetch` 클라이언트에 전달되는 명시적 옵션. |
| `getEnvironmentOptions` | `() => Partial<ClientOptions>` | 환경에서 가져오는 옵션을 위한 선택적 리졸버. 기본 구현은 `process.env`를 사용할 수 있으면 이를 읽습니다. |

### 결정되는 Phoenix 옵션

이 패키지가 내부 OpenAPI 클라이언트를 만들기 전에 결정하는 Phoenix 전용 옵션은 다음과 같습니다.

| 옵션 | 타입 | 설명 |
|---|---|---|
| `baseUrl` | `string` | Phoenix 기본 URL. 기본값은 `http://localhost:6006`이며, `PHOENIX_ENDPOINT` 환경 변수가 설정되어 있으면 그 값입니다. |
| `headers` | `ClientOptions["headers"]` | 모든 요청에 보내는 헤더. `PHOENIX_API_KEY`는 `Authorization`을 자동으로 채웁니다. 명시적 `headers`는 환경에서 가져온 헤더를 대체합니다. |

### 헤더 재정의 규칙

`options.headers`를 전달하면 환경에서 가져온 헤더 객체와 깊은 병합을 하지 않고 그 객체를 대체합니다. 따라서 `headers`를 재정의하면서도 API 키 인증을 유지하려면 `Authorization`을 직접 포함하세요.

```ts
const client = createClient({
  options: {
    headers: {
      Authorization: `Bearer ${process.env.PHOENIX_API_KEY}`,
    },
  },
});
```

### 환경 변수

| 변수 | 매핑 대상 | 설명 |
|---|---|---|
| `PHOENIX_ENDPOINT` | `options.baseUrl` | Phoenix 기본 URL. 예: `http://localhost:6006`. |
| `PHOENIX_API_KEY` | `options.headers.Authorization` | 인증을 사용하는 환경을 위한 Bearer 토큰. |
| `PHOENIX_CLIENT_HEADERS` | `options.headers` | 모든 요청에 보낼 추가 헤더를 담은 선택적 JSON 인코딩 객체. 대부분의 설정에서는 필요하지 않습니다. |

## API 클라이언트

`createClient()`는 Phoenix의 생성된 OpenAPI 스키마를 기준으로 타입이 지정된 `openapi-fetch` 클라이언트를 반환합니다. 아직 고수준 헬퍼가 없는 엔드포인트가 필요할 때 이 계층을 사용하세요.

```ts
import { createClient } from "@arizeai/phoenix-client";

const client = createClient();

const datasets = await client.GET("/v1/datasets");

const prompt = await client.GET("/v1/prompts/{prompt_identifier}/latest", {
  params: {
    path: {
      prompt_identifier: "support-response",
    },
  },
});
```

루트 익스포트는 생성된 API 타입인 `pathsV1`, `componentsV1`, `operationsV1`, `Types`, `PhoenixClient`를 제공합니다.

다음과 같은 경우에 이 계층을 사용하는 것이 좋습니다.

- 헬퍼가 나오기 전에 새로 추가된 엔드포인트가 필요한 경우
- 라우트, 본문, 쿼리 매개변수를 직접 제어하려는 경우
- 자체 코드베이스에서 Phoenix 라우트를 감싸는 얇은 래퍼를 만드는 경우

## 어디서 시작할까

- [프로젝트](projects.md), [프롬프트](prompts.md), [데이터셋](datasets.md), [실험](experiments.md): 고수준 워크플로
- [평가자](evaluators.md): 평가자 정의와, 데이터셋 및 프로젝트에서 평가자를 실행하는 바인딩
- [주석](annotations.md): 주석 개념. 자세한 사용법은 이어서 [스팬](span-annotations.md), [문서](document-annotations.md), [세션](session-annotations.md) 주석을 참고하세요
- [CI 평가 테스트](ci-evals.md): Phoenix 데이터셋과 실험을 기반으로 하는 Vitest/Jest 평가 스위트
- [스팬](spans.md), [세션](sessions.md), [트레이스](traces.md), [사용자](users.md): 조회와 유지 관리
- [비밀](secrets.md): 암호화된 제공자 자격 증명 관리
