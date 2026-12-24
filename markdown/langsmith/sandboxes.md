<!-- 원문: https://docs.langchain.com/langsmith/sandboxes | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Sandboxes

LangSmith 관리형 샌드박스를 사용해 격리된 환경에서 안전하게 코드를 실행하고 파일 시스템과 상호작용합니다.

샌드박스는 에이전트가 임의의 코드를 실행하거나 파일 시스템과 상호작용하는 것처럼 잠재적으로 위험한 작업을 주요 인프라에 영향을 주지 않고 안전하게 실행할 수 있는 격리된 환경입니다.

[LangSmith 홈페이지](https://smith.langchain.com)에서 **Sandboxes**를 선택하면 모든 샌드박스 리소스를 관리할 수 있습니다.

![Sandboxes 개요 페이지](../../langsmith/img/sb-overview.png.webp)

## 제공 범위

샌드박스는 모든 [LangSmith Cloud 리전](https://docs.langchain.com/langsmith/cloud-regions), [BYOC](https://docs.langchain.com/langsmith/byoc), [셀프 호스팅](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes) 배포에서 정식으로 제공됩니다. BYOC에서는 BYOC 워크스페이스에 속한 API 키를 사용하세요.

셀프 호스팅 인프라 모델, 확장, 업그레이드는 [셀프 호스팅 샌드박스 아키텍처](https://docs.langchain.com/langsmith/self-host-sandbox-architecture)를 참고하세요.

## 네트워크 접근

제한된 이그레스는 기본적으로 Enterprise가 아닌 조직과, 이를 요청한 조직에 적용됩니다. 승인된 예외가 있는 조직은 제한 없는 이그레스를 사용할 수 있습니다. 제한된 샌드박스는 흔히 쓰이는 패키지 레지스트리, 소스 저장소, 모델 API로 이루어진 관리형 허용 목록을 사용합니다. LangSmith는 샌드박스의 프록시 구성에 추가하더라도 허용 목록에 없는 대상을 차단합니다.

제한 없는 이그레스가 필요하면 조직 또는 워크스페이스 ID, 리전, 필요한 대상과 포트, 사용 사례를 적어 [지원 티켓을 제출](https://support.langchain.com)하세요. 자세한 내용은 [제한된 이그레스와 접근 요청](sandbox-auth-proxy.md#organization-level-restricted-egress)을 참고하세요.

## 시작하기

!!! note

    이 페이지의 LangSmith 샌드박스 예제에는 `langsmith>=0.18.0`(Python) 또는 `langsmith>=0.16.0`(TypeScript)이 필요합니다. 기존 설치를 업그레이드하려면 `pip install -U langsmith` 또는 `npm install langsmith@latest`를 실행하세요. 코드에서 `SandboxClient`를 사용한다면 [`SandboxClient`에서 마이그레이션하기](sandbox-sdk.md#migrate-from-sandboxclient)를 참고하세요.

### 1. SDK 설치하기

=== "Python"

    ```bash
    # uv
    uv add langsmith

    # pip
    pip install langsmith
    ```

### 2. API 키 설정하기

```bash
export LANGSMITH_API_KEY="<your-api-key>"
```

### 3. 샌드박스 만들고 실행하기

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()

    with sandboxes.sandbox() as sb:
        result = sb.run("python3 -c 'print(2 + 2)'")
        print(result.stdout)  # "4\n"
    ```

!!! tip

    명령줄을 선호하나요? [Sandbox CLI](sandbox-cli.md)를 사용하면 코드를 작성하지 않고도 샌드박스를 만들고, 명령을 실행하고, 대화형 셸을 열 수 있습니다.

### 4. 에이전트에서 샌드박스 사용하기

에이전트 코드에 샌드박스를 연결하려면 오픈 소스 문서를 참고하세요.

- **Deep Agents**: [`LangSmithSandbox`를 백엔드로 사용하기](https://docs.langchain.com/oss/python/integrations/sandboxes/langsmith). 설치, 백엔드 생성, 정리를 다룹니다.
- **에이전트 백엔드로서의 샌드박스**: [샌드박스를 실행 백엔드로 구성](https://docs.langchain.com/oss/python/deepagents/sandboxes)하면 에이전트에 `execute`와 파일 시스템 도구가 자동으로 제공됩니다.
- **LangChain / LangGraph 통합**: LangSmith 샌드박스를 자사 옵션으로 사용하거나, AgentCore, Daytona, E2B, Modal, Runloop, Vercel 같은 [서드파티 제공자를 연결](https://docs.langchain.com/oss/python/integrations/sandboxes)하세요.

## 자료

- **[스냅샷](sandbox-snapshots.md)**

    Docker 이미지에서 파일 시스템 이미지를 빌드하거나 실행 중인 샌드박스를 캡처한 다음, 이를 사용해 샌드박스를 부팅합니다.

- **[서비스 URL](sandbox-service-urls.md)**

    인증된 URL로 샌드박스 안에서 실행되는 HTTP 서비스에 접근합니다.

- **[인증 프록시](sandbox-auth-proxy.md)**

    비밀을 하드코딩하지 않고 나가는 API 요청에 자격 증명을 주입합니다.

- **[마운트](sandbox-mounts.md)**

    S3 버킷, GCS 버킷, 공개 Git 저장소를 샌드박스 파일 시스템에 연결합니다.

- **[권한](sandbox-permissions.md)**

    샌드박스를 만든 뒤 어떤 워크스페이스 멤버가 상호작용할 수 있는지 제어합니다.

- **[CLI](sandbox-cli.md)**

    명령줄에서 스냅샷을 빌드하고, 샌드박스를 관리하고, 콘솔을 열고, TCP 포트를 터널링합니다.

- **[SDK 사용법](sandbox-sdk.md)**

    Python 또는 TypeScript SDK로 샌드박스를 프로그래밍 방식으로 만들고 관리합니다.

- **[셀프 호스팅 설정](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)**

    Helm이나 Terraform을 사용해 셀프 호스팅 LangSmith 배포에서 Sandboxes를 활성화합니다.

- **[Harbor](harbor-integrations.md#sandboxes)**

    LangSmith 샌드박스에서 Harbor 평가와 롤아웃을 실행합니다.
