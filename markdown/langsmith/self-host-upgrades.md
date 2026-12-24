<!-- 원문: https://docs.langchain.com/langsmith/self-host-upgrades | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 설치 업그레이드하기

셀프 호스팅 LangSmith 설치를 새 Helm 차트 버전으로 업그레이드합니다.

!!! warning

    업그레이드는 데이터베이스 마이그레이션을 실행하고 LangSmith 서비스를 다시 시작할 수 있습니다. 이 시간 동안 UI와 API를 사용하지 못할 수 있으며, API에 접근할 수 없는 동안 애플리케이션이 보낸 트레이스가 삭제될 수 있습니다. 업그레이드하기 전에 유지보수 시간을 잡고 LangSmith 인스턴스 사용자에게 알리세요. 마이그레이션과 재시작을 모두 포함할 수 있도록 시간을 잡으세요.

    업그레이드 마이그레이션과 기타 변경 사항이 이전 버전과 호환되지 않을 수 있으므로 다운그레이드와 롤백은 지원되지 않습니다. 업그레이드가 실패하면 [지원 포털](https://support.langchain.com)을 통해 기술 지원팀에 문의하세요.

v0.18로 업그레이드하면 기존 추적 프로젝트가 에이전트와 환경으로 이전되고, SCIM과 SSO Groups Sync가 사용자 지정 역할을 결정하는 방식이 바뀝니다. 업그레이드하기 전에 [LangSmith v0.18에서 달라지는 점](self-host-agent-migration.md)과 [v17에서 v18로 업그레이드하기](#upgrade-from-v17-to-v18)를 읽으세요.

!!! tip

    [Mission Control](https://docs.langchain.com/langsmith/self-hosted-mission-control)로 LangSmith를 설치하고 릴리스를 Helm으로 넘기지 않았거나, 기존 설치를 대상으로 [배포 권한](https://docs.langchain.com/langsmith/self-hosted-mission-control#turn-on-deploy-permissions)을 켠 [관리 모드](https://docs.langchain.com/langsmith/self-hosted-mission-control#manage-existing-langsmith)로 Mission Control을 실행한다면, 대신 콘솔의 **License & upgrades** 페이지에서 업그레이드하세요. 이 페이지는 한 번에 릴리스 계열 하나씩 업그레이드하고 단계 사이에 LangSmith가 정상인지 확인합니다. [LangSmith 업그레이드 및 라이선스 변경하기](https://docs.langchain.com/langsmith/self-hosted-mission-control#upgrade-langsmith-and-change-its-license)를 참고하세요.

저장소를 추가하지 않았다면 다음 명령을 실행해 추가하세요.

```bash
helm repo add langchain https://langchain-ai.github.io/helm/
```

로컬 helm 저장소를 업데이트합니다

```bash
helm repo update
```

새 버전에 필요한 변경 사항을 helm 차트 구성 파일에 반영하세요. 자세한 내용은 새 버전의 릴리스 노트에 나와 있습니다.

다음 명령을 실행해 차트를 업그레이드합니다(`version`을 업그레이드하려는 버전으로 바꾸세요).

!!! note

    기본 네임스페이스가 아닌 네임스페이스를 사용한다면 `helm`과 `kubectl` 명령에 `-n <namespace>` 플래그로 지정하세요.

차트의 최신 버전을 찾습니다. [LangSmith Helm 차트 GitHub 저장소](https://github.com/langchain-ai/helm/releases)에서 찾거나 다음 명령을 실행해 찾을 수 있습니다.

```bash
helm search repo langchain/langsmith --versions
```

다음과 비슷한 출력이 표시됩니다.

```bash
NAME                             	CHART VERSION	APP VERSION	DESCRIPTION
langchain/langsmith              	0.17.2       	0.17.30    	Helm chart to deploy the langsmith application ...
langchain/langsmith              	0.17.1       	0.17.30    	Helm chart to deploy the langsmith application ...
langchain/langsmith              	0.17.0       	0.17.29    	Helm chart to deploy the langsmith application ...
langchain/langsmith              	0.16.41      	0.16.70    	Helm chart to deploy the langsmith application ...
langchain/langsmith              	0.16.40      	0.16.70    	Helm chart to deploy the langsmith application ...
```

업그레이드하려는 버전을 고르고(일반적으로 최신 버전을 권장합니다) 버전 번호를 기록해 두세요.

!!! note

    설치가 최신 차트보다 주 버전 둘 이상 뒤처져 있다면 한 번에 주 버전 하나씩 업그레이드하세요. 주 버전을 건너뛰지 마세요. 지원되는 최신 버전으로 업그레이드하기 전에 중간에 있는 각 주 버전에 대해 이 업그레이드 절차를 반복하세요.

    예를 들어 0.15에서 0.17로 업그레이드하려면 먼저 최신 0.16 차트로 업그레이드한 다음 최신 0.17 차트로 업그레이드하세요.

```bash
helm upgrade <release-name> langchain/langsmith --version <version> --values <path-to-values-file> --wait --debug
```

업그레이드가 성공했는지 확인합니다.

```bash
helm status <release-name>
```

모든 파드가 `Running` 상태여야 합니다. ClickHouse가 실행 중이고 두 `migrations` 작업이 모두 완료되었는지 확인하세요.

```bash
kubectl get pods
NAME                                     READY   STATUS      RESTARTS   AGE
langsmith-backend-95b6d54f5-gz48b        1/1     Running     0          15h
langsmith-pg-migrations-d2z6k            0/1     Completed   0          5h48m
langsmith-ch-migrations-gasvk            0/1     Completed   0          5h48m
langsmith-clickhouse-0                   1/1     Running     0          26h
langsmith-frontend-84687d9d45-6cg4r      1/1     Running     0          15h
langsmith-hub-backend-66ffb75fb4-qg6kl   1/1     Running     0          15h
langsmith-playground-85b444d8f7-pl589    1/1     Running     0          15h
langsmith-queue-d58cb64f7-87d68          1/1     Running     0          15h
```

## 배포 검증하기

1. `kubectl get services`를 실행합니다

    출력은 다음과 비슷합니다.

    ```bash
    NAME                         TYPE           CLUSTER-IP       EXTERNAL-IP     PORT(S)                      AGE
    kubernetes                   ClusterIP      172.20.0.1       <none>          443/TCP                      27d
    langsmith-backend            ClusterIP      172.20.22.34     <none>          1984/TCP                     21d
    langsmith-clickhouse         ClusterIP      172.20.117.62    <none>          8123/TCP,9000/TCP            21d
    langsmith-frontend           LoadBalancer   172.20.218.30    <external ip>   80:30093/TCP,443:31130/TCP   21d
    langsmith-platform-backend   ClusterIP      172.20.232.183   <none>          1986/TCP                     21d
    langsmith-playground         ClusterIP      172.20.167.132   <none>          3001/TCP                     21d
    langsmith-postgres           ClusterIP      172.20.59.63     <none>          5432/TCP                     21d
    langsmith-redis              ClusterIP      172.20.229.98    <none>          6379/TCP                     20d
    ```

1. `langsmith-frontend` 서비스의 외부 IP로 curl을 실행합니다.

    ```bash
    curl <external ip>/api/info
    {"version":"0.5.7","license_expiration_time":"2033-05-20T20:08:06","batch_ingest_config":{"scale_up_qsize_trigger":1000,"scale_up_nthreads_limit":16,"scale_down_nempty_trigger":4,"size_limit":100,"size_limit_bytes":20971520}}
    ```

    버전이 업그레이드한 버전과 일치하는지 확인하세요.

1. 브라우저에서 `langsmith-frontend` 서비스의 외부 IP에 접속합니다. LangSmith UI가 표시되고 동작해야 합니다.

    ![LangSmith UI](../../langsmith/img/langsmith-ui.png.webp)

## 별도의 샌드박스 클러스터 업그레이드하기

Sandboxes가 [별도의 클러스터](https://docs.langchain.com/langsmith/self-host-sandbox-separate-cluster)에서 실행되면 업그레이드마다 두 개의 Helm 릴리스, 즉 LangSmith 클러스터의 `langsmith`와 샌드박스 클러스터의 `langsmith-sandbox`가 관련됩니다. 둘 다 같은 LangSmith 릴리스로 유지하세요.

- **순서**: `langsmith`를 먼저 업그레이드한 다음 며칠 안에 `langsmith-sandbox`를 업그레이드하세요. 런타임 업그레이드가 롤아웃되는 동안을 제외하고는 샌드박스 호스트를 컨트롤 플레인보다 새로운 릴리스로 실행하지 마세요. 어떤 버전의 릴리스 노트가 다른 순서를 제시하면 그 순서를 따르세요. 런타임이 72시간 넘게 뒤처지거나 30분 넘게 앞서 실행되면 LangSmith가 [UI에서 경고](https://docs.langchain.com/langsmith/self-host-sandbox-separate-cluster#watch-for-a-release-mismatch)합니다.
- **버전**: appVersion이 `langsmith` 차트의 appVersion과 같은 `langsmith-sandbox` 차트 중 최신 버전을 사용하세요. 두 차트는 appVersion으로 짝을 이루며 차트 버전으로는 짝을 이루지 않습니다. [릴리스 정책](https://docs.langchain.com/langsmith/release-versions#pair-the-sandbox-runtime-chart)을 참고하세요.
- **고정**: 두 릴리스를 모두 정확한 차트 버전으로 고정하세요. 버전 범위는 절대 사용하지 마세요.

`langsmith` 릴리스와 일치하는 런타임 차트 버전을 찾으려면 다음과 같이 하세요.

```bash
helm repo update
APP=$(helm get metadata langsmith --kube-context <langsmith-context> -n <langsmith-namespace> -o json | jq -r .appVersion)
helm search repo langchain/langsmith-sandbox --versions --devel -o json \
  | jq -r --arg a "$APP" '[.[] | select(.name == "langchain/langsmith-sandbox" and .app_version == $a)][0].version // error("no langsmith-sandbox chart for appVersion \($a)")'
```

호스트를 업그레이드할 때마다 호스트가 하나씩 다시 시작되며, 다시 시작할 때마다 해당 호스트에서 실행 중인 Sandboxes가 일시 중단됩니다. [롤링 업그레이드 이해하기](https://docs.langchain.com/langsmith/self-host-sandbox-operations#understand-a-rolling-upgrade)를 참고하세요.

### Helm CLI로 업그레이드하기

각각 해당 클러스터를 대상으로 두 명령을 실행하되 `langsmith`를 먼저 실행하세요.

```bash
helm upgrade langsmith langchain/langsmith \
  --kube-context <langsmith-context> \
  --namespace <langsmith-namespace> \
  --version <langsmith-chart-version> \
  --values langsmith_config.yaml \
  --wait

helm upgrade langsmith-sandbox langchain/langsmith-sandbox \
  --kube-context <sandbox-context> \
  --namespace langsmith-sandbox \
  --version <matching-sandbox-chart-version> \
  --values langsmith_sandbox_config.yaml \
  --wait \
  --timeout <timeout>
```

- **런타임 자동 롤백 금지**: `langsmith-sandbox` 업그레이드에 `--atomic`이나 `--rollback-on-failure`를 전달하지 마세요. 호스트는 하나씩 드레인되므로 느린 롤아웃은 실패하지 않았더라도 `--wait` 제한 시간을 초과할 수 있으며, 롤백하면 모든 호스트가 다시 한번 재시작됩니다.
- **제한 시간**: `--timeout`을 호스트 수에 `sandboxHost.deployment.terminationGracePeriodSeconds`(기본값 300초)를 곱한 값에 호스트 하나가 시작하는 데 걸리는 시간을 더한 정도로 설정하세요. 롤아웃을 지켜보려면 비슷한 제한 시간으로 `kubectl rollout status`를 실행하세요.
- **값 재사용**: 이전 릴리스의 값을 재사용한다면 `--reuse-values`보다 `--reset-then-reuse-values`를 사용하는 것이 좋습니다. `--reuse-values`는 이미지 태그를 포함한 이전 차트의 기본값을 유지합니다.

### Argo CD 또는 Flux로 업그레이드하기

- **두 번의 변경**: 한 Git 변경에서 `langsmith`의 버전을 올리세요. 동기화가 성공하고 애플리케이션이 Healthy가 된 뒤(Flux에서는 HelmRelease가 `Ready`), 두 번째 변경에서 `langsmith-sandbox`를 정확히 일치하는 버전으로 올리세요.
- **통합 변경 금지**: 한 번의 변경으로 두 차트를 모두 올리면 동시에 동기화됩니다. 그런 다음 `langsmith` 업그레이드가 예를 들어 실패한 pre-upgrade 훅 때문에 막히면, 업그레이드가 완료될 때까지 호스트가 컨트롤 플레인보다 앞서 실행됩니다.
- **유동 버전 금지**: 런타임 차트 버전이 유동적으로 바뀌게 두지 마세요. 범위, `*`, `*-0`을 사용하지 말고, Flux HelmRelease에서 `version`을 생략하지 마세요.

### 자체 IaC(infrastructure as code)로 업그레이드하기

`langsmith`가 `langsmith-sandbox`보다 먼저 적용되도록, 두 차트를 Terraform의 `depends_on` 같은 명시적 의존성이 있는 두 개의 Helm 릴리스로 모델링하세요. 둘 다 정확한 차트 버전으로 고정하세요.

### 업그레이드 확인하기

두 업그레이드를 모두 마친 뒤 다음을 수행하세요.

1. 두 릴리스가 같은 `APP VERSION`을 보고하는지 확인합니다. Argo CD는 Helm 릴리스 레코드를 업데이트하지 않으므로 Argo CD에서는 이 단계를 건너뛰세요. 3단계에서 같은 내용을 확인합니다.

    ```bash
    helm list --kube-context <langsmith-context> -n <langsmith-namespace> --filter '^langsmith$'
    helm list --kube-context <sandbox-context> -n langsmith-sandbox --filter '^langsmith-sandbox$'
    ```

1. `platform-backend`와 `sandbox-host` 롤아웃이 끝났는지 확인합니다.

    ```bash
    kubectl --context <langsmith-context> -n <langsmith-namespace> rollout status deployment/langsmith-platform-backend
    kubectl --context <sandbox-context> -n langsmith-sandbox rollout status deployment/langsmith-sandbox-sandbox-host --timeout=<timeout>
    ```

1. 각 클러스터가 실행하는 이미지 태그가 해당 `APP VERSION`과 일치하는지 확인합니다.

    ```bash
    kubectl --context <langsmith-context> -n <langsmith-namespace> get deployment langsmith-platform-backend \
      -o jsonpath='{.spec.template.spec.containers[?(@.name=="platform-backend")].image}{"\n"}'
    kubectl --context <sandbox-context> -n langsmith-sandbox get deployment langsmith-sandbox-sandbox-host \
      -o jsonpath='{.spec.template.spec.containers[?(@.name=="sandbox-host")].image}{"\n"}'
    ```

이 명령은 릴리스 이름이 `langsmith`와 `langsmith-sandbox`라고 가정합니다.

### 런타임 롤백하기

`helm rollback`을 사용하거나 해당 Git 변경을 되돌려 `langsmith-sandbox` 릴리스만 롤백하세요. `langsmith` 릴리스는 롤백하지 마세요. 데이터베이스 마이그레이션은 앞으로만 진행되므로, 대신 수정 버전으로 나아가세요. 호스트 롤백은 업그레이드와 마찬가지로 모든 호스트를 다시 시작합니다. 항상 안전한 것은 아닙니다. 새 호스트가 이전 호스트가 읽을 수 없는 형식으로 이미 샌드박스 데이터를 썼다면 롤백하지 말고 새 버전으로 나아가세요. 확실하지 않으면 호스트를 롤백하기 전에 지원팀에 문의하세요.

### 토폴로지 변경 또는 제거하기

- **내장 런타임에서 이전**: 먼저 `langsmith` 릴리스에 `sandboxes.external.enabled: true`를 설정한 다음, 같은 JuiceFS 메타데이터 저장소와 버킷을 대상으로 `langsmith-sandbox`를 설치하세요. [기존 설치를 별도의 클러스터로 이전하기](https://docs.langchain.com/langsmith/self-host-sandbox-separate-cluster#move-an-existing-installation-to-a-separate-cluster)를 참고하세요.
- **제거**: `langsmith-sandbox`를 먼저 제거한 다음 `langsmith`를 제거하거나 다시 구성하세요. [제거하기](https://docs.langchain.com/langsmith/self-host-sandbox-separate-cluster#uninstall)를 참고하세요.

## v18에서 v19로 업그레이드하기 {#upgrade-from-v18-to-v19}

- **PKCE를 사용하는 OAuth**: v0.19에서는 PKCE를 사용하는 OAuth(`config.authType: oauth`)가 제거됩니다. 설치에서 PKCE를 사용한다면 업그레이드하기 전에 현재 차트 버전에서 [클라이언트 시크릿을 사용하는 OAuth로 이전](https://docs.langchain.com/langsmith/self-host-sso#migrate-from-pkce-to-client-secret)하고 사용자가 로그인할 수 있는지 확인하세요. 차트 v19는 PKCE를 구성하는 값을 렌더링하지 못하며, 실행 중인 릴리스가 아직 PKCE를 사용하면 `helm upgrade`를 중단합니다. Argo CD나 Flux에서는 차트 버전을 변경하기 전에 클라이언트 시크릿 변경만 따로 동기화하세요. Argo CD는 실행 중인 릴리스에 접근하지 않고 차트를 렌더링하므로, 차트 v19가 그곳에서 통합 변경을 막을 수 없습니다.

## v17에서 v18로 업그레이드하기 {#upgrade-from-v17-to-v18}

차트 v17에서 v18로 업그레이드하면 기존 추적 프로젝트가 에이전트와 환경으로 이전됩니다. 업그레이드하기 전에 [LangSmith v0.18에서 달라지는 점](self-host-agent-migration.md)을 읽으세요.

- **역할 결정 순서**: v0.18에서는 사용자가 같은 범위에서 서로 다른 사용자 지정 역할을 부여하는 여러 그룹에 속할 때 [SCIM](https://docs.langchain.com/langsmith/user-management#set-up-scim-for-your-organization)과 [SSO Groups Sync](https://docs.langchain.com/langsmith/user-management#sso-groups-sync-alternative)가 사용자 지정 역할을 선택하는 방식이 바뀝니다. v0.18 이전에는 SCIM이 가장 최근에 만든 그룹을 사용했고, SSO Groups Sync는 토큰 클레임의 그룹 순서를 사용했습니다. v0.18부터는 둘 다 역할 표시 이름의 알파벳순(A–Z)을 사용하며, 같으면 가장 낮은 역할 ID를 사용합니다. 업그레이드한 뒤에는 여러 사용자 지정 역할 그룹에 속한 사용자의 역할 할당이 다음 SCIM 동기화나 SSO 로그인 때 바뀔 수 있습니다. 업그레이드하기 전에 이러한 사용자에게 할당된 사용자 지정 역할 그룹을 검토하세요. 전체 우선순위 표는 [역할 우선순위](https://docs.langchain.com/langsmith/user-management#role-precedence)를 참고하세요.

## v16에서 v17로 업그레이드하기 {#upgrade-from-v16-to-v17}

차트 v17은 SmithDB, 샌드박스, Engine의 값을 변경합니다. `helm upgrade`를 실행하기 전에 값 파일을 업데이트하세요. 아래의 SmithDB, 샌드박스, Engine 값을 변경하기 전까지 차트 v17은 렌더링에 실패합니다. Terraform 모듈로 배포한다면 [AWS](https://docs.langchain.com/langsmith/self-host-terraform-aws-deploy#upgrade-from-chart-v16-to-v17), [GCP](https://docs.langchain.com/langsmith/self-host-terraform-gcp-deploy) 또는 [Azure](https://docs.langchain.com/langsmith/self-host-terraform-azure-deploy) 배포 가이드의 업그레이드 단계를 따르세요. 이 단계는 모듈의 값 파일에 이러한 변경 사항을 적용합니다.

!!! warning

    차트 v17에서 v16으로의 다운그레이드는 지원되지 않습니다. 업그레이드하기 전에 데이터베이스를 백업하세요.

- **SmithDB**: `smithdb.migration.deployment`를 `smithdb.migration.job`으로 옮기세요. `smithdb.enabled: true`이면 `query`, `ingestion`, `mutations`, `runRules`, `statsQuery`, `compactionWorker`의 평면 오토스케일링 키(`enabled`, `minReplicas`, `maxReplicas` 및 나머지)를 `autoscaling.hpa.*` 아래로 옮기세요. `compactionWorker`에는 대신 `autoscaling.keda.*`를 사용할 수 있지만 스케일러는 하나만 활성화하세요. 캐시 볼륨 변경 사항은 [캐시 스토리지](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure#cache-storage)를 참고하세요.
- **샌드박스**: 차트 v17에서는 번들 JuiceFS CSI 드라이버가 제거되고 `sandbox-host`가 JuiceFS를 직접 마운트합니다. 차트 v17은 남아 있는 `sandboxes.juicefs.csi` 블록을 무시하며, 그러면 검증이 `sandboxes.juicefs.redis.metaURL is required when sandboxes.enabled is true and sandboxes.juicefs.existingSecretName is not set.`로 실패합니다. 다음과 같이 설정을 옮기세요.

    - `sandboxes.juicefs.csi.existingSecretName`은 `sandboxes.juicefs.existingSecretName`이 됩니다. Secret의 키는 그대로 유지됩니다.
    - `sandboxes.juicefs.csi.mountPodPatch`의 캐시 옵션은 `sandboxes.juicefs.hostMount`로 옮깁니다. `cacheDirs`는 JuiceFS 캐시의 호스트 경로를 설정하며 기본값은 `/var/cache/juicefs`입니다. 재정의한다면 절대 경로를 하나 이상 나열하세요. 다른 JuiceFS 옵션은 `mountOptions`에 `--flag=value` 형식으로 설정하고, 여기에 `--cache-dir`을 설정하지 마세요. 기본 캐시 크기는 300 GiB(`cache-size=307200`)에서 50 GiB(`--cache-size=51200`)로 줄어듭니다.
    - IRSA 또는 Workload Identity 어노테이션을 `sandboxes.juicefs.csi.node.serviceAccount.annotations`에서 `sandboxes.sandboxHost.serviceAccount.annotations`로 옮기세요. GKE에서 `sandbox-host`는 호스트 네트워크에서 실행되고 GKE는 호스트 네트워크 파드에 Workload Identity를 제공하지 않으므로, 이 어노테이션은 `juicefs-format` Job에만 쓰입니다. 또한 샌드박스 노드 풀의 서비스 계정에 버킷에 대한 `roles/storage.objectAdmin`을 부여하고, IAM 조건으로 JuiceFS 접두사로 제한하세요. 이 권한이 없으면 마운트할 때 Cloud Storage에서 403이 반환됩니다.

    업그레이드하기 전에 CSI 드라이버가 아직 실행되는 동안 JuiceFS 볼륨을 드레인하세요. 그러지 않으면 이전 `sandbox-host` 파드가 `Terminating` 상태로 남습니다. 기본 릴리스 이름을 사용하는 경우 다음과 같습니다.

    ```bash
    kubectl delete -n langsmith deployment.apps/langsmith-sandbox-host
    kubectl delete -n langsmith persistentvolumeclaim/smithbox-juicefs-csi
    kubectl delete -n langsmith persistentvolumeclaim/smithbox-juicefs-csi-host
    kubectl get pods -n langsmith | grep juicefs   # wait until only juicefs-csi-* pods remain
    ```

    실행 중인 샌드박스가 중지됩니다. 차트 v16의 두 PersistentVolume이 모두 `Retain` 회수 정책을 사용하므로 데이터는 객체 스토리지와 Redis에 남아 있습니다.

- **Engine**: Engine을 활성화했다면 `engine.usageSigningSecret`을 32자 이상의 값으로 설정하세요(`openssl rand -hex 32`로 생성). `config.existingSecretName`을 사용한다면 대신 해당 Secret에 `engine_usage_signing_secret` 키를 추가하세요. 기본 `engine.intelligenceBaseUrl`은 사용량만 기록하는 `https://beacon.langchain.com/intelligence`로 바뀝니다. 차트 v16에서처럼 LangSmith Intelligence 모델로 Engine을 계속 실행하려면 `https://beacon.aws.langchain.com/intelligence`를 유지하고 **Settings** > **Engine** > **Model providers**에서 LangSmith Intelligence를 선택하세요. 자세한 내용은 [셀프 호스팅 LangSmith Engine](https://docs.langchain.com/langsmith/engine-self-hosted)을 참고하세요.
