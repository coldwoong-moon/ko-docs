<!-- 원문: https://docs.langchain.com/langsmith/deploy-with-control-plane | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 컨트롤 플레인으로 배포하기

Docker 이미지를 빌드하고 컨트롤 플레인 UI를 사용해 셀프 호스팅 LangSmith 인스턴스에 애플리케이션을 배포합니다.

!!! info

    **이 가이드는** 인스턴스에서 [Agent Server 호스팅을 활성화](https://docs.langchain.com/langsmith/enable-self-hosted-agent-server)한 **셀프 호스팅 LangSmith 고객을 위한 것입니다**. 클라우드 고객은 [클라우드에 배포하기](deploy-to-cloud.md)를 참고하세요. 컨트롤 플레인이 없는 독립형 Agent Server는 [독립형 서버 셀프 호스팅하기](deploy-standalone-server.md)를 참고하세요.

이 가이드는 [컨트롤 플레인](control-plane.md)을 사용해 [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) LangSmith 인스턴스에 애플리케이션을 배포하는 방법을 보여 줍니다. 컨트롤 플레인을 사용하면 로컬에서 Docker 이미지를 빌드하고, Kubernetes 클러스터가 접근할 수 있는 레지스트리에 푸시한 다음, [LangSmith UI](https://smith.langchain.com)로 배포합니다.

## 토폴로지

기존 셀프 호스팅 LangSmith 인스턴스에서 Agent Server 호스팅을 활성화하면 컨트롤 플레인, 데이터 플레인 리스너, 클러스터에 Agent Server를 프로비저닝하는 오퍼레이터가 추가됩니다. 기본 LangSmith 플랫폼은 계속 관측 가능성, 평가, 프롬프트를 처리하고, 배포된 Agent Server는 이 플랫폼으로 트레이스를 보냅니다.

Agent Server 호스팅을 활성화할 때 추가되는 구성 요소에 대한 자세한 내용은 [Agent Server 호스팅 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-agent-server)를 참고하세요.

## 개요

컨트롤 플레인이 있는 셀프 호스팅 LangSmith 인스턴스에 배포하는 애플리케이션은 Docker 이미지를 사용합니다. 이 가이드의 애플리케이션 배포 워크플로는 다음과 같습니다.

1. `langgraph dev`나 [Studio](studio.md)를 사용해 로컬에서 애플리케이션을 테스트합니다.
1. `langgraph build` 명령으로 Docker 이미지를 빌드합니다.
1. 인프라에서 접근할 수 있는 컨테이너 레지스트리에 이미지를 푸시합니다.
1. [컨트롤 플레인 UI](control-plane.md#control-plane-ui)에서 이미지 URL을 지정해 배포합니다.

## 사전 준비

이 가이드를 완료하기 전에 다음이 필요합니다.

- 셀프 호스팅 LangSmith 인스턴스에서 [활성화된 Agent Server 호스팅](https://docs.langchain.com/langsmith/enable-self-hosted-agent-server).
- Agent Server 호스팅이 활성화된 [LangSmith UI](https://smith.langchain.com)에 대한 접근 권한.
- Kubernetes 클러스터에서 접근할 수 있는 컨테이너 레지스트리. 인증이 필요한 비공개 레지스트리를 사용한다면 인프라 설정의 일부로 이미지 풀 시크릿을 구성해야 합니다. [비공개 레지스트리 인증](#private-registry-authentication)을 참고하세요.

## 1단계. 로컬에서 테스트하기

배포하기 전에 로컬에서 애플리케이션을 테스트하세요. [LangGraph CLI](cli.md#dev)를 사용해 개발 모드로 Agent Server를 실행할 수 있습니다.

```bash
langgraph dev
```

로컬 테스트에 대한 전체 가이드는 [로컬 서버 빠른 시작](local-dev-testing.md)을 참고하세요.

## 2단계. Docker 이미지 빌드하기

[`langgraph build`](cli.md#build) 명령으로 애플리케이션의 Docker 이미지를 빌드합니다.

```bash
langgraph build -t my-image
```

빌드 명령 옵션은 다음과 같습니다.

| 옵션 | 기본값 | 설명 |
|--------|---------|-------------|
| `-t, --tag TEXT` | 필수 | Docker 이미지의 태그 |
| `--platform TEXT` | | 빌드 대상 플랫폼(예: `linux/amd64,linux/arm64`) |
| `--pull / --no-pull` | `--pull` | 최신 원격 Docker 이미지로 빌드 |
| `-c, --config FILE` | `langgraph.json` | 구성 파일의 경로 |

플랫폼을 지정하는 예:

```bash
langgraph build --platform linux/amd64 -t my-image:v1.0.0
```

자세한 내용은 [CLI 레퍼런스](cli.md#build)를 참고하세요.

## 3단계. 컨테이너 레지스트리에 푸시하기

Kubernetes 클러스터에서 접근할 수 있는 컨테이너 레지스트리에 이미지를 푸시합니다. 구체적인 명령은 레지스트리 제공자에 따라 다릅니다.

!!! tip

    롤백이 쉬워지도록 이미지에 버전 정보로 태그를 지정하세요(예: `my-registry.com/my-app:v1.0.0`).

## 4단계. 컨트롤 플레인 UI로 배포하기

[컨트롤 플레인 UI](control-plane.md#control-plane-ui)에서는 Agent Server를 만들고 관리하고, 로그와 지표를 보고, 구성을 업데이트할 수 있습니다. [LangSmith UI](https://smith.langchain.com)에서 새 Agent Server를 만들려면 다음과 같이 합니다.

1. 왼쪽 탐색 패널에서 **Agent Servers**를 선택합니다.
1. 오른쪽 위에서 **+ Agent Server**를 선택합니다.
1. Agent Server 구성 패널에서 다음을 제공합니다.

    - **Image URL**: [3단계](#step-3-push-to-container-registry)에서 푸시한 전체 이미지 URL.
    - **Listener/Compute ID**: 인프라에 구성된 리스너를 선택합니다.
    - **Namespace**: 배포할 Kubernetes 네임스페이스.
    - **Environment variables**: 필요한 구성(API 키 등).
    - 필요에 따라 기타 Agent Server 설정.

1. **Submit**을 선택합니다.

컨트롤 플레인이 [데이터 플레인](data-plane.md) 리스너와 조율해 애플리케이션을 배포합니다.

Agent Server를 만들면 인프라가 [비동기로 프로비저닝됩니다](control-plane.md#asynchronous-deployment). 배포에는 최대 몇 분이 걸릴 수 있으며, 최초 배포는 데이터베이스 생성 때문에 더 오래 걸립니다.

컨트롤 플레인 UI에서 빌드 로그, 서버 로그와 함께 CPU/메모리 사용량, 레플리카, API 성능을 포함한 Agent Server 지표를 볼 수 있습니다. 자세한 내용은 [컨트롤 플레인 모니터링 문서](control-plane.md#monitoring)를 참고하세요.

!!! note

    각 Agent Server는 [에이전트 환경](agent-environments.md)으로 트레이스를 보냅니다. [에이전트 환경에 배포](https://docs.langchain.com/langsmith/deploy-to-agent-environment)하지 않으면 LangSmith가 Agent Server를 위한 에이전트를 만들며, ID는 Agent Server의 이름에서 도출됩니다. 추적 환경 변수는 컨트롤 플레인이 자동으로 설정합니다.

## Agent Server 업데이트하기 {#update-deployment}

애플리케이션의 새 버전을 배포하려면 [새 리비전](control-plane.md#revisions)을 만드세요.

LangSmith UI에서 시작합니다.

1. 왼쪽 탐색 패널에서 **Agent Servers**를 선택합니다.
1. 기존 Agent Server를 선택합니다.
1. Agent Server 보기의 오른쪽 위에서 **+ New Revision**을 선택합니다.
1. 구성을 업데이트합니다.

    - **Image URL**을 새 이미지 버전으로 업데이트합니다.
    - 필요하면 환경 변수를 업데이트합니다.
    - 필요에 따라 다른 설정을 조정합니다.

1. **Submit**을 선택합니다.

### 교체한 라이선스 키 전파하기 {#propagate-a-replaced-license-key}

설치 키를 새 값으로 교체해도 셀프 호스팅 컨트롤 플레인이 관리하는 기존 Agent Server는 이전 라이선스 키를 유지합니다. 이는 오프라인 갱신과 새로 발급된 교체 키에 적용됩니다. LangSmith 파드나 Agent Server 파드를 다시 시작하는 것만으로는 기존 배포의 키가 업데이트되지 않습니다.

!!! note

    갱신 후에도 라이선스 키 값이 같다면 새 리비전이 필요하지 않습니다.

!!! warning

    `config.existingSecretName`이 설정되어 있지 않으면 Helm 차트가 LangSmith Secret을 만듭니다. 이 경우 라이선스 키를 교체하기 전에 값에 `config.apiKeySalt`가 설정되어 있는지 확인하세요. 이전 차트 버전은 `config.apiKeySalt`가 설정되어 있지 않으면 `api_key_salt`에 라이선스 키를 대신 사용하므로, 키를 교체하면 솔트도 바뀝니다. 솔트를 변경하면 모든 API 키가 무효화되고 저장된 워크스페이스 비밀을 읽을 수 없게 됩니다. `config.apiKeySalt`가 설정되어 있지 않다면 교체 키가 아니라 현재 라이선스 키 값으로 설정하세요.

교체한 라이선스 키를 기존 Agent Server에 전파하려면 다음과 같이 합니다.

1. 셀프 호스팅 LangSmith 설치에서 라이선스 키를 업데이트하고 컨트롤 플레인이 이를 다시 로드하는지 확인합니다.

    - **Helm 값**: `config.apiKeySalt`가 설정되어 있는지 확인한 다음 `config.langsmithLicenseKey`를 업데이트하고 `helm upgrade`를 실행합니다.
    - **기존 Kubernetes Secret**: `config.existingSecretName`이 지정하는 Secret에서 `api_key_salt`를 변경하지 않고 `langsmith_license_key`를 업데이트한 다음, 이를 읽는 LangSmith 워크로드를 다시 시작합니다. [설치에 기존 시크릿 사용하기](https://docs.langchain.com/langsmith/self-host-using-an-existing-secret#replace-the-license-key)를 참고하세요.
    - **Mission Control**: **License & upgrades** 페이지에서 키를 업데이트합니다. [LangSmith 업그레이드와 라이선스 변경하기](https://docs.langchain.com/langsmith/self-hosted-mission-control#upgrade-langsmith-and-change-its-license)를 참고하세요.

1. 컨트롤 플레인 파드의 롤아웃이 끝날 때까지 기다립니다.
1. [Agent Server 업데이트하기](#deploy-with-control-plane)의 단계에 따라 기존 Agent Server마다 새 리비전을 만듭니다. 애플리케이션 코드가 변경되지 않았다면 트래픽을 처리 중인 리비전의 이미지와 설정을 유지하세요. **+ New Revision** 양식은 최신 리비전이 실패했더라도 그 리비전에서 시작합니다. 이 경우 기본값을 그대로 사용하지 말고 트래픽을 처리 중인 리비전의 이미지를 입력하세요.
1. 새 리비전이 각각 **Deployed** 상태가 될 때까지 기다립니다.

대신 [컨트롤 플레인 API](https://docs.langchain.com/langsmith/api-ref-control-plane)로 리비전을 만들려면, 각 리비전이 현재 환경 변수를 유지하도록 요청에서 `secrets`를 빼세요. [비밀](https://docs.langchain.com/langsmith/api-ref-control-plane#secrets)을 참고하세요. 이미지를 생략하면 최신 리비전의 이미지가 사용됩니다. 그 리비전이 실패했다면 `source_revision_config.image_uri`를 트래픽을 처리 중인 리비전의 이미지로 설정하세요.

컨트롤 플레인 없이 실행하는 독립형 Agent Server는 시작할 때 자체 환경에서 `LANGGRAPH_CLOUD_LICENSE_KEY`를 읽습니다. 이 변수를 업데이트하고 서버를 다시 시작하세요. [독립형 서버 셀프 호스팅하기](deploy-standalone-server.md)를 참고하세요.

## 비공개 레지스트리 인증

컨테이너 레지스트리에 인증이 필요하다면(예: AWS ECR, Azure ACR, GCP Artifact Registry, 비공개 Docker 레지스트리) 애플리케이션을 배포하기 전에 Kubernetes 이미지 풀 시크릿을 구성해야 합니다. 이는 한 번만 하는 인프라 구성입니다.

!!! note

    **이 구성은 Agent Server별이 아니라 인프라 수준에서 이루어집니다.** 구성하고 나면 모든 Agent Server가 레지스트리 자격 증명을 자동으로 상속합니다.

LangSmith Helm 차트의 `values.yaml` 파일에 `imagePullSecrets`를 구성하세요. 자세한 단계는 [Agent Server 호스팅 활성화 가이드](https://docs.langchain.com/langsmith/enable-self-hosted-agent-server)를 참고하세요.

레지스트리 제공자별로 이미지 풀 시크릿을 만드는 자세한 단계는 [비공개 레지스트리에서 이미지 가져오기에 관한 Kubernetes 문서](https://kubernetes.io/docs/tasks/configure-pod-container/pull-image-private-registry/)를 참고하세요.

## 다음 단계

- **[컨트롤 플레인](control-plane.md)**: 컨트롤 플레인 기능을 더 알아봅니다.
- **[데이터 플레인](data-plane.md)**: 데이터 플레인 아키텍처를 이해합니다.
- **[관측 가능성](observability.md)**: 자동 추적으로 Agent Server를 모니터링합니다.
- **[Studio](studio.md)**: 배포된 애플리케이션을 테스트하고 디버깅합니다.
- **[LangGraph CLI](cli.md)**: 전체 CLI 레퍼런스 문서.
