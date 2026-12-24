<!-- 원문: https://docs.langchain.com/langsmith/api-ref-control-plane | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server 호스팅용 컨트롤 플레인 API 레퍼런스

LangSmith 컨트롤 플레인 API를 사용해 프로그램 방식으로 Agent Server 배포를 만들고, 관리하고, 자동화합니다.

컨트롤 플레인 API는 [Agent Server 호스팅](deploy-overview.md)을 관리합니다. 컨트롤 플레인 API를 사용하면 예를 들어 사용자 지정 CI/CD 워크플로의 일부로 [Agent Server](agent-server.md) 배포를 프로그램 방식으로 만들고, 관리하고, 자동화할 수 있습니다.

사이드바의 **Control Plane API** 섹션에서 전체 API 레퍼런스를 살펴보거나, 다음 엔드포인트 그룹을 참고하세요.

- [Integrations (v1)](https://docs.langchain.com/api-reference/integrations-v1/list-github-integrations): GitHub 통합과 저장소 목록
- [Deployments (v2)](https://docs.langchain.com/api-reference/deployments-v2): Agent Server 배포 만들기, 관리, 업데이트
- [Listeners (v2)](https://docs.langchain.com/api-reference/listeners-v2): 셀프 호스팅 Enterprise 조직을 위한 리스너 리소스
- [Auth Service (v2)](https://docs.langchain.com/api-reference/auth-service-v2): OAuth 제공자 구성과 인증 흐름

## 호스트

Cloud 데이터 리전별 컨트롤 플레인 호스트는 다음과 같습니다.

| LangSmith 리전 | URL |
| --- | --- |
| GCP US | `https://api.host.langchain.com` |
| GCP EU | `https://eu.api.host.langchain.com` |
| GCP APAC | `https://apac.api.host.langchain.com` |
| AWS US | `https://aws.api.host.langchain.com` |
| Azure US | `https://azure.api.host.langchain.com` |

**참고**: LangSmith 셀프 호스팅 배포에서는 컨트롤 플레인의 호스트가 사용자 지정 호스트입니다. 컨트롤 플레인 API는 `/api-host` 경로에서 접근할 수 있습니다. 예를 들면 `http(s)://<host>/api-host/v2/deployments`입니다. 자세한 내용은 [셀프 호스팅 사용 가이드](self-host-usage.md#configuring-the-application-you-want-to-use-with-langsmith)를 참고하세요.

## 인증

컨트롤 플레인 API에 인증하려면 `X-Api-Key` 헤더를 유효한 LangSmith API 키로 설정하고, `X-Tenant-Id` 헤더를 대상으로 할 유효한 워크스페이스 ID로 설정하세요.

`curl` 명령 예시는 다음과 같습니다.

```shell
curl --request GET \
  --url http://localhost:8124/v2/deployments \
  --header 'X-Api-Key: LANGSMITH_API_KEY'
  --header 'X-Tenant-Id': WORKSPACE_ID'
```

## 버전 관리

각 엔드포인트 경로에는 버전이 접두사로 붙습니다(예: `v1`, `v2`).

## 빠른 시작

1. `POST /v2/deployments`를 호출해 배포를 만듭니다. 응답 본문에는 배포 ID(`id`)와 최신(이자 첫 번째) 리비전의 ID(`latest_revision_id`)가 들어 있습니다.
2. `GET /v2/deployments/{deployment_id}`를 호출해 배포를 가져옵니다. URL의 `deployment_id`를 1단계의 배포 ID(`id`)로 설정합니다.
3. `GET /v2/deployments/{deployment_id}/revisions/{latest_revision_id}`를 호출해 `status`가 `DEPLOYED`가 될 때까지 리비전 `status`를 폴링합니다.
4. `PATCH /v2/deployments/{deployment_id}`를 호출해 배포를 업데이트합니다.

## 리소스 사양

`resource_spec` 객체는 배포의 API 서버, 큐 워커, Redis, PostgreSQL의 CPU, 메모리, 레플리카 수를 설정합니다. 각 필드는 [Deployments (v2)](https://docs.langchain.com/api-reference/deployments-v2) 레퍼런스의 필드 설명에 나열되어 있습니다. 다음 동작은 모든 필드에 적용됩니다.

- **`PATCH`는 객체 전체를 교체함**: `resource_spec`을 포함한 `PATCH`는 저장된 `resource_spec`을 교체하며 병합하지 않습니다. 생략한 필드는 이전 값이 아니라 배포 유형의 기본값으로 돌아갑니다. `PATCH`를 보낼 때마다 전체 `resource_spec`을 보내세요.
- **제한의 기본값은 요청의 2배**: CPU 또는 메모리 요청을 설정하고 제한을 생략하면 제한은 기본적으로 요청의 2배가 됩니다. Redis 메모리 제한은 예외로, `redis_memory_limit_mb`의 기본값은 `redis_memory_mb`입니다. 셀프 호스팅 [오토스케일링 재정의](self-hosted-autoscaling-overrides.md)에서 `cpu_limit_enabled` 또는 `queue_cpu_limit_enabled`를 `false`로 설정하면 대신 해당 CPU 제한이 생략됩니다. 셀프 호스팅 데이터 플레인에서는 CPU 제한이 [오토스케일링 목표](data-plane.md#autoscaling)도 설정합니다. CPU 제한이 없으면 목표는 CPU 요청을 사용합니다.
- **CPU 값은 소수점 첫째 자리로 반올림됨**: 반올림은 부동소수점 연산을 사용하므로 일부 값은 내림됩니다. 예를 들어 `0.25`는 `0.2`로 저장됩니다.
- **Redis 메모리에는 별도의 범위가 있음**: `redis_memory_mb`와 `redis_memory_limit_mb`는 512에서 16384까지 128의 배수를 받습니다. API는 이 범위를 검증기에서 강제하므로 OpenAPI 스키마에는 나타나지 않습니다.

셀프 호스팅 배포에서는 데이터 플레인의 리스너가 자체 버전의 규칙으로 `resource_spec`을 다시 검증합니다. `200`을 반환한 `PATCH`도 이전 버전의 리스너에서는 배포 시점에 실패할 수 있습니다. [리스너 버전 요구 사항](https://docs.langchain.com/langsmith/self-hosted-platform-features#listener-version-requirements)을 참고하세요.

Amazon EFS 같은 영구 스토리지를 셀프 호스팅 배포의 파드에 마운트하려면 `resource_spec`에 `volumes`와 `volume_mounts`를 설정하세요. 자세한 내용은 [볼륨](https://docs.langchain.com/langsmith/self-hosted-platform-features#volumes)을 참고하세요.

번들로 제공되는 오퍼레이터를 사용하는 전체 셀프 호스팅 설치에서는 `extra_manifests`를 사용해 배포별 `ServiceAccount`와 `SecretProviderClass` 리소스를 정의하세요. 요구 사항과 설정은 [배포별 ID](self-hosted-deployment-identities.md)를 참고하세요. 이 필드는 지원되는 BYOC 데이터 플레인에서도 사용할 수 있습니다. [배포별 ID와 SecretProviderClass 추가하기](byoc-namespaces-identities.md#add-per-deployment-identities-and-secretproviderclasses)를 참고하세요.

허용된 네임스페이스가 구성된 셀프 호스팅 설치와 BYOC 데이터 플레인에서는 `GET /v2/deployments/namespaces`를 호출해 네임스페이스를 나열하세요. 배포를 만들 때 `source_config.k8s_namespace`를 설정하세요. 원격 리스너와 0으로 스케일링되는(scale-to-zero) 배포는 이 설정을 지원하지 않습니다. 버전 요구 사항과 설정은 [배포 네임스페이스](self-hosted-deployment-namespaces.md)를 참고하세요.

## 비밀

`secrets` 목록에는 비밀인지 여부와 관계없이 배포의 모든 환경 변수가 들어 있습니다. 리비전을 만드는 각 `PATCH /v2/deployments/{deployment_id}` 또는 `POST /v2/deployments/{deployment_id}/revisions` 요청은 이 목록을 다음과 같이 처리합니다.

- **`secrets`를 생략하면 현재 값을 유지함**: 새 리비전은 배포가 현재 가진 모든 환경 변수를 유지합니다. 빈 목록도 같은 방식으로 동작합니다. 새 이미지만 배포하려면 `secrets` 없이 `source_revision_config.image_uri`를 보내세요.
- **`secrets`를 보내면 전체 집합을 교체함**: 목록은 저장된 값과 병합되지 않습니다. 새 리비전에서는 생략한 변수가 모두 제거됩니다. 변수 하나를 바꾸려면 전체 목록을 보내세요.
- **`***`는 저장된 비밀 값을 유지함**: 읽을 권한이 없는 호출자에게는 `secret` 값이 `***`로 표시됩니다. `***`를 그대로 다시 보내면 저장된 값이 유지됩니다.

CI 파이프라인이 재배포할 때마다 전체 배포 사양을 다시 보낸다면, 변경하려는 경우가 아닌 한 `secrets`와 `resource_spec`을 제거하세요.

셀프 호스팅 설치에서는 새 리비전이 교체된 설치 라이선스 키도 반영합니다. [교체한 라이선스 키 전파하기](deploy-with-control-plane.md)를 참고하세요.

## 예제 코드

다음은 컨트롤 플레인 API를 조율해 배포를 만들고, 업데이트하고, 삭제하는 방법을 보여 주는 Python 코드 예제입니다.

```python
import os
import time

import requests
from dotenv import load_dotenv

load_dotenv()

# required environment variables
CONTROL_PLANE_HOST = os.getenv("CONTROL_PLANE_HOST")
LANGSMITH_API_KEY = os.getenv("LANGSMITH_API_KEY")
WORKSPACE_ID = os.getenv("WORKSPACE_ID")
INTEGRATION_ID = os.getenv("INTEGRATION_ID")
MAX_WAIT_TIME = 1800  # 30 mins

def get_headers() -> dict:
    """Return common headers for requests to the control plane API."""
    return {
        "X-Api-Key": LANGSMITH_API_KEY,
        "X-Tenant-Id": WORKSPACE_ID,
    }

def create_deployment() -> str:
    """Create deployment. Return deployment ID."""
    headers = get_headers()
    headers["Content-Type"] = "application/json"

    deployment_name = "my_deployment"

    request_body = {
        "name": deployment_name,
        "source": "github",
        "source_config": {
            "integration_id": INTEGRATION_ID,
            "repo_url": "https://github.com/langchain-ai/langgraph-example",
            "deployment_type": "serverless",
            "build_on_push": False,
            "custom_url": None,
            "resource_spec": None,
        },
        "source_revision_config": {
            "repo_ref": "main",
            "langgraph_config_path": "langgraph.json",
            "image_uri": None,
        },
        "secrets": [
            {
                "name": "OPENAI_API_KEY",
                "value": "test_openai_api_key",
            },
            {
                "name": "ANTHROPIC_API_KEY",
                "value": "test_anthropic_api_key",
            },
            {
                "name": "TAVILY_API_KEY",
                "value": "test_tavily_api_key",
            },
        ],
    }

    response = requests.post(
        url=f"{CONTROL_PLANE_HOST}/v2/deployments",
        headers=headers,
        json=request_body,
    )

    if response.status_code != 201:
        raise Exception(f"Failed to create deployment: {response.text}")

    deployment_id = response.json()["id"]
    print(f"Created deployment {deployment_name} ({deployment_id})")
    return deployment_id

def get_deployment(deployment_id: str) -> dict:
    """Get deployment."""
    response = requests.get(
        url=f"{CONTROL_PLANE_HOST}/v2/deployments/{deployment_id}",
        headers=get_headers(),
    )

    if response.status_code != 200:
        raise Exception(f"Failed to get deployment ID {deployment_id}: {response.text}")

    return response.json()

def list_revisions(deployment_id: str) -> list[dict]:
    """List revisions.

    Return list is sorted by created_at in descending order (latest first).
    """
    response = requests.get(
        url=f"{CONTROL_PLANE_HOST}/v2/deployments/{deployment_id}/revisions",
        headers=get_headers(),
    )

    if response.status_code != 200:
        raise Exception(
            f"Failed to list revisions for deployment ID {deployment_id}: {response.text}"
        )

    return response.json()

def get_revision(
    deployment_id: str,
    revision_id: str,
) -> dict:
    """Get revision."""
    response = requests.get(
        url=f"{CONTROL_PLANE_HOST}/v2/deployments/{deployment_id}/revisions/{revision_id}",
        headers=get_headers(),
    )

    if response.status_code != 200:
        raise Exception(f"Failed to get revision ID {revision_id}: {response.text}")

    return response.json()

def patch_deployment(deployment_id: str) -> None:
    """Patch deployment."""
    headers = get_headers()
    headers["Content-Type"] = "application/json"

    # This creates a new revision because source_revision_config is included
    response = requests.patch(
        url=f"{CONTROL_PLANE_HOST}/v2/deployments/{deployment_id}",
        headers=headers,
        json={
            "source_config": {
                "build_on_push": True,
            },
            "source_revision_config": {
                "repo_ref": "main",
                "langgraph_config_path": "langgraph.json",
            },
        },
    )

    if response.status_code != 200:
        raise Exception(f"Failed to patch deployment: {response.text}")

    print(f"Patched deployment ID {deployment_id}")

def wait_for_deployment(deployment_id: str, revision_id: str) -> None:
    """Wait for revision status to be DEPLOYED."""
    start_time = time.time()
    revision, status = None, None
    while time.time() - start_time < MAX_WAIT_TIME:
        revision = get_revision(deployment_id, revision_id)
        status = revision["status"]
        if status == "DEPLOYED":
            break
        elif "FAILED" in status:
            raise Exception(f"Revision ID {revision_id} failed: {revision}")

        print(f"Waiting for revision ID {revision_id} to be DEPLOYED...")
        time.sleep(60)

    if status != "DEPLOYED":
        raise Exception(
            f"Timeout waiting for revision ID {revision_id} to be DEPLOYED: {revision}"
        )

def delete_deployment(deployment_id: str) -> None:
    """Delete deployment."""
    response = requests.delete(
        url=f"{CONTROL_PLANE_HOST}/v2/deployments/{deployment_id}",
        headers=get_headers(),
    )

    if response.status_code != 204:
        raise Exception(
            f"Failed to delete deployment ID {deployment_id}: {response.text}"
        )

    print(f"Deployment ID {deployment_id} deleted")

if __name__ == "__main__":
    # create deployment and get the latest revision
    deployment_id = create_deployment()
    revisions = list_revisions(deployment_id)
    latest_revision = revisions["resources"][0]
    latest_revision_id = latest_revision["id"]

    # wait for latest revision to be DEPLOYED
    wait_for_deployment(deployment_id, latest_revision_id)

    # patch the deployment and get the latest revision
    patch_deployment(deployment_id)
    revisions = list_revisions(deployment_id)
    latest_revision = revisions["resources"][0]
    latest_revision_id = latest_revision["id"]

    # wait for latest revision to be DEPLOYED
    wait_for_deployment(deployment_id, latest_revision_id)

    # delete the deployment
    delete_deployment(deployment_id)
```
