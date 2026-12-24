<!-- 원문: https://docs.langchain.com/langsmith/self-host-mirroring-images | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 설치용 이미지 미러링하기

LangSmith 컨테이너 이미지를 비공개 레지스트리로 미러링하고 셀프 호스팅 Helm 설치가 그 레지스트리에서 이미지를 가져오도록 구성합니다.

기본적으로 LangSmith는 공개 Docker 레지스트리에서 이미지를 가져옵니다. 하지만 인터넷에 접근할 수 없는 환경에서 LangSmith를 실행하거나 비공개 Docker 레지스트리를 사용하려면, 이미지를 자체 레지스트리로 미러링한 다음 LangSmith 설치가 그 이미지를 사용하도록 구성할 수 있습니다.

!!! tip

    같은 네트워크에서 Agent Server 이미지를 빌드하려면 [제한된 네트워크에서 빌드 머신 설정하기](https://docs.langchain.com/langsmith/self-host-restricted-network-build)를 참고하세요.

## 요구 사항

* Kubernetes 클러스터/머신이 접근할 수 있는 Docker 레지스트리에 대한 인증된 접근 권한.
* 로컬 머신 또는 Docker 레지스트리에 접근할 수 있는 머신에 설치된 Docker.
* LangSmith를 실행할 수 있는 Kubernetes 클러스터.

## 이미지 미러링하기

!!! note

    **LangSmith 0.16.21(차트 `0.16.0-rc.17`)부터 이미지 수가 줄었습니다.** 이제 `langsmith-backend` 이미지가 플랫폼 백엔드, 플레이그라운드, 호스트 백엔드, Fleet 도구 서버, Fleet 트리거 서버를 실행합니다.

    차트에는 더 이상 이러한 서비스의 `values.yaml` 키인 `images.platformBackendImage`, `images.playgroundImage`, `images.hostBackendImage`, `images.fleetToolServerImage`, `images.fleetTriggerServerImage`가 없습니다. 이 중 하나라도 설정되어 있으면 차트 렌더링이 실패합니다. 0.16.21 이상으로 업그레이드하기 전에 `values.yaml`에서 제거하세요.

    `langsmith-go-backend`, `langsmith-playground`, `hosted-langserve-backend`, `agent-builder-tool-server`, `agent-builder-trigger-server`와 그 `-fips` 변형은 더 이상 미러링할 필요가 없습니다. **이전** 버전을 설치한다면 해당 이미지를 계속 미러링하고 해당 키를 계속 설정하세요.

[LangSmith Helm 차트 저장소](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/scripts/mirror_langsmith_images.sh)에는 이미지를 미러링하는 스크립트가 포함되어 있습니다.

!!! warning

    이 스크립트는 아직 LangSmith 0.16.21의 이미지 통합을 반영하지 않습니다. 0.16.21 이상에서 게시되지 않는 `langsmith-go-backend`, `langsmith-playground`, `hosted-langserve-backend`, `agent-builder-tool-server`, `agent-builder-trigger-server`를 여전히 가져오므로, 첫 번째 누락된 이미지에서 종료됩니다. 또한 오퍼레이터 이미지의 기본값이 `0.1.37`이지만 차트 0.17.0은 `0.1.60`을 사용합니다. 0.16.21 이상에서는 아래 설명대로 이미지를 수동으로 미러링하세요.

스크립트를 사용하려면 레지스트리와 플랫폼을 지정해 다음 명령으로 실행해야 합니다.

```bash
bash mirror_langsmith_images.sh <your-registry> [<platform>]
```

여기서 `<your-registry>`는 Docker 레지스트리의 URL이고(예: `myregistry.com`) `<platform>`은 사용하는 플랫폼입니다(예: `linux/amd64`, `linux/arm64` 등). 플랫폼을 지정하지 않으면 기본값은 `linux/amd64`입니다.

예를 들어 레지스트리가 `myregistry.com`, 플랫폼이 `linux/arm64`, LangSmith 앱 버전이 `0.17.29`이면 다음을 실행합니다.

```bash
bash mirror_langsmith_images.sh --registry myregistry --platform linux/arm64 --version 0.17.29
```

이 스크립트는 Docker가 설치되어 있고 레지스트리에 인증되어 있다고 가정합니다. 또한 원본 이미지와 같은 저장소/태그로 지정한 레지스트리에 이미지를 푸시합니다.

LangSmith 이미지에는 Helm 차트 릴리스의 `appVersion`을 이미지 태그로 사용하세요. `latest`는 사용하지 마세요. 이 태그는 변경될 수 있으며, 릴리스가 게시되는 동안 이미지를 가져오면 서비스 버전이 서로 맞지 않을 수 있습니다.

또는 이미지를 수동으로 가져오고, 미러링하고, 푸시할 수 있습니다. 미러링해야 하는 이미지는 LangSmith Helm 차트의 `values.yaml` 파일에 있습니다. 다음에서 확인할 수 있습니다: [LangSmith Helm 차트 values.yaml](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml#L14)

다음은 Docker로 이미지를 미러링하는 예입니다.

```bash
# Pull the images from the public registry
docker pull langchain/langsmith-backend:0.17.29
docker tag langchain/langsmith-backend:0.17.29 <your-registry>/langsmith-backend:0.17.29
docker push <your-registry>/langsmith-backend:0.17.29
```

미러링하려는 각 이미지에 대해 이를 반복해야 합니다.

## 설정

이미지를 미러링한 뒤 LangSmith 설치가 미러링된 이미지를 사용하도록 구성해야 합니다. LangSmith Helm 차트 설치의 `values.yaml` 파일을 수정하면 됩니다. 태그를 배포하려는 [LangSmith 버전](https://docs.langchain.com/langsmith/self-hosted-changelog)으로 바꾸세요. 다음 예제는 차트 0.17.0의 앱 버전인 `0.17.29`를 사용합니다.

```yaml
images:
  imagePullSecrets: [] # Add your image pull secrets here if needed
  registry: "" # Set this to your registry URL if you mirrored all images to the same registry using our script. Then you can remove the repository prefix from the images below.
  aceBackendImage:
    repository: "(your-registry)/langchain/langsmith-ace-backend"
    pullPolicy: IfNotPresent
    tag: "0.17.29"
  backendImage:
    repository: "(your-registry)/langchain/langsmith-backend"
    pullPolicy: IfNotPresent
    tag: "0.17.29"
  frontendImage:
    repository: "(your-registry)/langchain/langsmith-frontend"
    pullPolicy: IfNotPresent
    tag: "0.17.29"
  operatorImage:
    repository: "(your-registry)/langchain/langgraph-operator"
    pullPolicy: IfNotPresent
    tag: "0.1.60"
  postgresImage:
    repository: "(your-registry)/postgres"
    pullPolicy: IfNotPresent
    tag: "14.7"
  redisImage:
    repository: "(your-registry)/redis"
    pullPolicy: IfNotPresent
    tag: "7"
  clickhouseImage:
    repository: "(your-registry)/clickhouse/clickhouse-server"
    pullPolicy: Always
    tag: "25.12"
  agentBuilderImage: # Fleet
    repository: "(your-registry)/langchain/agent-builder-deep-agent"
    pullPolicy: IfNotPresent
    tag: "0.17.29"
  pollyAgentImage: # Engine chat (formerly Polly), on by default
    repository: "(your-registry)/langchain/langsmith-polly"
    pullPolicy: IfNotPresent
    tag: "0.17.29"
  engineInsightsAgentImage: # Insights (on by default) and Engine
    repository: "(your-registry)/langchain/langsmith-insights-engine"
    pullPolicy: IfNotPresent
    tag: "0.17.29"
  smithdbImage: # SmithDB
    repository: "(your-registry)/langchain/smithdb"
    pullPolicy: IfNotPresent
    tag: "0.17.29"
  presidioAnalyzerImage: # Only when presidioAnalyzer.enabled is true
    repository: "(your-registry)/presidio-analyzer"
    pullPolicy: IfNotPresent
    tag: "2.2.354"
```

차트 0.17은 [Engine chat](https://docs.langchain.com/langsmith/ask-engine)(`polly.enabled`, 이전 이름 Polly)과 Insights(`insights.enabled`)를 기본적으로 켜므로, 기본 설치도 `langsmith-polly`와 `langsmith-insights-engine`을 가져옵니다. 해당 기능을 끄지 않는 한 둘 다 미러링하세요. Fleet과 SmithDB 이미지는 해당 기능을 활성화하는 경우에만 미러링하세요. Presidio 분석기 이미지는 `mcr.microsoft.com/presidio-analyzer`에서 제공됩니다.

## 샌드박스용 추가 이미지

[샌드박스](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)를 활성화한다면 샌드박스 런타임 이미지인 `langchain/sandbox-host`도 미러링하세요. `linux/amd64`와 `linux/arm64`용으로 게시됩니다.

모든 샌드박스 호스트가 amd64 노드에서 실행되면 스크립트로 미러링할 수 있습니다.

```bash
bash mirror_langsmith_images.sh --registry myregistry --platform linux/amd64 --version 0.17.29 --include-sandboxes
```

스크립트는 각 이미지의 플랫폼 하나만 푸시하며 `--platform linux/amd64`와 함께 사용할 때만 `--include-sandboxes`를 허용합니다. Arm64 노드에서 실행되는 샌드박스 호스트가 있다면 대신 이미지의 모든 플랫폼을 복사하세요. 예를 들어 [`crane`](https://github.com/google/go-containerregistry/blob/main/cmd/crane/README.md)을 사용하면 다음과 같습니다.

```bash
crane copy docker.io/langchain/sandbox-host:<version> myregistry/langchain/sandbox-host:<version>
```

`<version>`에는 차트의 `appVersion`을 사용하세요.

그런 다음 `values.yaml`에서 샌드박스 런타임 이미지를 구성하세요.

```yaml
images:
  sandboxHostImage:
    repository: "(your-registry)/langchain/sandbox-host"
    pullPolicy: IfNotPresent
    tag: "0.17.29"
```

`sandbox-host` 이미지에는 기본 샌드박스 스냅샷을 생성하는 데 사용되는 압축된 ext4 파일 시스템이 포함되어 있습니다. 이를 추출해 독립적으로 스캔하려면 [기본 스냅샷 파일 시스템 검사하기](sandbox-snapshots.md#inspect-the-default-snapshot-filesystem-in-self-hosted-deployments)를 참고하세요.

미러링된 레지스트리에 인증이 필요하면 `images.imagePullSecrets`를 구성하세요. 샌드박스 런타임은 다른 LangSmith 이미지와 같은 이미지 풀 시크릿을 사용합니다.

`--include-sandboxes` 플래그는 LangSmith가 소유한 샌드박스 런타임 이미지를 미러링합니다. 차트 0.17에서는 이것이 미러링해야 하는 유일한 샌드박스 이미지입니다. `sandbox-host`가 JuiceFS를 직접 마운트하고, JuiceFS 포맷 잡도 같은 이미지를 실행합니다.

### 차트 0.16의 JuiceFS CSI 이미지

차트 0.16에서 샌드박스는 JuiceFS CSI 드라이버를 사용합니다. 클러스터가 공개 이미지를 전혀 가져올 수 없다면 드라이버가 사용하는 JuiceFS 이미지도 미러링하세요.

- `docker.io/juicedata/juicefs-csi-driver:v0.31.4`
- `registry.k8s.io/sig-storage/csi-node-driver-registrar:v2.9.0`
- JuiceFS 마운트 파드용 `docker.io/juicedata/mount:ce-v1.3.0`

그런 다음 해당 이미지 재정의를 구성하세요.

```yaml
images:
  juicefsCSIImage:
    repository: "(your-registry)/juicedata/juicefs-csi-driver"
    tag: "v0.31.4"
  juicefsCSINodeDriverRegistrarImage:
    repository: "(your-registry)/sig-storage/csi-node-driver-registrar"
    tag: "v2.9.0"
  juicefsMountImage:
    repository: "(your-registry)/juicedata/mount"
    tag: "ce-v1.3.0"
```

차트 0.16에서 `images.juicefsMountImage`의 기본값은 `docker.io/juicedata/mount:ce-v1.3.0`이며, 이를 `JUICEFS_CE_MOUNT_IMAGE`로 CSI 드라이버에 전달합니다. 비공개 레지스트리나 에어갭 환경에서는 마운트 파드가 공개 기본값 대신 미러링된 레지스트리에서 가져오도록 `images.juicefsMountImage.repository`와 `images.juicefsMountImage.tag`를 모두 설정하세요.

## Engine용 추가 이미지

이미지를 비공개 레지스트리로 미러링하는 경우 [Engine](engine-self-hosted.md)은 통합 이미지 하나인 `langsmith-insights-engine`을 사용합니다. Engine에는 샌드박스도 필요하며, 샌드박스는 [샌드박스용 추가 이미지](#additional-images-for-sandboxes)에서 설명하는 별도의 이미지를 사용합니다.

필요한 이미지를 미러링하려면 다음과 같이 하세요.

1. [수동 미러링 절차](#mirroring-the-images)에 따라 `langsmith-insights-engine`을 비공개 레지스트리로 미러링합니다.
1. `--include-sandboxes`로 샌드박스 런타임 이미지를 미러링하고 [샌드박스용 추가 이미지](#additional-images-for-sandboxes)의 설명대로 구성합니다.

미러링된 Engine 및 Insights 이미지를 사용하도록 `images.engineInsightsAgentImage.repository`를 재정의하세요.

```yaml
images:
  engineInsightsAgentImage:
    repository: "(your-registry)/langchain/langsmith-insights-engine"
    pullPolicy: IfNotPresent
    tag: "0.17.29"
```

!!! note

    `langsmith-clio`는 사용하지 마세요. 폐기된 이 Insights 전용 이미지를 가리키는 기존 설치를 업그레이드한다면 이미지 저장소를 바꾸세요. 저장소 이름은 `langsmith-insights-engine`으로 끝나야 하며, 차트가 이 요구 사항을 검증합니다.

이미지를 미러링해도 Engine의 LangSmith Intelligence 이그레스 요구 사항은 없어지지 않으므로 완전한 에어갭 설치에서는 Engine을 실행할 수 없습니다. [Engine용 LangSmith Intelligence](self-host-egress.md#langsmith-intelligence-for-engine)를 참고하세요.

## Fleet용 추가 이미지

Fleet을 사용하면 LangGraph 오퍼레이터가 각 배포에 대해 Redis와 PostgreSQL(pgvector) 파드를 동적으로 만듭니다. 이 파드는 별도의 구성이 필요한 오퍼레이터 템플릿에 정의된 이미지를 사용합니다.

다음 추가 이미지를 미러링해야 합니다.

- `docker.io/redis:7`
- `docker.io/pgvector/pgvector:pg15`

그런 다음 `values.yaml`에서 미러링된 이미지를 사용하도록 오퍼레이터 템플릿을 재정의하세요.

```yaml
operator:
  templates:
    redis: |
      apiVersion: apps/v1
      kind: Deployment
      metadata:
        name: ${service_name}
        namespace: ${namespace}
      spec:
        replicas: 1
        selector:
          matchLabels:
            app: ${service_name}
        template:
          metadata:
            labels:
              app: ${service_name}
          spec:
            enableServiceLinks: false
            containers:
            - name: redis
              image: (your-registry)/redis:7
              ports:
              - containerPort: 6379
                name: redis
              livenessProbe:
                exec:
                  command:
                  - redis-cli
                  - ping
                initialDelaySeconds: 30
                periodSeconds: 10
              readinessProbe:
                tcpSocket:
                  port: 6379
                initialDelaySeconds: 10
                periodSeconds: 5
    db: |
      apiVersion: apps/v1
      kind: StatefulSet
      metadata:
        name: ${service_name}
      spec:
        serviceName: ${service_name}
        selector:
          matchLabels:
            app: ${service_name}
        persistentVolumeClaimRetentionPolicy:
          whenDeleted: Delete
          whenScaled: Retain
        template:
          metadata:
            labels:
              app: ${service_name}
          spec:
            containers:
            - name: postgres
              image: (your-registry)/pgvector/pgvector:pg15
              ports:
              - containerPort: 5432
              command: ["docker-entrypoint.sh"]
              args:
                - postgres
                - -c
                - max_connections=${max_connections}
              env:
              - name: PGDATA
                value: /var/lib/postgresql/data/pgdata
              volumeMounts:
              - name: postgres-data
                mountPath: /var/lib/postgresql/data
            enableServiceLinks: false
        volumeClaimTemplates:
        - metadata:
            name: postgres-data
          spec:
            accessModes: ["ReadWriteOnce"]
            resources:
              requests:
                storage: "${storage_gi}Gi"
```

`(your-registry)`를 레지스트리 URL로 바꾸세요. 템플릿 변수(`${service_name}`, `${namespace}`, `${max_connections}`, `${storage_gi}`)는 런타임에 오퍼레이터가 대체하므로 그대로 두어야 합니다.

구성하고 나면 LangSmith 설치를 업데이트해야 합니다. 업그레이드 가이드인 [LangSmith 업그레이드하기](self-host-upgrades.md)를 따르세요. 업그레이드에 성공하면 LangSmith 인스턴스가 Docker 레지스트리의 미러링된 이미지를 사용합니다.

## Agent Server 빌드용 추가 이미지

[LangGraph CLI](cli.md)는 공개 기본 이미지 위에 각 Agent Server 이미지를 빌드합니다. 빌드 머신이 Docker Hub에 연결할 수 없다면 기본 이미지를 미러링하고 `langgraph.json`의 `base_image`가 미러를 가리키게 하세요. 나머지 빌드 설정은 [제한된 네트워크에서 빌드 머신 설정하기](https://docs.langchain.com/langsmith/self-host-restricted-network-build)를 참고하세요.

기본 이미지 저장소는 프로젝트 언어에 따라 다릅니다.

- **Python**: `langchain/langgraph-api`
- **JavaScript**: `langchain/langgraphjs-api`

CLI는 `langgraph.json`에서 태그를 선택하므로 구성과 일치하는 태그를 미러링하세요.

| `langgraph.json` 설정 | Python 태그 | JavaScript 태그 |
|---------------------------|------------|----------------|
| `python_version` 또는 `node_version`만 | `3.12` | `20` |
| `api_version` 사용 | `0.8.1-py3.12` | `0.8.1-node20` |
| `image_distro` 사용 | `-wolfi` 또는 `-bookworm`을 붙입니다. 예: `3.12-wolfi` | `-wolfi` 또는 `-bookworm`을 붙입니다. 예: `20-wolfi` |

기본 이미지를 미러링하려면 다음과 같이 하세요.

```bash
docker pull langchain/langgraph-api:3.12
docker tag langchain/langgraph-api:3.12 <your-registry>/langchain/langgraph-api:3.12
docker push <your-registry>/langchain/langgraph-api:3.12
```

그런 다음 `base_image`를 태그 없이 미러링된 저장소로 설정하세요.

```json
{
  "base_image": "<your-registry>/langchain/langgraph-api"
}
```

- CLI가 태그를 직접 붙이므로 태그가 포함된 `base_image` 값은 잘못된 이미지 참조를 만듭니다.
- `api_version`을 `0.8.1` 같은 정확한 버전으로 설정하세요. 버전 범위를 사용하면 CLI가 이를 해석하기 위해 빌드 시점에 pypi.org를 쿼리합니다. 또한 `base_image`의 레지스트리에 포트가 포함되어 있으면 CLI가 포트의 콜론을 태그로 읽으므로 범위가 `Compatible api_version ranges cannot be used with a tagged base_image`와 함께 실패합니다.

## 이미지 서명 확인하기

!!! note

    이미지 서명은 **v15부터**(LangSmith 앱 버전 `0.15.x` 이상) 사용할 수 있습니다. `v14-stable` 이하 채널의 이전 릴리스는 서명되어 있지 않으므로 아래 단계로 확인할 수 없습니다.

`docker.io/langchain/*`의 안정 채널 LangSmith 이미지는 릴리스 시점에 릴리스 워크플로에서 키 없는 [Sigstore/Cosign](https://docs.sigstore.dev/cosign/signing/overview/)으로 서명됩니다. 서명 ID는 특정 GitHub Actions 워크플로, 실행, 커밋에 결합되므로, 서명은 이미지가 진본이며 `langchain-ai/langchainplus`에서 실행된 안정 브랜치 릴리스 파이프라인이 이미지를 만들었음을 증명합니다. 이미지를 가져오거나 미러링하기 전에 서명을 확인할 수 있고, 미러링한 뒤에 다시 확인해 미러링한 다이제스트가 서명된 것과 일치하는지 확인할 수 있습니다.

`cosign`을 설치한 다음([설치 가이드](https://docs.sigstore.dev/cosign/system_config/installation/)) 원하는 태그를 확인하세요.

```bash
cosign verify \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  --certificate-identity-regexp 'https://github\.com/langchain-ai/langchainplus/\.github/workflows/release_self_hosted_on_version_bump\.yaml@refs/heads/(v[0-9]+-stable|langsmith/stable-0\.[0-9]+)' \
  docker.io/langchain/langsmith-backend:<tag>
```

확인에 성공하면 다음이 확인됩니다.

- 서명의 cosign 클레임이 유효합니다.
- 인증서가 Sigstore 루트로 연결되며 [Rekor](https://docs.sigstore.dev/rekor/overview/) 투명성 로그에 기록되어 있습니다.
- 서명 인증서가 GitHub Actions OIDC를 통해 안정 브랜치 릴리스 워크플로에 발급되었습니다.

서명된 다른 이미지를 확인하려면 같은 명령에서 저장소를 `langsmith-frontend`, `langsmith-ace-backend`, `langsmith-insights-engine`, `langsmith-polly`, `agent-builder-deep-agent`, `sandbox-host` 중 하나로 바꾸세요. `sandbox-host`를 제외한 모든 서명된 이미지에는 서명된 `-fips` 변형도 있습니다.

0.16.21 이전 버전에서는 릴리스가 `langsmith-go-backend`, `langsmith-playground`, `hosted-langserve-backend`, `agent-builder-tool-server`, `agent-builder-trigger-server`와 그 `-fips` 변형에도 서명합니다.

### 특정 릴리스로 고정하기

단일 안정 브랜치나 특정 커밋으로 고정하는 것처럼 더 엄격하게 확인하려면 정규식을 빼고 정확한 인증서 ID를 제공하세요. 각 서명의 인증서에는 워크플로 실행 ID와 커밋 SHA도 Subject Alternative Name 확장으로 담겨 있으므로 특정 릴리스로 제한할 수 있습니다.

```bash
cosign verify \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  --certificate-identity 'https://github.com/langchain-ai/langchainplus/.github/workflows/release_self_hosted_on_version_bump.yaml@refs/heads/v15-stable' \
  docker.io/langchain/langsmith-backend:0.15.9
```

0.18부터 릴리스 워크플로는 `langsmith/stable-0.<minor>` 브랜치에서 실행되므로 0.18 이미지의 ID는 `@refs/heads/langsmith/stable-0.18`로 끝납니다.

인증서의 클레임(워크플로 실행, 커밋, 러너)을 살펴보려면 증명을 다운로드하고 포함된 인증서를 디코딩하세요.

```bash
cosign download attestation docker.io/langchain/langsmith-backend:<tag>
```

### SBOM 증명 확인하기

릴리스된 이미지에는 서명된 CycloneDX 소프트웨어 자재 명세서(SBOM) 증명도 이미지 인덱스의 아키텍처마다 하나씩 포함됩니다.

아키텍처별 SBOM은 다중 아키텍처 인덱스 다이제스트에도 첨부되므로 태그만으로 직접 확인할 수 있습니다.

```bash
cosign verify-attestation \
  --type cyclonedx \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  --certificate-identity-regexp 'https://github\.com/langchain-ai/langchainplus/\.github/workflows/release_self_hosted_on_version_bump\.yaml@refs/heads/(v[0-9]+-stable|langsmith/stable-0\.[0-9]+)' \
  docker.io/langchain/langsmith-backend:<tag>
```

이 명령은 아키텍처마다 확인된 문(statement)을 하나씩 반환합니다. 확인에 성공하면 이미지 서명과 같은 보장을 제공합니다. 즉, 증명이 안정 브랜치 릴리스 워크플로에서 생성되었고 그 클레임이 [Rekor](https://docs.sigstore.dev/rekor/overview/) 투명성 로그에 기록되어 있습니다.

### SBOM 가져오기

SBOM을 취약점 스캐너나 SBOM 관리 도구에 제공하려면 확인된 CycloneDX 문서를 파일로 추출하세요. 인덱스에는 아키텍처마다 문이 하나씩 있으므로, 아키텍처마다 하나씩이 아니라 CycloneDX 문서 하나를 얻으려면 먼저 단일 아키텍처의 하위 다이제스트를 확인하세요.

태그의 아키텍처별 다이제스트를 나열합니다.

```bash
docker buildx imagetools inspect --raw docker.io/langchain/langsmith-backend:<tag> \
  | jq -r '.manifests[] | select(.platform.os == "linux") | .digest + "  " + .platform.architecture'
```

그런 다음 해당 다이제스트를 확인하고 디코딩된 predicate를 파일에 저장합니다. predicate는 이미지의 모든 패키지를 나열하는 표준 CycloneDX 문서입니다.

```bash
cosign verify-attestation \
  --type cyclonedx \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  --certificate-identity-regexp 'https://github\.com/langchain-ai/langchainplus/\.github/workflows/release_self_hosted_on_version_bump\.yaml@refs/heads/(v[0-9]+-stable|langsmith/stable-0\.[0-9]+)' \
  docker.io/langchain/langsmith-backend@<digest> \
  | jq -r '.payload' | base64 -d | jq '.predicate' > langsmith-backend.cdx.json
```

결과로 얻은 `langsmith-backend.cdx.json`을 [Grype](https://github.com/anchore/grype)(`grype sbom:langsmith-backend.cdx.json`)나 [Trivy](https://trivy.dev/)(`trivy sbom langsmith-backend.cdx.json`) 같은 스캐너에 직접 전달할 수 있습니다.

!!! note

    `cosign download attestation` 대신 `cosign verify-attestation`으로 SBOM을 추출하면 서명과 서명 ID가 확인된 SBOM만 사용하게 됩니다.
