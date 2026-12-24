<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/how-to-prompts/configure-ai-providers | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# AI 제공자 설정하기

플레이그라운드에서 프롬프트를 실행할 수 있도록 OpenAI, Azure OpenAI, Anthropic, Google AI Studio(Gemini), AWS Bedrock과 DeepSeek, Ollama 같은 모든 OpenAI 호환 LLM 제공자를 포함한 기타 제공자의 자격 증명을 Phoenix에 제공합니다.

Phoenix가 프롬프트 플레이그라운드와 프롬프트에서 AI 제공자를 호출하는 데 사용하는 자격 증명과 엔드포인트를 설정합니다.

Phoenix는 OpenAI, Azure OpenAI, Anthropic, Google AI Studio(Gemini)에 대한 네이티브 통합을 제공합니다. DeepSeek, Ollama 같은 다른 많은 제공자는 OpenAI 클라이언트로 동작합니다. 따라서 모든 OpenAI 호환 LLM 제공자도 사용할 수 있습니다.

## 자격 증명

네 가지 옵션 중 하나를 선택해 API 키를 제공합니다.

1. **브라우저**: 키를 브라우저의 로컬 스토리지에 저장합니다.
2. **데이터베이스(비밀)**: 키를 암호화해 Phoenix 데이터베이스에 저장합니다.
3. **데이터베이스(사용자 지정 제공자)**: 특정 자격 증명으로 이름이 있는 제공자를 설정합니다.
4. **환경 변수**: 서버에서 키를 환경 변수로 설정합니다.

