<!-- 원문: https://arize.com/docs/phoenix/settings/sandboxes | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 샌드박스

코드 평가자와 기타 서버 측 코드 워크로드를 실행하는 샌드박스 백엔드를 설정합니다.

![샌드박스](../../../phoenix/img/assets_images_docs-cards_banners_settings-sandboxes.webp)

**샌드박스**는 코드 조각을 필요할 때 실행하는 격리된 런타임입니다. 평가마다 실행할 만큼 빠르면서도, 코드가 호스트 파일 시스템을 읽거나 비밀을 유출하거나 임의의 네트워크 호출을 할 수 없도록 제한되어 있습니다. Phoenix는 샌드박스를 사용해 [코드 평가자](../evaluation/server-evals/code-evaluators.md)를 실행합니다. 코드 평가자는 배포의 나머지 부분을 노출하지 않고 서버 측에서 LLM 출력에 점수를 매기거나 심사하기 위해 작성하는 짧은 Python 또는 TypeScript 함수입니다.

**Settings → Sandboxes** 페이지는 관리자가 사용할 수 있는 샌드박스 제공자를 고르고, 코드 평가자를 작성하는 누구나 선택할 수 있는 이름 있는 재사용 가능한 설정으로 묶는 곳입니다. 페이지에는 카드가 두 개 있습니다.

- **Sandbox Providers**: 제공자마다 행이 하나씩 있습니다. 각 행에서 제공자의 자격 증명을 설정하고, 배포에서 활성화하거나 비활성화하고, 현재 코드를 실행할 준비가 되었는지 확인할 수 있습니다.
- **Sandbox Configurations**: 한 번 만들어 재사용하는 이름 있는 런타임 프로필입니다. 각 프로필은 제공자와 타임아웃을 묶고, 호스팅 제공자의 경우 환경 변수, 선택적 인터넷 접근, 미리 설치해야 하는 의존성도 함께 묶습니다.

![Sandboxes 설정 페이지. Monty와 WebAssembly는 활성화되어 있고, Deno는 사용할 수 없으며, 호스팅 제공자 Daytona, Docker Sandboxes, E2B, Modal, Vercel에는 자격 증명이 필요합니다. 아래에는 default-deno-typescript와 default-monty-python 설정이 있습니다](../../../phoenix/img/assets_images_phoenix-docs-images_settings_settings-sandboxes-2026-12.webp)

*Sandbox Providers 카드는 각 제공자의 상태를 표시합니다. Sandbox Configurations 카드는 저장된 설정을 나열합니다*

!!! note

    인증이 활성화되어 있으면 **Member** 역할의 사용자는 이 페이지를 볼 수 있지만 **Admin**만 제공자, 자격 증명, 설정을 관리할 수 있습니다. **Viewer** 역할의 사용자는 이 페이지에 접근할 수 없습니다.

    인증이 비활성화되어 있으면 사용자가 샌드박스 설정을 보고 관리할 수 있습니다.

## 로컬 샌드박스와 호스팅 샌드박스

Phoenix는 두 종류의 샌드박스를 지원하며, 코드가 실제로 실행되는 위치로 구분합니다. **Sandbox Providers**의 각 행에 있는 배지(**Local** 또는 **Hosted**)가 어떤 종류인지 알려 줍니다.

!!! warning

    **환경 변수, 네트워크 접근, 서드파티 의존성은 호스팅 샌드박스에서만 지원됩니다.** 로컬 샌드박스(Deno와 WebAssembly)는 정규식 일치, JSON 구문 분석, 점수 함수 같은 순수 로직 확인을 하는 **간단하고 독립적인 코드 평가**를 위한 것입니다. 평가자가 비밀을 읽거나, API를 호출하거나, 패키지를 임포트해야 한다면 호스팅 샌드박스를 사용해야 합니다.

