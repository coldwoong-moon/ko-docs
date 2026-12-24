<!-- 원문: https://docs.langchain.com/langsmith/kubernetes | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Kubernetes에 LangSmith 셀프 호스팅하기

Helm을 사용해 Insights와 Engine chat을 포함한 셀프 호스팅 LangSmith와 그 의존성을 Kubernetes 클러스터에 설치합니다.

!!! info

    셀프 호스팅 LangSmith는 LangChain의 가장 크고 보안에 가장 민감한 고객을 위해 설계된 Enterprise 요금제의 추가 기능입니다. 자세한 내용은 [요금](https://www.langchain.com/pricing)을 참고하세요. 자체 환경에서 LangSmith를 시험해 볼 라이선스 키가 필요하면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

이 가이드는 Kubernetes 클러스터에 LangSmith를 설정하는 방법을 설명합니다. Helm을 사용해 LangSmith와 그 의존성을 설치합니다.

이 가이드를 완료하면 다음을 갖추게 됩니다.

- **LangSmith UI와 API**: 관측 가능성, 추적, 평가, Insights, [Engine chat](https://docs.langchain.com/langsmith/ask-engine).
- **백엔드 서비스**: 큐, 플레이그라운드, ACE.
- **데이터 저장소**: PostgreSQL, Redis, ClickHouse, Blob 스토리지.

LangSmith는 표준을 준수하는 모든 Kubernetes 클러스터에서 실행됩니다. 다음 배포판에서 테스트되었습니다.

- Google Kubernetes Engine(GKE)
- Amazon Elastic Kubernetes Service(EKS)
- Azure Kubernetes Service(AKS)
- OpenShift 4.14 이상
- Minikube와 Kind(개발용)

!!! tip

    **IaC(infrastructure as code)를 선호하나요?** [Terraform으로 배포하기](self-host-terraform.md)는 AWS, Azure, GCP의 클러스터 프로비저닝, 시크릿 연결, Helm 릴리스를 하나의 워크플로로 묶습니다. 이 가이드는 이미 관리하고 있는 표준 준수 클러스터에 Helm만으로 설치하는 경로를 다룹니다.

## 사전 준비 {#prerequisites}

Kubernetes에 LangSmith를 셀프 호스팅하려면 설치하기 전에 다음을 준비하세요.

### 도구

- **kubectl**: Kubernetes 클러스터에 접근합니다.
- **Helm**: LangSmith 차트를 설치하는 패키지 관리자입니다. 설치하려면 [Helm 문서](https://helm.sh/docs/intro/install/)를 참고하세요.
- **OpenSSL**: 필요한 모든 키와 시크릿을 생성합니다.

### 키와 시크릿 {#keys-and-secrets}

- **LangSmith 라이선스 키**: LangChain 담당자에게 받으세요. 자세한 내용은 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.
- **API 키 솔트**와 **JWT 시크릿**: 임의의 문자열입니다. LangSmith는 솔트로 저장된 API 키를 해시하고, JWT 시크릿으로 기본 인증용 토큰에 서명합니다. 각각 별도의 값을 생성하세요.

    ```bash
    openssl rand -base64 32
    ```

- **Insights와 Engine chat 암호화 키**: Insights와 Engine chat(이전 이름은 LangSmith Chat과 Polly)은 Helm 차트 버전 0.15.1 이상에서 기본으로 활성화됩니다. 각각 설치할 때 Fernet 암호화 키가 필요합니다. Fernet 키는 URL에 안전한 base64로 인코딩한 임의의 32바이트입니다. 기능마다 별도의 키를 생성하세요.

    ```bash
    openssl rand -base64 32 | tr '+/' '-_'
    ```

!!! tip

    위 명령을 하나씩 실행하는 대신 네 값을 한 번에 생성할 수 있습니다. 다음 명령은 Helm 값 형식으로 값을 출력합니다. [Helm 차트를 구성](#configure-your-helm-charts)할 때 각 값을 해당 키에 복사하세요.

    ```bash
    printf \
      "config:\n  apiKeySalt: \"%s\"\n  basicAuth:\n    jwtSecret: \"%s\"\ninsights:\n  encryptionKey: \"%s\"\npolly:\n  encryptionKey: \"%s\"\n" \
      "$(openssl rand -base64 32)" \
      "$(openssl rand -base64 32)" \
      "$(openssl rand -base64 32 | tr '+/' '-_')" \
      "$(openssl rand -base64 32 | tr '+/' '-_')"
    ```

### Kubernetes 클러스터

`kubectl`로 접근할 수 있는 동작 중인 Kubernetes 클러스터가 필요합니다. 클러스터에는 다음과 같은 최소 리소스가 필요합니다.

1. 권장: 사용 가능한 vCPU 16개와 메모리 64GB 이상.

    * 조직의 규모와 사용량에 따라 각 서비스의 리소스 요청과 제한을 조정해야 할 수 있습니다. 권장 사항은 [셀프 호스팅 확장 가이드](https://docs.langchain.com/langsmith/self-host-scale)를 참고하세요.
    * 클러스터 오토스케일러를 사용해 리소스 사용량에 따라 노드를 늘리고 줄이세요.
    * 오토스케일링을 켤 수 있도록 메트릭 서버를 설정하세요.
    * ClickHouse를 클러스터 안에서 실행하면, ClickHouse가 기본으로 이만큼의 리소스를 요청하므로 **할당 가능한** vCPU 4개와 메모리 16GB 이상을 갖춘 노드가 있어야 합니다.

2. 클러스터에서 사용할 수 있는 유효한 동적 PV 프로비저너 또는 PV(데이터 저장소를 클러스터 안에서 실행할 때만 필요).

    * 영속성을 활성화하기 위해 LangSmith는 클러스터 안에서 실행되는 모든 데이터 저장소에 볼륨을 프로비저닝하려고 합니다.
    * 클러스터에서 PV를 사용한다면 프로덕션 환경에서는 백업을 설정하세요.
    * **성능을 높이려면 SSD 기반 스토리지 클래스를 사용하세요. LangChain은 7000 IOPS와 1000 MiB/s 처리량을 권장합니다.**
    * EKS에서는 동적 프로비저닝을 위해 `ebs-csi-driver`를 설치하고 구성해야 할 수 있습니다. 자세한 내용은 [EBS CSI Driver 문서](https://docs.aws.amazon.com/eks/latest/userguide/ebs-csi.html)를 참고하세요.

    확인하려면 다음을 실행하세요.

    ```bash
    kubectl get storageclass
    ```

    출력에는 동적 프로비저닝을 지원하는 프로비저너를 가진 스토리지 클래스가 하나 이상 표시되어야 합니다. 예를 들면 다음과 같습니다.

    ```text
    NAME            PROVISIONER                 RECLAIMPOLICY   VOLUMEBINDINGMODE      ALLOWVOLUMEEXPANSION   AGE
    gp2 (default)   ebs.csi.eks.amazonaws.com   Delete          WaitForFirstConsumer   true                   161d
    ```

    !!! note

        볼륨 확장을 지원하는 스토리지 클래스를 사용하세요. 트레이스에는 많은 디스크 공간이 필요할 수 있으며, 시간이 지나면서 볼륨 크기를 조정해야 할 수 있습니다.

    스토리지 클래스에 대한 자세한 내용은 [Kubernetes 문서](https://kubernetes.io/docs/concepts/storage/storage-classes/)를 참고하세요.

!!! note

    0.14.0부터 LangSmith 서비스는 기본적으로 IPv4와 IPv6 모두에서 수신 대기합니다. IPv4 전용, IPv6 전용, 듀얼 스택 클러스터에 추가 구성이 필요하지 않습니다.

### 네트워크 접근

- **라이선스 확인**: 오프라인(에어갭) 모드로 실행하지 않는 한, LangSmith에는 라이선스 확인과 사용량 보고를 위해 `https://beacon.langchain.com`으로의 이그레스가 필요합니다. 자세한 내용은 [이그레스](https://docs.langchain.com/langsmith/self-host-egress)를 참고하세요.
- **모델 제공자 접근**: Insights와 Engine chat에는 [제공자 자격 증명과 모델 구성](https://docs.langchain.com/langsmith/model-configurations)이 필요합니다. 클러스터가 인터넷에 접근할 수 없다면 설치하기 전에 어떤 모델 제공자 엔드포인트에 접근할 수 있는지 확인하세요.
- **컨테이너 이미지와 차트**: 클러스터가 공용 레지스트리에 접근할 수 없다면 [LangSmith 이미지를 미러링](https://docs.langchain.com/langsmith/self-host-mirroring-images)해 자체 레지스트리에 두고 로컬 차트로 설치하세요.

### 데이터 저장소

LangSmith는 PostgreSQL 데이터베이스, Redis 캐시, ClickHouse 데이터베이스, 그리고 트레이스를 저장하는 Blob 스토리지를 사용합니다. 기본적으로 이러한 서비스는 Kubernetes 클러스터 안에 설치되며, Blob 스토리지로는 RustFS를 사용합니다. 프로덕션에서는 대신 외부 데이터 저장소를 사용하세요. PostgreSQL과 Redis에는 클라우드 제공자의 관리형 서비스가 가장 좋은 옵션입니다.

자세한 내용은 외부 서비스에 대한 다음 설정 가이드를 참고하세요.

- [PostgreSQL](self-host-external-postgres.md)
- [Redis](self-host-external-redis.md)
- [ClickHouse](self-host-external-clickhouse.md)
- [Blob 스토리지](https://docs.langchain.com/langsmith/self-host-blob-storage)

각 데이터 저장소의 최소 지원 버전은 [셀프 호스팅 의존성의 최소 버전](self-host-dependency-versions.md)을 참고하세요. [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)는 기본 설치 후에 활성화할 수 있는 선택적 데이터 저장소입니다. 이 가이드에는 필요하지 않습니다.

## Helm 차트 구성하기 {#configure-your-helm-charts}

1. `langsmith_config.yaml`이라는 새 파일을 만듭니다. 설치에 필요한 옵션만 설정하세요.

    * Kubernetes나 Helm이 처음이라면 [LangSmith Helm 차트 예시](https://github.com/langchain-ai/helm/tree/main/charts/langsmith/examples) 중 하나로 시작하세요.
    * 구성 옵션의 전체 목록은 [LangSmith Helm 차트 `values.yaml`](https://github.com/langchain-ai/helm/tree/main/charts/langsmith/values.yaml)을 참고하세요.

    !!! warning

        `langsmith_config.yaml`에서는 필요한 설정만 재정의하세요. `values.yaml` 전체를 복사하지 마세요. 구성을 최소한으로 유지하면 Helm 차트의 새 기본값과 업그레이드를 계속 이어받을 수 있습니다.

    !!! tip

        클러스터가 비루트 또는 읽기 전용 컨테이너 정책을 적용한다면 [읽기 전용 Helm 구성 예시](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/examples/read_only_config.yaml)로 시작하세요. LangSmith 컨테이너에는 루트 권한이 필요하지 않습니다. 이 예시는 `runAsNonRoot`, 서비스 UID와 GID, `fsGroup`, `RuntimeDefault` seccomp 프로필, 제거된 권한(capabilities), 비활성화된 권한 상승, 그리고 임시 스토리지가 필요한 서비스를 위한 쓰기 가능한 `emptyDir` 마운트를 설정하는 방법을 보여 줍니다.

2. [사전 준비](#keys-and-secrets)의 키와 시크릿으로 다음 최소 구성 옵션을 설정합니다(기본 인증 사용).

    !!! warning

        `apiKeySalt`는 한 번만 설정하고 변경하지 마세요. LangSmith는 이 값으로 모든 API 키를 해시하고, 워크스페이스 시크릿을 암호화하는 키도 이 값에서 파생합니다. 변경하면 기존 API 키가 모두 무효화되므로 모든 사용자가 키를 다시 생성해야 합니다. 저장된 워크스페이스 시크릿도 읽을 수 없게 됩니다. 자세한 내용은 [설치에 기존 시크릿 사용하기](self-host-using-an-existing-secret.md)를 참고하세요.

    ```yaml
    config:
      langsmithLicenseKey: "<your license key>"
      apiKeySalt: "<your api key salt>"
      authType: mixed
      basicAuth:
        enabled: true
        initialOrgAdminEmail: "admin@example.com" # Change this to your admin email address
        initialOrgAdminPassword: "secure-password" # Must be at least 12 characters long and have at least one lowercase, uppercase, and symbol
        jwtSecret: "<your jwt secret>" # A random string of characters used to sign JWT tokens for basic auth.

    insights:
      enabled: true # Enabled by default; key required
      encryptionKey: "<insights-encryption-key>"

    polly:
      enabled: true # Enabled by default; key required
      encryptionKey: "<polly-encryption-key>"
    ```

    키를 기존 Secret에 저장하거나 Insights 또는 Engine chat을 비활성화하려면 [Insights와 Engine chat 구성하기](self-host-insights-chat.md)를 참고하세요.

    !!! note

        나중에 `config.langsmithLicenseKey`를 새 키 값으로 교체한다면 먼저 `config.apiKeySalt`가 설정되어 있는지 확인하세요. 셀프 호스팅 컨트롤 플레인이 관리하는 기존 Agent Server는 이전 키를 계속 유지합니다. 업그레이드한 뒤 기존 Agent Server마다 새 리비전을 만드세요. [교체한 라이선스 키 전파하기](deploy-with-control-plane.md)를 참고하세요.

3. 외부 데이터 저장소를 사용한다면 연결 정보를 추가합니다.

### 서명 JWKS 구성하기

셀프 호스팅 LangSmith는 Ed25519 JSON Web Key Set(JWKS)을 사용해 OAuth 인가 서버와 LLM 인증 프록시의 토큰에 서명합니다. 이 키를 구성하면 `langsmith auth login`과 원격 MCP 인증을 포함한 셀프 호스팅 OAuth 로그인이 활성화되고, LangSmith가 LLM 인증 프록시로 보내는 요청에 서명할 수 있습니다.

JWKS에는 개인 키가 들어 있습니다. Kubernetes Secret에 저장하고 업그레이드해도 그대로 유지하세요. LangSmith는 공개 키를 파생해 `/.well-known/jwks.json`에서 제공하므로, LLM 인증 프록시 같은 클라이언트는 개인 키를 받지 않고도 토큰을 검증할 수 있습니다.

!!! note

    이 절의 Helm 구성에는 LangSmith 차트 버전 0.16.0 이상이 필요합니다.

[step CLI](https://smallstep.com/docs/step-cli/installation/)나 내부 키 관리 절차로 Ed25519 키를 생성하세요. RSA 키는 거부됩니다.

```shell
TMPDIR_KEYS="$(mktemp -d)"
step crypto jwk create "$TMPDIR_KEYS/pub.json" "$TMPDIR_KEYS/priv.json" \
  --kty OKP --crv Ed25519 --no-password --insecure
SIGNING_JWKS=$(jq -c '{keys: [.]}' "$TMPDIR_KEYS/priv.json")
```

`step crypto jwk create`는 `use`를 `sig`로, `alg`를 `EdDSA`로, `kid`를 키의 지문으로 설정합니다. 다른 방법으로 키를 생성한다면 첫 번째 키에 비어 있지 않은 `kid`를 지정하세요. [샌드박스 서비스 URL](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#optional-enable-service-urls)에 필요합니다.

다음 저장 옵션 중 하나를 고르세요.

- **차트가 관리하는 Secret**: LangSmith `langsmith_config.yaml`에 `config.signingJwks`를 설정합니다. 차트는 자신이 관리하는 Kubernetes Secret에 값을 저장합니다.

    ```yaml
    config:
      signingJwks: |
        {"keys":[...]}
    ```

- **기존 Secret**: 설치에서 이미 `config.existingSecretName`을 사용한다면, 생성한 JWKS를 정확히 `langsmith_signing_jwks`라는 키로 그 Secret에 추가합니다.

    ```yaml
    # Add this key to the existing chart-wide Kubernetes Secret.
    stringData:
      langsmith_signing_jwks: |
        {"keys":[...]}
    ```

    ```yaml
    config:
      existingSecretName: "langsmith-secrets"
    ```

    `config.existingSecretName`은 LangSmith 설치 전체에서 차트가 관리하는 Secret을 대체합니다. JWKS만 들어 있는 Secret을 가리키게 하지 마세요. `langsmith_license_key`와 `api_key_salt`를 포함한 기존 키를 모두 유지하세요. 전체 Secret 구조는 [설치에 기존 Secret 사용하기](self-host-using-an-existing-secret.md)를 참고하세요.

!!! warning

    차트 버전 0.16.0부터 차트가 `LANGSMITH_SIGNING_JWKS`를 소유합니다. 이전 차트 버전에서 업그레이드할 때는 `commonEnv`와 `platformBackend.deployment.extraEnv`에서 이 환경 변수를 제거하세요. 그곳에 설정하면 환경 변수 중복 오류가 발생합니다. 이전에 `langsmith-signing-jwks` 같은 별도의 Secret에서 로드했다면 값을 차트 구성으로 옮기고 그 참조를 제거하세요. 대신 `config.signingJwks`나 `config.existingSecretName`의 `langsmith_signing_jwks` 키로 구성하세요.

JWKS를 구성한 뒤 Helm 릴리스를 적용하세요. Helm 값을 변경하지 않고 외부에서 관리하는 Secret을 업데이트했다면, 새 환경 변수를 로드하도록 platform-backend 파드를 다시 시작하세요.

구성을 확인하려면 LangSmith 설치에 공개 JWKS를 요청하세요.

```bash
curl https://<your-langsmith-host>/.well-known/jwks.json
```

응답에는 공개 검증 키가 들어 있으며 비공개 `d` 필드는 포함되지 않습니다.

## Kubernetes에 배포하기

1. Kubernetes 클러스터에 연결할 수 있는지 확인합니다. 빈 네임스페이스에 설치하세요.

    1. `kubectl get pods`를 실행합니다

        출력은 다음과 비슷합니다.

        ```text
          langsmith-eks-2vauP7wf 21:07:46 No resources found in default namespace.
        ```

    !!! note

        기본 네임스페이스가 아닌 네임스페이스를 사용한다면 `helm`과 `kubectl` 명령에 `-n <namespace>` 플래그로 네임스페이스를 지정하세요.

2. LangChain Helm 저장소가 추가되어 있는지 확인합니다(로컬 차트를 사용한다면 이 단계를 건너뛰세요).

    ```bash
    helm repo add langchain https://langchain-ai.github.io/helm
    ```

3. 차트의 최신 버전을 찾습니다. 사용 가능한 버전은 [Helm 차트 저장소](https://github.com/langchain-ai/helm/releases)에서 찾을 수 있습니다.

    * LangChain은 최신 버전 사용을 권장합니다.
    * `helm search repo langchain/langsmith --versions`를 실행해 사용 가능한 버전을 볼 수도 있습니다. 출력은 다음과 비슷합니다.

    ```text
     langchain/langsmith              	0.13.0      	0.13.1    	Helm chart to deploy the langsmith application ...
     langchain/langsmith              	0.12.34      	0.12.73    	Helm chart to deploy the langsmith application ...
     langchain/langsmith              	0.12.33      	0.12.72    	Helm chart to deploy the langsmith application ...
     langchain/langsmith              	0.12.32      	0.12.70    	Helm chart to deploy the langsmith application ...
     langchain/langsmith              	0.12.31      	0.12.69    	Helm chart to deploy the langsmith application ...
    ```

4. `helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug`를 실행합니다

    * `<namespace>`를 LangSmith를 배포할 네임스페이스로 바꾸세요.
    * `<version>`을 이전 단계에서 찾은, 설치할 LangSmith 버전으로 바꾸세요. 대부분의 사용자는 사용 가능한 최신 버전을 설치하는 것이 좋습니다.

    !!! note

        최신 안정 차트는 v17 계열(`0.17.x`)입니다. v16 계열용으로 작성한 값은 v17에서 렌더링에 실패할 수 있습니다. 새로 설치하지 않고 기존 v16 설치를 업그레이드한다면 먼저 [v16에서 v17로 업그레이드하기](self-host-upgrades.md#upgrade-from-v16-to-v17)를 따르세요.

    !!! note

        `-n <namespace>`로 지정한 네임스페이스는 이 명령을 실행하기 전에 이미 존재해야 합니다. 존재하지 않으면 먼저 `kubectl create namespace <namespace>`로 만들거나 위의 helm 명령에 `--create-namespace` 플래그를 추가하세요.

    `helm install` 명령이 성공적으로 끝나면 다음과 비슷한 출력이 표시됩니다.

    ```text
    NAME: langsmith
    LAST DEPLOYED: Fri Sep 17 21:08:47 2021
    NAMESPACE: langsmith
    STATUS: deployed
    REVISION: 1
    TEST SUITE: None
    ```

    여러 Kubernetes 리소스를 만들고 데이터베이스와 기타 서비스를 초기화하는 여러 작업을 실행하므로 완료하는 데 몇 분 걸릴 수 있습니다.

5. `kubectl get pods`를 실행합니다. 이제 출력은 다음과 비슷합니다(정확한 파드 이름은 사용한 버전과 구성에 따라 다를 수 있습니다).

    ```text
     langsmith-ace-backend-98fbd468c-x9gjl         1/1     Running   0
     langsmith-backend-84999bbcb7-dfhml            1/1     Running   0
     langsmith-clickhouse-0                        1/1     Running   0
     langsmith-frontend-79bdcbccc6-r7pt7           1/1     Running   0
     langsmith-ingest-queue-cbb67748-8rl8x         1/1     Running   0
     langsmith-platform-backend-586bd9d97c-2g5mv   1/1     Running   0
     langsmith-playground-859d44b46c-fjqjh         1/1     Running   0
     langsmith-postgres-0                          1/1     Running   0
     langsmith-queue-7bd6cb8b9b-bmvxm              1/1     Running   0
     langsmith-redis-0                             1/1     Running   0
    ```

## 배포 검증하기

1. `kubectl get services`를 실행합니다

    출력은 다음과 비슷합니다.

    ```text
     NAME                         TYPE           CLUSTER-IP       EXTERNAL-IP                                                                   PORT(S)                      AGE
     langsmith-ace-backend        ClusterIP      172.20.92.210    <none>                                                                        1987/TCP                     1m
     langsmith-backend            ClusterIP      172.20.156.146   <none>                                                                        1984/TCP                     1m
     langsmith-clickhouse         ClusterIP      172.20.250.160   <none>                                                                        8123/TCP,9000/TCP,9363/TCP   1m
     langsmith-frontend           LoadBalancer   172.20.18.173    <external-ip>                                                                 80:30879/TCP,443:31364/TCP   1m
     langsmith-platform-backend   ClusterIP      172.20.95.187    <none>                                                                        1986/TCP                     1m
     langsmith-playground         ClusterIP      172.20.142.121   <none>                                                                        1988/TCP                     1m
     langsmith-postgres           ClusterIP      172.20.226.128   <none>                                                                        5432/TCP                     1m
     langsmith-redis              ClusterIP      172.20.57.248    <none>                                                                        6379/TCP                     1m
    ```

2. `langsmith-frontend` 서비스의 외부 IP로 curl을 실행합니다.

    ```bash
    curl <external ip>/api/tenants
    ```

    예상 출력은 다음과 같습니다.

    ```json
    [{"id":"00000000-0000-0000-0000-000000000000","has_waitlist_access":true,"created_at":"2023-09-13T18:25:10.488407","display_name":"Personal","config":{"is_personal":true,"max_identities":1},"tenant_handle":"default"}]
    ```

3. 브라우저에서 `langsmith-frontend` 서비스의 외부 IP에 접속합니다.

    LangSmith UI가 표시되고 동작해야 합니다.

    ![Langsmith UI](../../langsmith/img/langsmith-ui.png.webp)

## 다음 단계

이 가이드를 완료하면 LangSmith 인스턴스가 실행되고 있지만 아직 완전히 구성되지 않았을 수 있습니다.

1. `langsmith_config.yaml`에 설정한 관리자 이메일 주소와 비밀번호로 로그인합니다.
2. Insights와 Engine chat의 모델 접근을 구성합니다. [모델 접근 구성하기](self-host-insights-chat.md#configure-model-access)를 참고하세요.
3. 에이전트가 이 인스턴스를 가리키게 하고 추적을 시작합니다. [셀프 호스팅 인스턴스와 상호 작용하기](self-host-usage.md)를 참고하세요.
4. 인프라 관리자와 협력해 다음을 수행합니다.

    * 더 쉽게 접근할 수 있도록 LangSmith 인스턴스의 DNS를 설정합니다.
    * LangSmith로 보내는 트레이스가 전송 중에 암호화되도록 SSL을 구성합니다.
    * LangSmith 인스턴스를 보호하도록 [싱글 사인온](https://docs.langchain.com/langsmith/self-host-sso)을 구성합니다.
    * 큰 파일을 저장할 [Blob 스토리지](https://docs.langchain.com/langsmith/self-host-blob-storage)를 설정합니다.

5. 선택 사항: Sandboxes, Engine, Fleet 또는 Agent Server 호스팅을 추가합니다. [셀프 호스팅 추가 기능 구성하기](https://docs.langchain.com/langsmith/self-host-additional-features)에서 사용 사례에 필요한 설정 가이드만 따르세요.
6. 선택 사항: 상태, 진단, 사전 점검, 알림을 위한 클러스터 내부 콘솔인 [Mission Control](https://docs.langchain.com/langsmith/self-hosted-mission-control)로 인스턴스를 모니터링합니다. 콘솔에서 이 인스턴스를 업그레이드하고 라이선스 키를 변경하는 일도 하려면 [관리 모드](https://docs.langchain.com/langsmith/self-hosted-mission-control#manage-existing-langsmith)로 설치하고 [배포 권한을 켜세요](https://docs.langchain.com/langsmith/self-hosted-mission-control#turn-on-deploy-permissions). Mission Control에 클러스터 쓰기 권한을 주지 않고 인스턴스를 지켜보려면 [관측 가능성 모드](https://docs.langchain.com/langsmith/self-hosted-mission-control#watch-langsmith-in-observability-mode)를 사용하세요.
