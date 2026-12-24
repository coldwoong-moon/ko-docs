<!-- 원문: https://arize.com/docs/phoenix/settings/custom-ai-providers | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 사용자 지정 AI 제공자

Phoenix 플랫폼 전반에서 공유할 수 있도록 서버가 관리하는 AI 제공자를 설정합니다.

사용자 지정 제공자를 사용하면 제공자 자격 증명과 라우팅 설정을 서버에 저장하고 플레이그라운드와 프롬프트 버전 전반에서 재사용할 수 있습니다. 브라우저별 API 키나 일시적인 라우팅 필드 대신 하나의 관리형 설정을 원하는 공유 환경에 이상적입니다.

![제공자 이름 llm-gateway, 설명, OpenAI SDK, Responses API 유형, 가려진 API 키, 기본 URL https://llm-gateway.example.com/v1 값이 있는 Create Custom Provider 대화 상자](../../../phoenix/img/assets_images_phoenix-docs-images_settings_settings-custom-provider-dialog-2026-12.webp)

*사용자 지정 제공자는 제공자의 SDK, 자격 증명, 기본 URL을 서버에 저장합니다*

## 사용자 지정 제공자 만들기

사용자 지정 제공자를 만드는 방법은 다음과 같습니다.

1. **Settings** → **AI Providers**로 이동합니다.
2. **Custom Providers**에서 **New Provider**를 선택합니다.
3. **Provider** 섹션에서 **Name**과 **Provider String**을 입력하고 **SDK**를 선택합니다.
4. **Connection** 섹션에서 SDK의 필수 필드를 채웁니다.
5. 선택 사항: **Chat models** 섹션에서 모델 이름을 입력합니다. [채팅 모델 이름](#chat-model-names)을 참고하세요.
6. 선택 사항: **Decision models** 섹션에서 결정 모델을 켭니다. [결정 모델](#decision-models)을 참고하세요.
7. **Connection** 섹션에서 **Test connection**을 클릭한 다음 **Create Provider**를 클릭합니다. 테스트는 제공자가 제공하는 각 모델 유형을 확인하고 유형별로 결과를 표시합니다. 모델은 실행되지 않습니다.

## 지원되는 SDK와 필드

**OpenAI**

* **필수**: API 키, API 유형(Chat Completions 또는 Responses)
* **선택**: 기본 URL, 조직, 프로젝트, 기본 헤더

**Azure OpenAI**

* **필수**: 엔드포인트, 인증 방법

    * API 키 인증: API 키
    * AD 토큰 제공자 인증: Tenant ID, Client ID, Client Secret(Scope는 선택)
    * 기본 자격 증명 인증: 엔드포인트만

* **선택**: 기본 헤더

**Anthropic**

* **필수**: API 키
* **선택**: 기본 URL, 기본 헤더

**AWS Bedrock**

* **필수**: 리전, 인증 방법

    * 액세스 키 인증: Access Key ID, Secret Access Key(Session Token은 선택)
    * 기본 자격 증명 인증: 리전만

* **선택**: 엔드포인트 URL

**Google GenAI**

* **필수**: API 키
* **선택**: 기본 URL, 헤더

**TypeSafe**

* **필수**: API 키
* **선택**: 기본 URL(기본값 `https://api.typesafe.ai`), 기본 헤더
* TypeSafe 제공자는 System One을 통해 결정 모델만 제공합니다. System One과 호환되는 모든 엔드포인트를 사용할 수 있습니다.

자주 바꾸지 않는 선택 필드(예: 조직, 프로젝트, 헤더)는 토글 아래에 접혀 있습니다. 이 필드 중 하나에 값이 있으면 토글이 열립니다.

## 헤더

Phoenix는 제공자로 보내는 각 요청에 제공자의 헤더를 함께 보냅니다.

* 헤더를 추가하려면 **Add header**를 클릭한 다음 이름과 값을 입력합니다. 헤더를 제거하려면 삭제 버튼을 클릭합니다.
* 헤더 이름은 고유해야 합니다. 이름은 대소문자를 구분하지 않으므로 `X-Key`와 `x-key`는 같은 이름입니다.
* Phoenix는 API 키와 마찬가지로 헤더 값을 비밀로 유지합니다. 제공자를 저장한 뒤 양식에는 가려진 값이 표시됩니다. 값이 32자 이상이면 마지막 4자도 표시됩니다.

저장된 API 키, 비밀, 헤더 값은 함께 저장된 연결 설정에서만 동작합니다. 제공자를 편집하면서 다음 중 하나를 변경하면 저장된 모든 비밀과 헤더 값을 다시 입력하세요.

* 기본 URL, 엔드포인트, 리전, 신원(예: Azure 테넌트 ID나 AWS 액세스 키 ID)을 변경하는 경우.
* 헤더를 추가하거나, 제거하거나, 이름을 바꾸거나, 헤더에 새 값을 입력하는 경우. 헤더 이름을 바꾸면 양식이 그 값을 지웁니다.

헤더는 요청이 가는 곳을 바꿀 수 있습니다. 예를 들어 게이트웨이는 라우팅 헤더에 있는 호스트로 요청을 보낼 수 있습니다. 따라서 저장된 값은 다시 입력할 때까지 변경된 헤더와 함께 전송되지 않습니다.

양식은 저장하기 전에 다시 입력해야 하는 필드를 표시합니다.

## 채팅 모델 이름

OpenAI, Azure OpenAI, Anthropic, AWS Bedrock, Google GenAI SDK의 사용자 지정 제공자에는 **Chat models** 섹션이 있습니다.

* **Model names**에 모델 이름을 쉼표로 구분해 입력합니다.
* 이름을 입력하면 모델 메뉴에 SDK의 내장 모델 목록 대신 그 제공자의 해당 이름만 표시됩니다.
* 필드를 비워 두면 모델 메뉴에 SDK의 내장 모델 목록이 표시됩니다.
* 목록에 없는 이름을 포함해 엔드포인트가 받는 모든 모델 이름을 사용할 수 있습니다.

## 결정 모델

OpenAI, Azure OpenAI, Google GenAI, TypeSafe SDK의 사용자 지정 제공자는 결정 모델을 제공할 수 있습니다. OpenAI, Google GenAI, TypeSafe에서 결정 모델은 제공자의 기본 URL, API 키, 헤더를 사용합니다. Azure OpenAI 제공자는 Azure 엔드포인트와 자격 증명을 사용합니다. Azure OpenAI에서 결정 모델 이름은 배포 이름입니다. 각 제공자는 SDK의 결정 API로 결정을 제공합니다.

| SDK | 결정 API | 요청 |
| :--- | :--- | :--- |
| OpenAI | OpenAI Decisions API | `POST {base URL}/decisions` |
| Azure OpenAI | OpenAI Decisions API | `POST {Azure endpoint}/openai/v1/decisions` |
| Google GenAI | Gemini Decisions API | `POST {base URL}/v1beta/decisions` |
| TypeSafe | System One | `POST {base URL}/v1/systemone` |

제공자의 SDK는 입력한 기본 URL 그대로에 경로를 추가하며, 비워 두면 SDK의 기본 URL을 사용합니다. Azure OpenAI 제공자에는 리소스 엔드포인트를 입력하세요. 엔드포인트가 `/openai/v1`로 끝나지 않으면 Phoenix가 `/openai/v1`을 추가합니다. TypeSafe 제공자에서는 System One이 `/v1`을 직접 추가하므로 기본 URL을 `/v1`로 끝내지 마세요. 예를 들어 셀프 호스팅 Ollama에는 `http://localhost:11434/v1`이 아니라 `http://localhost:11434`를 입력합니다. Google GenAI 제공자에서는 SDK가 추가하므로 기본 URL을 `/v1beta` 같은 API 버전으로 끝내지 마세요.

OpenAI, Azure OpenAI, Google GenAI 제공자에서 결정 모델을 켜는 방법은 다음과 같습니다.

1. **Decision models** 섹션에서 스위치를 켭니다.
2. 선택 사항: 결정 모델의 **Model names**를 쉼표로 구분해 입력합니다. Azure OpenAI에서는 배포 이름을 입력합니다. 필드를 비워 두면 모델 메뉴에 내장 결정 모델이 표시됩니다.
3. **Connection** 섹션에서 **Test connection**을 클릭합니다. 결정 모델의 경우 테스트는 실행이 사용하는 URL로 존재하지 않는 모델에 대한 요청을 보냅니다. 엔드포인트가 오류로 응답하면 오류에 그 URL이 표시됩니다. 엔드포인트가 그 모델을 이름으로 거부하면 URL과 API 키가 올바르다는 뜻이므로 테스트가 통과합니다. 모델은 실행되지 않습니다. 모델 하나만 실행하는 서버처럼 일부 서버는 모델 이름을 무시하고 답변을 보냅니다. 그 답변이 유효한 결정 응답이면 테스트도 통과합니다. Google GenAI 제공자의 경우 Gemini가 요청한 모델을 찾을 수 없다고 응답하면 테스트가 통과합니다. Azure OpenAI 제공자의 경우 Azure가 배포가 존재하지 않는다고 응답하면 테스트가 통과합니다.

!!! note

    엔드포인트가 채팅과 다른 기본 URL에서 결정을 제공한다면 그 기본 URL로 두 번째 제공자를 추가하고 결정 모델을 켜세요.

* TypeSafe 제공자는 항상 자체 기본 URL에서 System One을 통해 결정 모델을 제공합니다. **Decision models** 섹션에 모델 이름을 입력할 수 있습니다. **Test connection**은 결정 엔드포인트를 확인합니다.
* 셀프 호스팅 Ollama나 Fireworks 앞의 프록시처럼 호스트가 OpenAI 호환 채팅과 System One 결정을 모두 제공한다면 제공자 두 개를 추가하세요. 채팅용 OpenAI 제공자와 결정용 TypeSafe 제공자입니다.
* Google GenAI 제공자는 각 질문 이름을 Gemini 질문 키로 보냅니다. 이름은 문자, 숫자, 밑줄, 하이픈으로 된 1~64자여야 합니다.
* Gemini 안전 필터가 입력을 차단하면 모든 질문이 거부 답변을 받습니다.
* Anthropic과 AWS Bedrock 제공자는 결정 모델을 제공하지 않습니다.
* 저장된 결정은 저장된 프롬프트와 마찬가지로 제공자의 SDK를 기록합니다. 저장된 결정이 제공자를 사용하는 동안에는 결정 모델을 끌 수 없습니다.
* 결정 모델이 추가되기 전에 있던 제공자는 직접 켤 때까지 결정 모델을 제공하지 않습니다.

## 예제: Azure OpenAI 설정

Azure OpenAI는 Phoenix에서 세 가지 인증 방법을 지원합니다. 각 방법의 설정은 다음과 같습니다.

### API 키 인증

간단한 배포나 빠른 프로토타이핑에 가장 적합합니다.

1. **Endpoint**: Azure OpenAI 엔드포인트(예: `https://my-resource.openai.azure.com/`).
2. **Auth Method**: **API Key**를 선택합니다.
3. **API Key**: Azure Portal의 "Keys and Endpoint" 블레이드에 있는 키 중 하나를 입력합니다.

### Azure Active Directory(서비스 주체)

전용 서비스 주체(Service Principal)가 있는 프로덕션 환경에 가장 적합합니다.

1. **Endpoint**: Azure OpenAI 엔드포인트.
2. **Auth Method**: **Azure AD Token Provider**를 선택합니다.
3. **Tenant ID**: 앱 등록의 디렉터리(테넌트) ID.
4. **Client ID**: 앱 등록의 애플리케이션(클라이언트) ID.
5. **Client Secret**: 앱 등록의 유효한 클라이언트 비밀.

!!! note

    Azure OpenAI 리소스에서 서비스 주체에 **Cognitive Services OpenAI User** 역할이 할당되어 있는지 확인하세요.

### 기본 자격 증명(관리 ID)

Azure 인프라(VM, App Service, AKS)에서 실행되는 애플리케이션이나 Azure CLI를 사용하는 로컬 개발에 가장 적합합니다.

1. **Endpoint**: Azure OpenAI 엔드포인트.
2. **Auth Method**: **Default Credentials**를 선택합니다.

이 방법은 다음 순서로 환경에서 자격 증명을 가져오려고 시도합니다.

1. 환경 변수(`AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `AZURE_TENANT_ID`).
2. 워크로드 ID(AKS).
3. 관리 ID(Azure 서비스에서 실행할 때).
4. Azure CLI(로컬 개발).

## 예제: AWS Bedrock 설정

AWS Bedrock은 Phoenix에서 두 가지 인증 방법을 지원합니다.

### 액세스 키 인증

계정 간 접근이나 명시적인 IAM 사용자 자격 증명이 필요한 시나리오에 가장 적합합니다.

1. **Region**: Bedrock 모델이 활성화된 AWS 리전(예: `us-east-1`).
2. **Auth Method**: **Access Keys**를 선택합니다.
3. **Access Key ID**: IAM 사용자의 액세스 키 ID.
4. **Secret Access Key**: IAM 사용자의 비밀 액세스 키.
5. **Session Token**: (선택) 임시 자격 증명을 사용하는 경우의 임시 세션 토큰.

### 기본 자격 증명(IAM 역할)

AWS 인프라(EC2, ECS, EKS, Lambda)에서 실행되는 애플리케이션이나 AWS CLI를 사용하는 로컬 개발에 가장 적합합니다.

1. **Region**: Bedrock 모델이 활성화된 AWS 리전.
2. **Auth Method**: **Default Credentials**를 선택합니다.

이 방법은 다음 순서로 환경에서 자격 증명을 자동으로 찾습니다.

1. 환경 변수(`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`).
2. 공유 자격 증명 파일(`~/.aws/credentials`).
3. ECS/EKS 태스크 역할.
4. EC2 인스턴스 메타데이터(인스턴스에 연결된 IAM 역할).

## 설정 팁

* **Azure OpenAI 엔드포인트**: 기본 리소스 URL(예: `https://my-resource.openai.azure.com/`)만 제공하면 됩니다. Phoenix가 필요한 `/openai/v1` 경로를 자동으로 덧붙입니다.
* **Azure AD Scope**: Azure AD Token Provider의 기본 스코프는 `https://cognitiveservices.azure.com/.default`입니다. 대부분의 Azure OpenAI 리소스에서 동작합니다.
* **환경 격리**: 사용자 지정 제공자("Default Credentials" 제외)는 서버의 로컬 환경 변수와 격리됩니다. 저장한 자격 증명이 그대로 사용되도록 보장하고 서버 측 환경 설정에서 의도치 않게 유출되는 것을 막습니다.
* **암호화**: 사용자 지정 제공자 설정에 저장된 API 키와 비밀은 데이터베이스에 저장될 때 암호화됩니다. 서버의 `PHOENIX_SECRET` 환경 변수가 바뀌면 이전에 저장한 항목을 읽을 수 없게 되어 업데이트해야 합니다. 제공자가 제공하는 모델 유형과 모델 이름은 비밀이 아니므로 암호화되지 않습니다.

## 사용법

설정을 마치면 사용자 지정 제공자가 플레이그라운드의 모델 선택 메뉴에 자체 제공자 그룹으로 나타납니다.

* 모델 목록에는 제공자의 채팅 모델 이름이 표시됩니다. 이름이 없으면 그 SDK의 내장 모델 목록이 표시됩니다.
* 결정 모델을 켠 제공자는 모델 메뉴의 **Decision** 탭에도 나타납니다.
* 라우팅 필드(기본 URL, Azure 엔드포인트, AWS 리전)는 사용자 지정 제공자 설정에서 가져옵니다.
* 사용자 지정 제공자로 저장한 프롬프트 버전은 그 제공자의 설정을 사용합니다.

플레이그라운드에서 제공자를 사용하는 자세한 방법은 [AI 제공자 설정하기](../prompt-engineering/how-to-prompts/configure-ai-providers.md)를 참고하세요.

## 다음 단계

- [플레이그라운드 사용하기](../prompt-engineering/how-to-prompts/using-the-playground.md): 모델 메뉴에서 제공자를 선택하고 프롬프트를 실행합니다.
- [LLM 평가자](../evaluation/server-evals/llm-evaluators.md): 평가자의 심사 모델에 제공자를 사용합니다.
