<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/watch/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout watch

| 설명 | 레지스트리의 저장소를 감시하고 이미지와 인덱스를 Docker Scout에 푸시 |
| - | - |
| **사용법** | `docker scout watch` |

## 설명

docker scout watch 명령은 레지스트리의 저장소를 감시하고 이미지 또는 이미지 인덱스를 Docker Scout에 푸시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--all-images` |  | watch 명령이 실행되는 동안 푸시된 이미지만이 아니라 모든 이미지 푸시 |
| `--dry-run` |  | 이미지를 감시하고 준비하되 푸시하지 않음 |
| `--interval` | `60` | 확인 간격(초) |
| `--org` |  | 이미지를 푸시할 Docker 조직의 네임스페이스 |
| `--refresh-registry` |  | 실행할 때마다 레지스트리의 저장소 목록 새로 고침. --registry와 함께 사용할 때만 가능 |
| `--registry` |  | 감시할 레지스트리 |
| `--repository` |  | 감시할 저장소 |
| `--sbom` | `true` | SBOM 생성 및 업로드 |
| `--tag` |  | 감시할 태그와 일치시킬 정규 표현식 |
| `--workers` | `3` | 동시에 실행할 워커 수 |

## 예제

### 두 저장소의 새 이미지를 감시하고 푸시하기

```console
$ docker scout watch --org my-org --repository registry-1.example.com/repo-1 --repository registry-2.example.com/repo-2
```

### 특정 태그가 있는 이미지만 푸시하기

```console
$ docker scout watch --org my-org --repository registry.example.com/my-service --tag latest
```

### 레지스트리의 모든 저장소 감시하기

```console
$ docker scout watch --org my-org --registry registry.example.com
```

### 새 이미지뿐 아니라 모든 이미지 푸시하기

```console
$ docker scout watch --org my-org --repository registry.example.com/my-service --all-images
```

### Artifactory 통합 구성하기

다음 예시는 Artifactory가 새 이미지 이벤트를 푸시할 웹훅 엔드포인트를 생성합니다.

```console
$ export DOCKER_SCOUT_ARTIFACTORY_API_USER=user
$ export DOCKER_SCOUT_ARTIFACTORY_API_PASSWORD=password
$ export DOCKER_SCOUT_ARTIFACTORY_WEBHOOK_SECRET=foo

$ docker scout watch --registry "type=artifactory,registry=example.jfrog.io,api=https://example.jfrog.io/artifactory,include=*/frontend*,exclude=*/dta/*,repository=docker-local,port=9000,subdomain-mode=true" --refresh-registry
```

이렇게 하면 포트 `9000`에서 HTTP 서버가 시작되어 모든 `component` 웹훅 이벤트를 수신하며, 선택적으로 HMAC 서명을 검증합니다.

### Harbor 통합 구성하기

다음 예시는 Harbor가 새 이미지 이벤트를 푸시할 웹훅 엔드포인트를 생성합니다.

```console
$ export DOCKER_SCOUT_HARBOR_API_USER=admin
$ export DOCKER_SCOUT_HARBOR_API_PASSWORD=password
$ export DOCKER_SCOUT_HARBOR_WEBHOOK_AUTH="token foo"

$ docker scout watch --registry 'type=harbor,registry=demo.goharbor.io,api=https://demo.goharbor.io,include=*/foo/*,exclude=*/bar/*,port=9000' --refresh-registry
```

이렇게 하면 포트 `9000`에서 HTTP 서버가 시작되어 모든 `component` 웹훅 이벤트를 수신하며, 선택적으로 HMAC 서명을 검증합니다.

### Nexus 통합 구성하기

다음 예시는 Sonartype Nexus 통합을 구성하는 방법을 보여 줍니다.

```console
$ export DOCKER_SCOUT_NEXUS_API_USER=admin
$ export DOCKER_SCOUT_NEXUS_API_PASSWORD=admin124

$ docker scout watch --registry 'type=nexus,registry=localhost:8082,api=http://localhost:8081,include=*/foo/*,exclude=*/bar/*,"repository=docker-test1,docker-test2"' --refresh-registry
```

이렇게 하면 `docker-test1`과 `docker-test2`라는 Nexus 저장소에서 `*/foo/*` 포함 glob 패턴과 `*/bar/*` 제외 glob 패턴에 맞는 모든 이미지와 태그를 수집합니다.

Nexus가 새 이미지 이벤트를 푸시할 웹훅 엔드포인트를 생성할 수도 있습니다.

```console
$ export DOCKER_SCOUT_NEXUS_API_USER=admin
$ export DOCKER_SCOUT_NEXUS_API_PASSWORD=admin124
$ export DOCKER_SCOUT_NEXUS_WEBHOOK_SECRET=mysecret

$ docker scout watch --registry 'type=nexus,registry=localhost:8082,api=http://localhost:8081,include=*/foo/*,exclude=*/bar/*,"repository=docker-test1,docker-test2",port=9000' --refresh-registry
```

이렇게 하면 포트 `9000`에서 HTTP 서버가 시작되어 모든 `component` 웹훅 이벤트를 수신하며, 선택적으로 HMAC 서명을 검증합니다.

### 다른 OCI 레지스트리와의 통합 구성하기

다음 예시는 `_catalog` 엔드포인트를 구현하는 OCI 레지스트리를 통합하는 방법을 보여 줍니다.

```console
$ docker scout watch --registry 'type=oci,registry=registry.example.com,include=*/scout-artifact-registry/*'
```