```mermaid
%%{init: {'theme': 'base'}}%%
flowchart TB
    subgraph phoenixHost ["Phoenix Machine"]
        direction TB
        Server("Phoenix Server")
        subgraph localBox ["Local Sandbox"]
            direction LR
            WASM("WebAssembly")
            Deno("Deno")
        end
        Server --> localBox
    end

    subgraph provider ["Hosted Sandbox — E2B / Daytona / Vercel / Modal"]
        direction LR
        Libs("Third-party libraries")
        Net("Outbound internet")
    end

    Server -. "HTTPS" .-> provider

    classDef host fill:#FFFFFF,stroke:#475569,stroke-width:2px,color:#1E293B
    classDef localNode fill:#FFFFFF,stroke:#2563EB,stroke-width:2px,color:#1E3A8A
    classDef hostedNode fill:#FFFFFF,stroke:#7C3AED,stroke-width:2px,color:#4C1D95

    class Server host
    class WASM,Deno localNode
    class Libs,Net hostedNode

    style phoenixHost fill:#F1F5F9,stroke:#94A3B8,stroke-width:1px,color:#334155
    style localBox fill:#DBEAFE,stroke:#2563EB,stroke-width:1px,color:#1E3A8A
    style provider fill:#EDE9FE,stroke:#7C3AED,stroke-width:1px,color:#4C1D95

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

??? note "로컬 샌드박스: 간단한 코드 평가 전용"

    **로컬 샌드박스**는 Phoenix 서버 프로세스 안에서 실행됩니다. 밀리초 단위로 시작하고 외부 자격 증명이 필요하지 않으므로 정규식 일치, JSON 구문 분석, 점수 함수, 기타 순수 로직 같은 **간단하고 독립적인 평가자**에 가장 빠르고 저렴한 선택입니다.

    환경 변수, 네트워크 접근, 서드파티 의존성은 **지원하지 않습니다**. 평가자에 이 중 하나라도 필요하다면 호스팅 샌드박스를 사용하세요.

    - **[WebAssembly](sandboxes/wasm.md)**

        격리된 WebAssembly 런타임에서 간단한 Python 평가자를 실행합니다. 환경 변수, 네트워크, 패키지를 사용할 수 없습니다.

    - **[Deno](sandboxes/deno.md)**

        제한된 Deno 프로세스에서 간단한 TypeScript 평가자를 실행합니다. 환경 변수, 네트워크, 패키지를 사용할 수 없습니다.

??? note "호스팅 샌드박스: 전체 기능"

    **호스팅 샌드박스**는 서드파티 제공자의 인프라에서 실행됩니다. 호출할 때마다 제공자에 따라 VM, 마이크로 VM, 컨테이너 형태의 새 샌드박스가 그곳에서 시작됩니다. 환경 변수, 외부로 나가는 네트워크 접근, 서드파티 의존성을 지원하는 **유일한** 샌드박스이며, 커널 수준 격리와 더 긴 최대 타임아웃도 제공합니다. 그 대가로 호출마다 왕복 지연 시간이 생기고 상위 서비스의 자격 증명을 설정해야 합니다.

    - **[E2B](sandboxes/e2b.md)**

        AI가 생성한 코드를 실행하기 위해 만들어진 클라우드 마이크로 VM.

    - **[Daytona](sandboxes/daytona.md)**

        스냅샷 기반으로 빠르게 시작하는 관리형 개발 샌드박스.

    - **[Vercel Sandbox](sandboxes/vercel.md)**

        팀 범위 자격 증명을 사용하는 Vercel 인프라의 임시 컴퓨팅.

    - **[Modal](sandboxes/modal.md)**

        1초 미만의 콜드 스타트와 Python 우선 사용성을 갖춘 서버리스 컨테이너.

일반적인 패턴은 일상적인 경우(순수 로직 확인, 정규식, JSON 차이 비교)를 위해 로컬 샌드박스를 하나 활성화하고, 더 많은 성능이 필요한 경우(의존성, 네트워크 호출, 더 긴 실행 시간)를 위해 호스팅 샌드박스를 하나 활성화하는 것입니다. 위의 각 제공자 페이지에 해당 제공자의 설정 단계가 있습니다. 셀프 호스팅 중이고 플랫폼 수준의 세부 정보(컨테이너에 포함된 제공자, 추가 기능 설치 방법, 허용 목록의 동작 방식)가 필요하다면 [샌드박스 백엔드](https://arize.com/docs/phoenix/self-hosting/features/sandbox-runtimes)를 참고하세요.

## 샌드박스 제공자

**제공자**는 Phoenix가 코드를 실행할 수 있는 샌드박스 런타임입니다(예: *Vercel Sandbox* 또는 *Daytona*). 이 카드의 각 행에는 제공자의 이름, 지원하는 언어, 현재 상태, 자격 증명을 입력하는 톱니바퀴 아이콘이 표시됩니다. 제공자가 코드를 실행할 준비가 되면 **Enabled** 스위치가 나타납니다. 스위치를 끄면 그 제공자에 연결된 모든 설정이 평가자를 작성하는 사람에게 숨겨지지만 아무것도 삭제되지 않습니다. 다시 켜면 설정이 다시 나타납니다.

### 서버 수준에서 제공자 제한하기

위의 **Enabled** 스위치는 배포별로 관리자가 사용하는 제어 기능입니다. 셀프 호스팅 배포에서는 `PHOENIX_ALLOWED_SANDBOX_PROVIDERS` 환경 변수로 *서버* 수준에서 제공자를 제한할 수도 있습니다. 이 변수는 Phoenix가 시작되기 전에 설정하며 이 페이지에서 재정의할 수 없습니다.

- **설정하지 않으면** 지원되는 모든 제공자를 허용합니다(기본값).
- **쉼표로 구분한 목록으로 설정하면**(예: `PHOENIX_ALLOWED_SANDBOX_PROVIDERS=WASM,DENO`) 해당 제공자만 허용합니다. 허용되는 값은 `WASM`, `DENO`, `E2B`, `DAYTONA`, `VERCEL`, `MODAL`, `DOCKER`입니다(대소문자 구분 안 함).
- **`NONE`으로 설정하면** 모든 샌드박스 제공자를 비활성화합니다.

허용 목록에 없는 제공자는 "Disabled on the server" 툴팁과 함께 **Disabled** 상태로 표시되며 **Enabled** 스위치를 사용할 수 없습니다. 자세한 내용은 [샌드박스 백엔드](https://arize.com/docs/phoenix/self-hosting/features/sandbox-runtimes#restricting-which-providers-are-allowed)를 참고하세요.

### 자격 증명 설정하기

제공자 옆의 톱니바퀴 아이콘을 클릭하면 자격 증명 대화 상자가 열립니다. 대화 상자에는 백엔드가 선언하는 자격 증명 필드가 나열됩니다. 예는 다음과 같습니다.

- **E2B**: `E2B_API_KEY`
- **Daytona**: `DAYTONA_API_KEY`
- **Modal**: `MODAL_TOKEN_ID`, `MODAL_TOKEN_SECRET`
- **Vercel Sandbox**: `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID`
- **Docker Sandboxes**: `DOCKER_ID`, `DOCKER_PAT`

값은 서버의 `PHOENIX_SECRET`을 사용해 저장 시 암호화됩니다. 대화 상자에는 각 필드의 환경 변수 이름과 짧은 설명이 표시되며 필수 필드에는 표시가 있습니다. 로컬 백엔드(Deno, WebAssembly)에는 자격 증명이 없으므로 톱니바퀴 버튼이 비활성화되어 있습니다.

## 샌드박스 설정

**샌드박스 설정**은 이름이 있는 재사용 가능한 런타임 프로필입니다. **로컬** 제공자에서는 제공자와 타임아웃뿐입니다. **호스팅** 제공자에서는 환경 변수, 인터넷 접근 설정, 미리 설치된 의존성도 담을 수 있습니다. 코드 평가자는 제공자를 직접 선택하지 않고 설정을 선택합니다. 따라서 관리자는 검증된 소수의 프로필(예: "`requests`와 `numpy`가 있는 Python" 또는 "인터넷 접근이 가능한 Node.js")을 구성하고, 평가자를 작성하는 사람은 스크립트에 맞는 프로필을 고르기만 하면 됩니다.

!!! warning

    환경 변수, 인터넷 접근, 의존성은 **호스팅 샌드박스 전용**입니다. 로컬 샌드박스 설정(Deno 또는 WebAssembly)은 제공자와 타임아웃뿐이며, 로컬 제공자를 선택하면 대화 상자에서 해당 필드가 숨겨집니다.

!!! warning

    비밀 참조에서 해석된 값을 포함한 환경 변수 값은 샌드박스에서 실행되는 모든 코드에 보입니다(예: Python의 `os.environ`). 이 설정으로 평가자를 작성하거나 실행할 권한이 있는 모든 사람이 읽을 수 있다고 생각하세요.

### 설정 만들기

Sandbox Configurations 카드에서 **New Sandbox**를 클릭합니다. 현재 사용할 수 있고 *동시에* 관리자가 활성화한 제공자만 선택기에 나타납니다.

대화 상자에는 다음 필드가 있습니다. 마지막 세 개는 **호스팅 샌드박스 전용**이며, 로컬 제공자(Deno 또는 WebAssembly)를 선택하면 완전히 숨겨집니다.

| 필드 | 사용 가능 범위 | 참고 |
|-------|-------------|-------|
| **Provider** | 모두 | 필수. 이 설정이 대상으로 하는 샌드박스 제공자. 제공자 자격 증명과 배포 라우팅은 그 제공자가 지원하는 언어 전체에서 공유됩니다. |
| **Language** | 모두 | 필수. 언어가 하나인 제공자에서는 자동으로 채워지고, 언어가 여러 개인 제공자에서는 직접 선택합니다. 설정은 언어 범위로 한정되므로 Python 설정은 Python 평가자만 선택할 수 있습니다. |
| **Name** | 모두 | 필수. 소문자, 숫자, 대시, 밑줄. 문자나 숫자로 시작하고 끝나야 합니다. 평가자 UI에서 설정을 식별하는 데 사용됩니다. |
| **Description** | 모두 | 설정 이름 옆에 표시되는 선택적인 자유 형식 텍스트. |
| **Timeout (seconds)** | 모두 | 필수. 샌드박스 설정과 실행에 허용되는 총 시간. 기본값은 **300s**입니다. |
| **Environment Variables** | 호스팅 전용 | 변수마다 행이 하나씩 있습니다. 각 행은 직접 입력한 **리터럴 값**이거나 [Settings → Secrets](secrets.md)의 키에 대한 **비밀 참조**입니다. |
| **Allow Internet Access** | 호스팅 전용 | 외부로 나가는 네트워크에 대한 토글. 끄면 샌드박스가 네트워크 송신 없이 실행됩니다. |
| **Dependencies** | 호스팅 전용 | 한 줄에 패키지 하나. Python 패키지(예: `requests`, `numpy==1.26.0`) 또는 npm 패키지(예: `@types/node`, `lodash`). Phoenix는 실행할 때마다 먼저 이를 설치합니다. |

## 다음 단계

- [코드 평가자](../evaluation/server-evals/code-evaluators.md): 샌드박스 설정에서 실행되는 코드 평가자를 만듭니다.
