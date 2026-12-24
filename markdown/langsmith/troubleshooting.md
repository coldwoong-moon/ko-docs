<!-- 원문: https://docs.langchain.com/langsmith/troubleshooting | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 문제 해결

이 가이드에서는 LangSmith 셀프 호스팅 인스턴스를 실행할 때 발생할 수 있는 일반적인 문제를 살펴봅니다.

LangSmith를 실행하는 동안 예기치 않은 500 오류, 느린 성능 또는 기타 문제가 발생할 수 있습니다. 이 가이드는 이러한 문제를 진단하고 해결하는 데 도움을 줍니다.

## 유용한 정보 수집하기

문제를 진단하고 해결하려면 먼저 관련 정보를 수집해야 합니다. 다음 섹션에서는 Kubernetes 또는 Docker 설정에서 이를 수행하는 방법과 유용한 브라우저 정보를 가져오는 방법을 설명합니다.

일반적으로 분석해야 할 주요 서비스는 다음과 같습니다.

- `langsmith-backend`: CRUD API 요청, 비즈니스 로직, 프런트엔드와 SDK의 요청, 수집을 위한 트레이스 준비, 허브 API를 처리합니다.
- `langsmith-platform-backend`: 인증, 실행 수집, 기타 대용량 작업을 처리합니다.
- `langsmith-queue`: 들어오는 트레이스와 피드백, 비동기 수집과 데이터 저장소로의 영속화, 데이터 무결성 검사, 데이터베이스 오류나 연결 문제 시의 재시도를 처리합니다.

이 서비스에 대한 자세한 내용은 [셀프 호스팅 개요](self-hosted.md)를 참고하세요.

#### Kubernetes

문제 해결의 첫 단계는 LangSmith 배포에 대한 중요한 디버깅 정보를 수집하는 것입니다. 서비스 로그, Kubernetes 이벤트, 컨테이너의 리소스 사용률은 문제의 근본 원인을 파악하는 데 도움이 됩니다.

관련된 모든 Kubernetes 정보를 가져와 조사할 수 있도록 폴더에 출력하는 [k8s 문제 해결 스크립트](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/scripts/get_k8s_debugging_info.sh)를 실행할 수 있습니다. 스크립트는 공유할 수 있도록 이 폴더를 zip 파일로 압축하기도 합니다. 다음은 LangSmith 배포가 `langsmith` 네임스페이스에 있다고 가정하고 이 스크립트를 실행하는 예시입니다.

```bash
bash get_k8s_debugging_info.sh --namespace langsmith
```

그런 다음 생성된 폴더의 내용에서 관련 오류나 정보를 살펴볼 수 있습니다. LangSmith 팀의 디버깅 지원을 원하면 이 zip 파일을 팀과 공유하세요.

#### Docker

Docker에서 실행한다면 다음 명령을 실행하여 배포의 로그를 확인할 수 있습니다.

```bash
docker compose logs >> logs.txt
```

#### 브라우저 오류