내장 제공자의 경우(예: "OpenAI"를 직접 선택할 때) Phoenix는 **브라우저 > 데이터베이스(비밀) > 환경 변수** 순서로 가장 먼저 찾은 자격 증명을 사용합니다.
사용자 지정 Base URL이나 Azure 엔드포인트를 설정하면 Phoenix는 브라우저의 키만 사용합니다. [OpenAI 호환 LLM 사용하기](#using-openai-compatible-llms)를 참고하세요.
사용자 지정 제공자(옵션 3)는 명시적으로 선택합니다. 자체적으로 설정된 자격 증명을 사용합니다.

### 옵션 1: 브라우저에 API 키 저장하기

1. 플레이그라운드에서 **API Keys** 메뉴를 엽니다.
2. API 키를 입력합니다.

Phoenix는 이 키를 브라우저의 로컬 스토리지에 저장합니다.

![API Keys 메뉴가 Local 보기로 열린 플레이그라운드. 비어 있는 OPENAI_API_KEY 필드, 로컬 키가 브라우저에 저장된다는 안내, 모든 AI 제공자 설정으로 가는 링크가 있습니다](../../../../phoenix/img/enix-docs-images_prompt-engineering_how-to-prompts_playground-api-keys-dialog-2026-12.webp)

*API Keys 메뉴에 입력한 키는 브라우저에 남습니다*

### 옵션 2: 데이터베이스에 비밀 저장하기(암호화)

!!! warning

    서버에서 `PHOENIX_SECRET` 환경 변수를 변경하면 Phoenix가 저장된 키를 읽을 수 없습니다. 이 경우 키를 다시 입력해야 합니다.

1. **Settings** 페이지로 이동합니다.
2. **AI Providers** 탭을 선택합니다.
3. 제공자의 편집 아이콘을 클릭합니다.
4. 대화 상자에서 보기를 **Secrets**로 설정합니다.
5. 키를 입력합니다.

Phoenix는 키를 `secrets` 테이블에 저장 시 암호화된 상태로 저장합니다.

### 옵션 3: 사용자 지정 제공자

사용자 지정 제공자는 제공자 자격 증명과 라우팅 설정을 서버에 저장합니다. 플레이그라운드와 프롬프트 버전에서 다시 사용할 수 있습니다.

사용자 지정 제공자를 설정하려면 [사용자 지정 AI 제공자](../../settings/custom-ai-providers.md)를 참고하세요.

**플레이그라운드와 프롬프트에서 사용자 지정 제공자 사용하기**

사용자 지정 제공자는 모델 선택 메뉴에 자체 제공자 그룹으로 표시됩니다. 하나를 선택하면 다음과 같이 동작합니다.

1. 모델 목록은 해당 SDK의 내장 모델 목록과 같습니다.
2. Phoenix는 사용자 지정 제공자 설정에서 라우팅 필드(Base URL, Azure 엔드포인트, AWS 리전)를 가져옵니다.
3. 모델 설정 패널에서 요청 수준의 사용자 지정 헤더를 추가할 수 있습니다.

사용자 지정 제공자를 선택한 상태로 프롬프트 버전을 저장하면 프롬프트 버전과 평가자가 그 사용자 지정 제공자를 사용합니다. 프롬프트에 사용자 지정 제공자를 선택하지 않으면 Phoenix는 내장 제공자의 환경 변수나 저장된 비밀을 사용합니다.

### 옵션 4: 서버 측에서 환경 변수 설정하기

서버 환경에서 다음 변수를 설정합니다. Phoenix는 API를 호출할 때 이를 사용합니다.

| 제공자     | 환경 변수                                                         | 플랫폼 링크                                                                                                                                    |
| :----------- | :--------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------- |
| OpenAI       | - OPENAI\_API\_KEY                                                           | [https://platform.openai.com/](https://platform.openai.com/)                                                                                     |
| Azure OpenAI | - AZURE\_OPENAI\_API\_KEY <br/> <br/> - AZURE\_OPENAI\_ENDPOINT <br/>  <br/> - OPENAI\_API\_VERSION   | [https://azure.microsoft.com/en-us/products/ai-services/openai-service/](https://azure.microsoft.com/en-us/products/ai-services/openai-service/) |
| Anthropic    | - ANTHROPIC\_API\_KEY                                                        | [https://console.anthropic.com/](https://console.anthropic.com/)                                                                                 |
| Gemini       | - GEMINI\_API\_KEY 또는 GOOGLE\_API\_KEY                                       | [https://aistudio.google.com/](https://aistudio.google.com/)                                                                                     |
| AWS Bedrock  | - AWS\_ACCESS\_KEY\_ID <br/>  <br/> - AWS\_SECRET\_ACCESS\_KEY <br/> <br/> - AWS\_SESSION\_TOKEN <br/>  <br/> - AWS\_BEARER\_TOKEN\_BEDROCK | [https://aws.amazon.com/bedrock/](https://aws.amazon.com/bedrock/)                                                                              |
| Cerebras     | - CEREBRAS\_API\_KEY                                                         | [https://cloud.cerebras.ai/](https://cloud.cerebras.ai/)                                                                                         |
| Fireworks    | - FIREWORKS\_API\_KEY                                                        | [https://fireworks.ai/](https://fireworks.ai/)                                                                                                    |
| Groq         | - GROQ\_API\_KEY                                                             | [https://console.groq.com/](https://console.groq.com/)                                                                                           |
| Moonshot     | - MOONSHOT\_API\_KEY                                                         | [https://platform.moonshot.ai/](https://platform.moonshot.ai/)                                                                                   |
| MiniMax      | - MINIMAX\_API\_KEY                                                          | [https://platform.minimax.io/docs](https://platform.minimax.io/docs)                                                                              |
| DeepSeek     | - DEEPSEEK\_API\_KEY                                                         | [https://platform.deepseek.com/](https://platform.deepseek.com/)                                                                                 |
| xAI          | - XAI\_API\_KEY                                                              | [https://console.x.ai/](https://console.x.ai/)                                                                                                   |
| Perplexity   | - PERPLEXITY\_API\_KEY                                                       | [https://www.perplexity.ai/settings/api](https://www.perplexity.ai/settings/api)                                                                 |
| Together     | - TOGETHER\_API\_KEY                                                         | [https://api.together.xyz/](https://api.together.xyz/)                                                                                           |
| Z.ai         | - ZAI\_API\_KEY                                                              | [https://docs.z.ai/](https://docs.z.ai/)                                                                                                         |
| Meta         | - META\_API\_KEY                                                             | [https://dev.meta.ai/docs/](https://dev.meta.ai/docs/)                                                                                           |
| Ollama       | - OLLAMA\_BASE\_URL (no API key)                                             | [https://ollama.com/](https://ollama.com/)                                                                                                       |

OpenAI 호환 내장 제공자(OpenAI, DeepSeek, xAI, Ollama, Cerebras, Fireworks, Groq, Moonshot, MiniMax, Perplexity, Together, Z.ai, Meta)는 `DEEPSEEK_BASE_URL`, `META_BASE_URL` 같은 `<PROVIDER>_BASE_URL` 변수도 읽습니다. 프록시나 리전별 API 같은 다른 엔드포인트로 요청을 보내는 데 사용하세요. Ollama에는 기본 엔드포인트가 없으므로 Ollama에서는 이 변수가 필수입니다.

Azure OpenAI 결정 모델은 같은 `AZURE_OPENAI_ENDPOINT`와 `AZURE_OPENAI_API_KEY`를 사용합니다. API 키를 설정하지 않으면 Phoenix는 기본 Azure 자격 증명을 사용합니다. 배포 이름을 모델 이름으로 입력하세요. 모델 메뉴는 OpenAI와 같은 이름을 제안합니다. 엔드포인트가 받는 모든 배포 이름이 동작합니다.

!!! info

    Azure의 경우 [WorkloadIdentityCredential](https://learn.microsoft.com/en-us/python/api/azure-identity/azure.identity.workloadidentitycredential?view=azure-python)을 사용하기 위해 다음 서버 측 환경 변수를 설정할 수도 있습니다: `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_FEDERATED_TOKEN_FILE`.

!!! info

    **AWS Bedrock 인증**

    AWS Bedrock의 경우 Phoenix는 표준 [boto3 자격 증명 체인](https://boto3.amazonaws.com/v1/documentation/api/latest/guide/credentials.html)이나 `AWS_BEARER_TOKEN_BEDROCK` 환경 변수를 사용합니다. 따라서 다음 조건에서는 자격 증명을 명시적으로 제공할 필요가 없습니다.

    - Phoenix가 IAM 역할이 지정된 EC2 인스턴스에서 실행됩니다.
    - `~/.aws/credentials`를 설정했습니다.
    - `AWS_BEARER_TOKEN_BEDROCK`을 내보냈습니다.

    이 폴백을 사용하려면 **플레이그라운드 설정에 AWS 자격 증명을 입력하지 마세요**. 그러면 클라이언트가 환경에서 자격 증명을 찾아 사용합니다.

## OpenAI 호환 LLM 사용하기

### 옵션 1: 프롬프트 플레이그라운드에서 Base URL 설정하기

OpenAI 클라이언트의 Base URL을 설정할 수 있습니다. 따라서 **Ollama**, **DeepSeek** 같은 OpenAI 클라이언트 호환 LLM과 함께 프롬프트 플레이그라운드를 사용할 수 있습니다.

!!! info

    플레이그라운드의 **API Keys** 메뉴에 해당 제공자의 API 키를 입력하세요. Phoenix는 저장된 비밀이나 서버 환경 변수를 사용자 지정 Base URL로 보내지 않습니다. 서버의 `OPENAI_BASE_URL`과 스킴, 호스트, 포트가 같은 Base URL은 사용자 지정이 아닙니다. 서버가 `OPENAI_BASE_URL`을 설정하지 않으면 Phoenix는 Base URL을 제공자의 자체 URL과 비교합니다.

프롬프트 플레이그라운드에서 OpenAI 클라이언트 호환 LLM 제공자의 Base URL을 입력합니다.

![gpt-5-mini의 플레이그라운드 모델 설정 패널. Base URL 필드의 값이 https://llm-gateway.example.com/v1 이고 그 아래에 temperature, top P 등의 호출 매개변수가 있습니다](../../../../phoenix/img/oenix-docs-images_prompt-engineering_how-to-prompts_playground-model-base-url-2026-12.webp)

*모델 설정 패널에 제공자의 Base URL을 입력합니다*

OpenAI 클라이언트 호환 제공자:

| 제공자 | Base URL                                                 | 문서                                                                                                                   |
| :------- | :------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| DeepSeek | [https://api.deepseek.com](https://api.deepseek.com)    | [https://api-docs.deepseek.com/](https://api-docs.deepseek.com/)                                                       |
| Ollama   | [http://localhost:11434/v1/](http://localhost:11434/v1/) | [https://github.com/ollama/ollama/blob/main/docs/openai.md](https://github.com/ollama/ollama/blob/main/docs/openai.md) |
| Cerebras | [https://api.cerebras.ai/v1](https://api.cerebras.ai/v1) | [https://inference-docs.cerebras.ai/](https://inference-docs.cerebras.ai/) |
| Fireworks | [https://api.fireworks.ai/inference/v1](https://api.fireworks.ai/inference/v1) | [https://docs.fireworks.ai/](https://docs.fireworks.ai/) |
| Groq     | [https://api.groq.com/openai/v1](https://api.groq.com/openai/v1) | [https://console.groq.com/docs/](https://console.groq.com/docs/) |
| Moonshot | [https://api.moonshot.ai/v1](https://api.moonshot.ai/v1) | [https://platform.moonshot.ai/docs/](https://platform.moonshot.ai/docs/) |
| MiniMax (Global) | [https://api.minimax.io/v1](https://api.minimax.io/v1) | [https://platform.minimax.io/docs/api-reference/text-openai-api](https://platform.minimax.io/docs/api-reference/text-openai-api) |
| MiniMax (China) | [https://api.minimaxi.com/v1](https://api.minimaxi.com/v1) | [https://platform.minimaxi.com/docs/api-reference/text-openai-api](https://platform.minimaxi.com/docs/api-reference/text-openai-api) |
| Z.ai     | [https://api.z.ai/api/paas/v4](https://api.z.ai/api/paas/v4) | [https://docs.z.ai/](https://docs.z.ai/) |
| Meta     | [https://api.meta.ai/v1](https://api.meta.ai/v1) | [https://dev.meta.ai/docs/](https://dev.meta.ai/docs/) |

내장 MiniMax 제공자는 기본적으로 글로벌 엔드포인트를 사용합니다. 중국 엔드포인트를 사용하려면 `MINIMAX_BASE_URL=https://api.minimaxi.com/v1`로 설정하세요.

### MiniMax의 Anthropic 호환 API 사용하기

1. **Settings**를 열고 **AI Providers**를 선택합니다.
2. Anthropic SDK와 MiniMax API 키로 사용자 지정 제공자를 만듭니다.
3. 필요한 리전의 Base URL을 설정합니다. 아래 표를 참고하세요.
4. 모델 메뉴에 `MiniMax-M3` 또는 `MiniMax-M2.7`을 입력합니다.

| 리전 | Base URL | 문서 |
| :----- | :------- | :--- |
| 글로벌 | [https://api.minimax.io/anthropic](https://api.minimax.io/anthropic) | [https://platform.minimax.io/docs/api-reference/text-anthropic-api](https://platform.minimax.io/docs/api-reference/text-anthropic-api) |
| 중국 | [https://api.minimaxi.com/anthropic](https://api.minimaxi.com/anthropic) | [https://platform.minimaxi.com/docs/api-reference/text-anthropic-api](https://platform.minimaxi.com/docs/api-reference/text-anthropic-api) |

Base URL을 표시된 그대로 사용하세요. Phoenix가 요청을 보낼 때 Anthropic SDK가 `/v1/messages`를 추가합니다.

### 옵션 2: 서버 측에서 OpenAI Base URL 설정하기

!!! warning

    Phoenix 인스턴스가 HTTPS를 사용하면 혼합 콘텐츠 제한 때문에 이 옵션이 실패할 수 있습니다. 이 경우 Connection Error가 표시됩니다.

    특정 LLM 엔드포인트를 사용하려면 [mailto://phoenix-support@arize.com](mailto://phoenix-support@arize.com)으로 문의하세요

모든 OpenAI 호환 REST API로 요청을 보내려면 서버에서 `OPENAI_BASE_URL` 환경 변수를 설정하세요.

!!! info

    OpenAI와 Azure OpenAI는 **Chat Completions**(`chat.completions.create`)와 **Responses**(`responses.create`)라는 두 가지 API 유형을 지원합니다. 내장 제공자와 사용자 지정 제공자는 기본적으로 **Responses** API를 사용합니다. 내장 제공자의 경우 플레이그라운드의 모델 설정 패널에서 모델마다 API 유형을 변경합니다. 사용자 지정 제공자의 경우 제공자 설정에서 API 유형을 설정합니다.

## 사용자 지정 헤더

Phoenix가 AI 제공자에 보내는 요청에 사용자 지정 HTTP 헤더를 추가합니다. 사용자 지정 LLM 프록시에서 라우팅이나 비용 추적에 사용하세요.

### 사용자 지정 헤더 설정하기

1. 플레이그라운드에서 모델 설정 버튼을 클릭합니다.
2. "Custom Headers" 섹션까지 아래로 스크롤합니다.
3. JSON 형식으로 헤더를 추가합니다.

```json
{
  "application-name": "phoenix"
}
```

## 기본 제공자와 모델 설정하기

프롬프트 플레이그라운드가 기본으로 선택하는 제공자와 모델을 설정합니다.

1. **Settings → AI Providers**로 이동합니다.
2. **AI Provider Settings** 카드에서 기본 제공자와 모델을 선택합니다.

Phoenix는 이 기본 설정을 브라우저에 저장합니다. 세션에서 플레이그라운드가 처음 열릴 때 적용합니다.

이 설정은 플레이그라운드의 모델 설정 패널에 있는 **"save as default"** 컨트롤과 다릅니다.

| 컨트롤 | 위치 | 효과 |
| :------ | :------- | :----- |
| 기본 제공자와 모델 | **Settings → AI Providers** | 초기 제공자와 모델을 설정합니다. |
| **"save as default"** | 모델 설정 패널 | 호출 매개변수를 포함한 전체 모델 설정을 세션 간에 유지합니다. |

## 다음 단계

- [플레이그라운드 사용하기](using-the-playground.md): 제공자와 모델을 선택하고 프롬프트를 실행합니다.
- [사용자 지정 AI 제공자](../../settings/custom-ai-providers.md): 관리자가 모든 사용자를 위해 설정하는 제공자입니다.
