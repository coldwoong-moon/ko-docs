<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/setup-tracing | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 에이전트 계측하기

내보내기를 등록하고, 계측기나 추적 도우미로 스팬을 만들고, 트레이스를 프로젝트와 세션으로 묶어 에이전트의 트레이스를 Phoenix로 보냅니다.

계측된 에이전트는 실행마다 트레이스 하나를 Phoenix로 보냅니다. 트레이스는 스팬의 트리이며, 각 스팬은 모델 호출, 도구 호출, 문서 검색 같은 작업 하나를 기록합니다. 스팬의 [스팬 종류](../concepts-tracing/otel-openinference/span-kinds.md)는 그것이 어떤 작업인지 나타내므로, Phoenix는 LLM 스팬에는 메시지와 토큰 수를, 검색기 스팬에는 문서를 표시하는 식으로 알맞은 세부 정보를 보여 줍니다.

에이전트를 계측하려면 두 가지를 하세요.

1. 스팬을 Phoenix로 보내는 내보내기를 등록합니다.
2. 프레임워크용 계측기를 사용하거나 자체 코드에서 추적 도우미를 사용해 스팬을 만듭니다.

## 내보내기 등록하기

`phoenix-otel`은 Phoenix 기본값으로 OpenTelemetry 추적기 제공자를 등록합니다. 환경 변수에서 엔드포인트, API 키, 프로젝트 이름을 읽고 OTLP로 스팬을 Phoenix에 보냅니다. 직접 설정하거나 코딩 에이전트에 맡기세요.

- **[phoenix-otel 설정하기](setup-tracing/setup-using-phoenix-otel.md)**

    Python에서는 `arize-phoenix-otel`을, TypeScript에서는 `@arizeai/phoenix-otel`을 설치하고 등록합니다

- **[코딩 에이전트로 설정하기](../../integrations/developer-tools/cli.md#connect-a-project-with-px-setup)**

    `px setup`을 실행해 계측을 코딩 에이전트에 넘기고 첫 트레이스를 기다립니다

## 스팬 만들기

계측기는 프레임워크나 모델 제공자가 수행하는 호출마다 스팬 종류와 어트리뷰트가 이미 설정된 스팬을 만듭니다. 도구나 에이전트 루프 같은 자체 함수에는 추적 도우미를 사용하고 스팬 종류를 직접 설정하세요. 대부분의 에이전트는 둘 다 사용합니다. Claude Code와 Codex 같은 코딩 에이전트에는 코드가 필요하지 않습니다. 추적 훅이 각 턴을 트레이스로 보냅니다.

- **[계측기](../../integrations.md)**

    코드를 변경하지 않고 OpenInference 계측기로 프레임워크나 모델 제공자를 추적합니다

- **[추적 도우미](setup-tracing/instrument.md)**

    Python과 TypeScript에서 데코레이터와 컨텍스트 관리자로 자체 함수와 코드 블록을 추적합니다

- **[코딩 에이전트](../../integrations.md#coding-agents)**

    Claude Code, Codex, Cursor 및 다른 코딩 에이전트의 각 턴, 도구 호출, 토큰 비용을 추적합니다

스팬을 직접 만들 때는 작업에 맞는 종류를 고르세요. 에이전트 루프의 실행에는 `AGENT`, 모델 호출에는 `LLM`, 도구 호출에는 `TOOL`, 문서 검색에는 `RETRIEVER`, 다른 단계를 하나로 묶는 단계에는 `CHAIN`을 사용합니다. [스팬 종류](../concepts-tracing/otel-openinference/span-kinds.md)에서 모든 종류와 각 종류가 기록하는 작업, 어트리뷰트, 예제 스팬을 확인할 수 있습니다.

## 트레이스 정리하기

프로젝트는 각 에이전트나 환경의 트레이스를 따로 보관합니다. 세션은 한 대화의 트레이스를 묶으므로 턴별로 따라갈 수 있습니다.

- **[프로젝트](setup-tracing/setup-using-phoenix-otel.md#send-traces-to-a-project)**

    각 에이전트나 환경의 트레이스를 자체 프로젝트로 보냅니다

- **[세션](setup-tracing/setup-sessions.md)**

    멀티턴 대화의 트레이스를 세션으로 묶습니다

## 다음 단계

- [스팬 종류](../concepts-tracing/otel-openinference/span-kinds.md): 스팬이 기록할 수 있는 작업과 각각의 예제입니다.
- [추적의 동작 방식](../concepts-tracing/how-tracing-works.md): 계측, 내보내기, 수집기, OTLP를 다룹니다.
- [통합](../../integrations.md): Phoenix가 추적하는 모든 프레임워크, 모델 제공자, 코딩 에이전트입니다.