브라우저 오류로 나타나는 문제가 발생하면 핵심 정보가 담겨 있을 수 있는 HAR 파일을 살펴보는 것도 도움이 됩니다. HAR 파일을 가져오려면 여러 브라우저의 간단한 절차를 설명하는 [이 가이드](https://support.langchain.com/articles/9042697994-how-to-generate-a-har-file-for-troubleshooting)를 따르세요.

그런 다음 [Google의 HAR 분석기](https://toolbox.googleapps.com/apps/har_analyzer/)를 사용하여 조사할 수 있습니다. 디버깅에 도움이 되도록 HAR 파일을 LangSmith 팀에 보낼 수도 있습니다.

## 일반적인 문제

### *DB::Exception: Cannot reserve 1.00 MiB, not enough space: While executing WaitForAsyncInsert. (NOT\_ENOUGH\_SPACE)*

이 오류는 ClickHouse의 디스크 공간이 부족할 때 발생합니다. ClickHouse가 사용할 수 있는 디스크 공간을 늘려야 합니다.

#### Kubernetes

Kubernetes에서는 ClickHouse PVC의 크기를 늘려야 합니다. 다음 단계를 수행하세요.

1. PVC의 스토리지 클래스를 가져옵니다: `kubectl get pvc data-langsmith-clickhouse-0 -n <namespace> -o jsonpath='{.spec.storageClassName}'`

2. 스토리지 클래스에 AllowVolumeExpansion: true가 있는지 확인합니다: `kubectl get sc <storage-class-name> -o jsonpath='{.allowVolumeExpansion}'`

    * false이면 일부 스토리지 클래스는 볼륨 확장을 허용하도록 업데이트할 수 있습니다.
    * 스토리지 클래스를 업데이트하려면 `kubectl patch sc <storage-class-name> -p '{"allowVolumeExpansion": true}'`를 실행하세요.
    * 실패하면 올바른 설정으로 새 스토리지 클래스를 만들어야 할 수 있습니다.

3. 새 크기를 갖도록 PVC를 편집합니다: `kubectl edit pvc data-langsmith-clickhouse-0 -n <namespace>` 또는 `kubectl patch pvc data-langsmith-clickhouse-0 '{"spec":{"resources":{"requests":{"storage":"100Gi"}}}}' -n <namespace>`

4. Helm 차트 `langsmith_config.yaml`을 새 크기(예: `100 Gi`)로 업데이트합니다.

5. ClickHouse StatefulSet을 삭제합니다: `kubectl delete statefulset langsmith-clickhouse --cascade=orphan -n <namespace>`

6. 업데이트된 크기로 Helm 차트를 적용합니다([업그레이드 가이드](self-host-upgrades.md)를 따르세요).

7. 이제 PVC가 새 크기를 가져야 합니다. `kubectl get pvc`와 `kubectl exec langsmith-clickhouse-0 -- bash -c "df"`를 실행하여 확인합니다.

#### Docker

Docker에서는 ClickHouse 볼륨의 크기를 늘려야 합니다. 다음 단계를 수행하세요.

1. LangSmith 인스턴스를 중지합니다. `docker compose down`
2. 바인드 마운트를 사용한다면 마운트 지점의 크기를 늘려야 합니다.
3. Docker `volume`을 사용한다면 볼륨/Docker에 더 많은 공간을 할당해야 합니다.

### *error: Dirty database version 'version'. fix and force version*

이 오류는 ClickHouse 데이터베이스가 마이그레이션과 일치하지 않는 상태일 때 발생합니다. 이전 데이터베이스 버전으로 재설정한 다음 업그레이드/마이그레이션을 다시 실행해야 합니다.

#### Kubernetes

1. 이전 버전으로 마이그레이션을 강제합니다. 여기서 version = dirty version - 1입니다.

```bash
kubectl exec -it deployments/langsmith-backend -- bash -c 'migrate -source "file://clickhouse/migrations" -database "clickhouse://$CLICKHOUSE_HOST:$CLICKHOUSE_NATIVE_PORT?username=$CLICKHOUSE_USER&password=$CLICKHOUSE_PASSWORD&database=$CLICKHOUSE_DB&x-multi-statement=true&x-migrations-table-engine=MergeTree&secure=$CLICKHOUSE_TLS" force <version>'
```

1. 업그레이드/마이그레이션을 다시 실행합니다.

#### Docker

1. 이전 버전으로 마이그레이션을 강제합니다. 여기서 version = dirty version - 1입니다.

```bash
docker compose exec langchain-backend migrate -source "file://clickhouse/migrations" -database "clickhouse://$CLICKHOUSE_HOST:$CLICKHOUSE_NATIVE_PORT?username=$CLICKHOUSE_USER&password=$CLICKHOUSE_PASSWORD&database=$CLICKHOUSE_DB&x-multi-statement=true&x-migrations-table-engine=MergeTree&secure=$CLICKHOUSE_TLS" force <version>
```

1. 업그레이드/마이그레이션을 다시 실행합니다.

### *413 - request entity too large*

이 오류는 요청 크기가 허용되는 최대 크기를 초과할 때 발생합니다. LangSmith 프런트엔드는 요청 크기를 제한합니다(기본값 `25M`). 트래픽이 인그레스 컨트롤러를 통과하면 해당 컨트롤러에도 제한이 있으며(ingress-nginx의 기본값 `1m`), 둘 중 더 낮은 값이 적용됩니다. 경로에 있는 모든 제한을 가장 큰 요청의 크기 이상으로 늘리세요.

#### Kubernetes

1. `langsmith_config.yaml`을 편집하고 `frontend.maxBodySize` [값](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml)을 늘립니다. 예를 들면 다음과 같습니다.

```yaml
frontend:
  maxBodySize: "100M"
```

2. ingress-nginx를 사용한다면 LangSmith 인그레스의 `nginx.ingress.kubernetes.io/proxy-body-size` 어노테이션을 같은 값 이상으로 설정합니다. LangSmith 차트가 인그레스를 관리한다면(`ingress.enabled: true`) `ingress.annotations` 아래에 어노테이션을 추가하세요. 인그레스를 직접 만들었다면 해당 리소스에 어노테이션을 추가하세요.

```yaml
ingress:
  annotations:
    nginx.ingress.kubernetes.io/proxy-body-size: "100m"
```

LangSmith 차트는 이 어노테이션을 설정하지 않으므로 ingress-nginx는 자체 기본값인 `1m`을 적용합니다. 다른 인그레스 컨트롤러, Gateway API, Istio에는 자체 본문 크기 설정이 있습니다. 사용하는 컨트롤러의 문서를 확인하세요.

3. 변경 사항을 클러스터에 적용합니다.

### *Details: code: 497, message: default: Not enough privileges. to execute this query, it's necessary to have the grant CREATE ROW POLICY ON default.feedbacks\_rmt*

이 오류는 사용자에게 ClickHouse에서 행 정책을 만드는 데 필요한 권한이 없을 때 발생합니다. Docker 배포를 배포할 때는 GitHub 저장소의 `users.xml` 파일도 복사해야 합니다. 그러면 `users.xml` 파일에 `<access_management>` 태그가 추가되어 사용자가 행 정책을 만들 수 있습니다. 다음은 사용될 것으로 예상되는 기본 `users.xml` 파일입니다.

```xml
<clickhouse>
    <users>
        <default>
            <access_management>1</access_management>
            <named_collection_control>1</named_collection_control>
            <show_named_collections>1</show_named_collections>
            <show_named_collections_secrets>1</show_named_collections_secrets>
            <profile>default</profile>
        </default>
    </users>
    <profiles>
        <default>
            <async_insert>1</async_insert>
            <async_insert_max_data_size>2000000</async_insert_max_data_size>
            <wait_for_async_insert>0</wait_for_async_insert>
            <parallel_view_processing>1</parallel_view_processing>
            <allow_simdjson>0</allow_simdjson>
            <lightweight_deletes_sync>0</lightweight_deletes_sync>
        </default>
    </profiles>
</clickhouse>
```

일부 환경에서는 컨테이너가 마운트 지점에 쓸 수 없을 수 있습니다. 이런 경우 `users.xml` 파일이 포함된 사용자 지정 이미지를 빌드하는 것이 좋습니다.

`Dockerfile` 예시는 다음과 같습니다.

```dockerfile
FROM clickhouse/clickhouse-server:24.8
COPY ./users.xml /etc/clickhouse-server/users.d/users.xml
```

그런 다음 아래 단계를 수행합니다.

1. 사용자 지정 이미지를 빌드합니다.

```bash
docker build -t <image-name> .
```

2. 사용자 지정 이미지를 사용하도록 `docker-compose.yaml`을 업데이트합니다. users.xml 마운트 지점을 반드시 제거하세요.

```yaml
langchain-clickhouse:
  image: <image-name>
```

3. LangSmith 인스턴스를 다시 시작합니다.

```bash
docker compose down --volumes
docker compose up
```

### *AquaSec을 사용하는 클러스터에서 ClickHouse가 시작되지 않음*

일부 환경에서는 AquaSec 때문에 ClickHouse가 올바르게 시작되지 않을 수 있습니다. 이 경우 ClickHouse 파드가 로그를 출력하지 않고 준비 상태로 표시되지 않을 수 있습니다.
일반적으로 이는 AquaSec이 설정한 `LD_PRELOAD`가 ClickHouse를 방해하기 때문입니다. 이를 해결하려면 ClickHouse 배포에 다음 환경 변수를 추가하세요.

#### Kubernetes

`langsmith_config.yaml`(또는 해당하는 구성 파일)을 편집하고 `AQUA_SKIP_LD_PRELOAD` 환경 변수를 설정합니다.

```yaml
clickhouse:
  statefulSet:
    extraEnv:
      - name: AQUA_SKIP_LD_PRELOAD
        value: "true"
```

#### Docker

`docker-compose.yaml`을 편집하고 `AQUA_SKIP_LD_PRELOAD` 환경 변수를 설정합니다.

```yaml
langchain-clickhouse:
  environment:
    - AQUA_SKIP_LD_PRELOAD=true
```
