<!-- 원문: https://docs.langchain.com/langsmith/compatible-decision-model-provider | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 호환되는 결정 모델 제공자에 연결하기

OpenRouter나 셀프 호스팅 모델처럼 OpenAI Decisions API 또는 TypeSafe System One API를 구현하는 모든 서버를 LangSmith 결정 모델 평가자가 가리키게 합니다.

호환 엔드포인트는 결정 모델 평가자의 요청을 선택한 서버로 보냅니다. 호환 엔드포인트를 사용하면 OpenRouter 같은 다른 제공자를 통해 결정 모델을 호출하거나 직접 호스팅하는 결정 모델을 호출할 수 있습니다. LangSmith는 두 종류를 지원합니다.

- **OpenAI-Decisions 호환 엔드포인트**: 서버가 제공하는 모든 모델 이름으로 [OpenAI Decisions API](https://developers.openai.com/api/docs/guides/decisions)를 구현하는 모든 서버를 호출합니다.
- **TypeSafe 호환 엔드포인트**: [TypeSafe System One API](https://docs.typesafe.ai)를 구현하는 모든 서버를 호출합니다.

호환 엔드포인트는 [결정 모델 평가자](decision-model-evaluator.md)에서 사용할 수 있습니다. LLM Gateway에서 [사용자 지정 모델 설정](https://docs.langchain.com/langsmith/llm-gateway-model-configurations)으로 TypeSafe 호환 엔드포인트를 호출할 수도 있습니다. OpenAI의 `gpt-6-luna`나 TypeSafe의 Jev를 직접 사용할 때는 호환 엔드포인트가 필요하지 않습니다. OpenAI API를 구현하는 채팅 모델은 [OpenAI 호환 모델 제공자/프록시에 연결하기](custom-openai-compliant-model.md)를 참고하세요.

## 설정

호환 엔드포인트에는 세 가지 설정이 있습니다.

- **Model**: 서버가 기대하는 모델 ID.
- **API Key Name**: 서버의 API 키를 저장하는 워크스페이스 비밀의 이름.
- **Base URL**: 서버 API의 루트. [Base URL 형식](#base-url-format)을 참고하세요.

기본값은 엔드포인트의 종류에 따라 다릅니다.

| 설정 | OpenAI-Decisions 호환 엔드포인트 | TypeSafe 호환 엔드포인트 |
|---------|--------------------------------------|------------------------------|
| Model | `gpt-6-luna` | `jev-latest` |
| API Key Name | `OPENAI_API_KEY` | `TYPESAFE_API_KEY` |

## 평가자에서 엔드포인트 사용하기

호환 엔드포인트는 평가자에 직접 설정합니다. TypeSafe 호환 엔드포인트는 [모델 설정](https://docs.langchain.com/langsmith/model-configurations)으로 저장해 다른 평가자에서 재사용할 수도 있습니다. OpenAI-Decisions 호환 엔드포인트는 모델 설정으로 저장할 수 없으므로 **Save as preset**이 표시되지 않습니다.

평가자에서 호환 엔드포인트를 사용하려면 다음을 수행합니다.

1. 서버의 API 키를 워크스페이스 비밀로 추가합니다. [워크스페이스 비밀 페이지를 열고](https://docs.langchain.com/langsmith/workspace-secrets#open-the-secrets-page) **+ Secret**을 클릭한 다음, **Custom**을 선택해 직접 비밀 이름을 입력합니다. 기본 이름을 사용하려면 대신 **OpenAI** 또는 **TypeSafe**를 선택합니다.
1. 평가자의 **Prompt & Model** 아래에서 **Model Configuration**을 엽니다.
1. **Provider**에서 **OpenAI Decisions Compatible Endpoint** 또는 **TypeSafe Compatible Endpoint**를 선택합니다. 둘 다 **Other** 아래에 있습니다.
1. **Model**, **API Key Name**, **Base URL**을 입력합니다.
1. 선택 사항이며 TypeSafe 호환 엔드포인트에만 해당합니다. 다른 평가자에서 엔드포인트를 재사용하려면 **Save as preset**을 클릭하고 설정의 이름을 지정합니다.
1. **Apply**를 클릭합니다.

평가자가 실행되면 **API Key Name**에 입력한 비밀에 저장된 API 키로 엔드포인트를 호출합니다. 다음으로 [결정 모델 평가자 정의하기](decision-model-evaluator.md)에서 설명하는 대로 질문을 추가하고 평가자를 저장합니다.

## Base URL 형식

**Base URL**은 서버 API의 루트를 가리켜야 합니다. LangSmith가 덧붙이는 경로는 엔드포인트의 종류에 따라 다릅니다.

### OpenAI-Decisions 호환 엔드포인트

LangSmith가 Base URL에 `/v1/decisions`를 덧붙이므로 포함하지 마세요.

| 제공자 | 모델 | Base URL 예 |
|----------|-------|------------------|
| [OpenAI](https://developers.openai.com/api/docs/guides/decisions) | `gpt-6-luna` | `https://api.openai.com` |
| 셀프 호스팅(원격) | 사용하는 모델 ID | `https://decisions.example.com` |

### TypeSafe 호환 엔드포인트

LangSmith가 Base URL에 `/v1/systemone`을 덧붙이므로 포함하지 마세요. 경로를 포함해 입력한 URL을 그대로 호출하려면 **Append /v1/systemone**의 선택을 해제하세요.

| 제공자 | 모델 | Base URL 예 |
|----------|-------|------------------|
| [TypeSafe](https://docs.typesafe.ai) | `jev-latest` | `https://api.typesafe.ai` |
| [OpenRouter](https://openrouter.ai) | `~typesafe/jev-latest` | `https://openrouter.ai/api` |
| 셀프 호스팅(원격) | 사용하는 모델 ID | `https://my-model-server.example.com` |

## 함께 보기

- [결정 모델 평가자 정의하기](decision-model-evaluator.md): 결정 모델을 사용하는 평가자를 설정합니다.
- [LLM Gateway의 결정 모델](https://docs.langchain.com/langsmith/llm-gateway-decision-models): 자체 애플리케이션에서 LLM Gateway를 통해 결정 모델을 호출합니다.
- [모델 설정](https://docs.langchain.com/langsmith/model-configurations): 워크스페이스에 저장된 모델 설정을 관리합니다.
