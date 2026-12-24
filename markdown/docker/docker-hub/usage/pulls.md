<!-- 원문: https://docs.docker.com/docker-hub/usage/pulls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hub 풀 사용량과 제한

인증되지 않은 사용자와 Docker Personal 사용자에게는 Docker Hub에서 6시간 단위의 풀 속도 제한이 적용됩니다. 반면 Docker Pro, Team, Business 사용자는 무제한 풀 속도의 이점을 누립니다.

공정 사용을 전제로 구독에 따라 다음 풀 사용량과 제한이 적용됩니다.

| 사용자 유형                | 6시간당 풀 속도 제한             |
| ------------------------ | --------------------------------------- |
| Business(인증됨) | 무제한                               |
| Team(인증됨)     | 무제한                               |
| Pro(인증됨)      | 무제한                               |
| Personal(인증됨) | 200                                     |
| 인증되지 않은 사용자    | IPv4 주소 또는 IPv6 /64 서브넷당 100 |

## 풀의 정의

풀은 다음과 같이 정의됩니다.

- Docker 풀에는 버전 확인과 풀의 결과로 발생하는 모든 다운로드가 포함됩니다. 클라이언트에 따라 `docker pull`은 버전 확인을 수행해 이미지나 태그를 다운로드하지 않고도 존재 여부를 확인할 수 있습니다.
- 버전 확인은 풀 속도 제한에 포함되지 않습니다.
- 일반 이미지의 풀은 [단일 매니페스트](https://github.com/opencontainers/image-spec/blob/main/manifest.md)에 대해 한 번의 풀로 계산됩니다.
- 다중 아키텍처 이미지의 풀은 서로 다른 아키텍처마다 한 번의 풀로 계산됩니다.

## 풀 귀속

인증된 사용자의 풀은 개인 네임스페이스나 [조직 네임스페이스](https://docs.docker.com/faqs/accounts/#whats-an-organization-name-or-namespace)에 귀속될 수 있습니다.

귀속은 다음을 기준으로 합니다.

- 비공개 풀: 비공개 저장소의 풀은 저장소의 네임스페이스 소유자에게 귀속됩니다.
- 공개 풀: 공개 저장소에서 이미지를 가져올 때 귀속은 도메인 소속과 조직 구성원 자격을 기준으로 결정됩니다.
- 검증된 도메인 소유권: 검증된 도메인에 연결된 계정으로 이미지를 가져오면 해당 [도메인](https://docs.docker.com/faqs/security/)의 소유자에게 귀속됩니다.
- 단일 조직 구성원:

    - 검증된 도메인의 소유자가 회사이고 사용자가 그 [회사](https://docs.docker.com/faqs/accounts/) 안의 조직 하나에만 속하면, 풀은 그 특정 조직에 귀속됩니다.
    - 사용자가 조직 하나에만 속하면 풀은 그 특정 조직에 귀속됩니다.

- 여러 조직 구성원: 사용자가 회사 아래의 여러 조직에 속하면 풀은 사용자의 개인 네임스페이스에 귀속됩니다.

### 인증

풀이 올바르게 귀속되게 하려면 Docker Hub에 인증해야 합니다. 다음 절에서는 Docker Hub에 로그인해 풀을 인증하는 방법을 설명합니다.

#### Docker Desktop

Docker Desktop을 사용한다면 Docker Desktop 메뉴에서 Docker Hub에 로그인할 수 있습니다.

Docker Desktop 메뉴에서 **Sign in / Create Docker ID**를 선택하고 화면의 안내에 따라 로그인 과정을 완료합니다.

#### Docker Engine

독립 실행형 버전의 Docker Engine을 사용한다면 터미널에서 `docker login` 명령을 실행해 Docker Hub에 인증합니다. 이 명령을 사용하는 방법은 [docker login](https://docs.docker.com/reference/cli/docker/login/)을 참고하세요.

#### Docker Swarm

Docker Swarm을 실행한다면 `--with-registry-auth` 플래그를 사용해 Docker Hub에 인증해야 합니다. 자세한 내용은 [서비스 만들기](https://docs.docker.com/reference/cli/docker/service/create/#with-registry-auth)를 참고하세요. Docker Compose 파일을 사용해 애플리케이션 스택을 배포한다면 [docker stack deploy](https://docs.docker.com/reference/cli/docker/stack/deploy/)를 참고하세요.

#### GitHub Actions

GitHub Actions를 사용해 Docker 이미지를 빌드하고 Docker Hub에 푸시한다면 [로그인 액션](https://github.com/docker/login-action#dockerhub)을 참고하세요. 다른 액션을 사용한다면 비슷한 방식으로 사용자 이름과 접근 토큰을 추가해 인증해야 합니다.

#### Kubernetes

Kubernetes를 실행한다면 인증에 대한 정보는 [비공개 레지스트리에서 이미지 가져오기](https://kubernetes.io/docs/tasks/configure-pod-container/pull-image-private-registry/)의 안내를 따르세요.

#### 서드파티 플랫폼

서드파티 플랫폼을 사용한다면 레지스트리 인증 사용에 대한 제공자의 안내를 따르세요.

!!! note "Note"

    서드파티 플랫폼을 통해 이미지를 가져올 때 플랫폼이 여러 사용자의 이미지를 가져오는 데 같은 IPv4 주소나 IPv6 /64 서브넷을 사용할 수 있습니다. 인증했더라도 단일 IPv4 주소나 IPv6 /64 서브넷에 귀속된 풀 때문에 [남용 속도 제한](index.md#abuse-rate-limit)이 발생할 수 있습니다.

- [Artifactory](https://www.jfrog.com/confluence/display/JFROG/Advanced+Settings#AdvancedSettings-RemoteCredentials)
- [AWS CodeBuild](https://aws.amazon.com/blogs/devops/how-to-use-docker-images-from-a-private-registry-in-aws-codebuild-for-your-build-environment/)
- [AWS ECS/Fargate](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/private-auth.html)
- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/library/service-endpoints?view=azure-devops&tabs=yaml)
- [Chipper CI](https://docs.chipperci.com/builds/docker/#rate-limit-auth)
- [CircleCI](https://circleci.com/docs/guides/execution-managed/private-images/)
- [Codefresh](https://codefresh.io/docs/docs/docker-registries/external-docker-registries/docker-hub/)
- [Drone.io](https://docs.drone.io/pipeline/docker/syntax/images/#pulling-private-images)
- [GitLab](https://docs.gitlab.com/ee/user/packages/container_registry/#authenticate-with-the-container-registry)
- [LayerCI](https://layerci.com/docs/advanced-workflows#logging-in-to-docker)
- [TeamCity](https://www.jetbrains.com/help/teamcity/integrating-teamcity-with-docker.html#Conforming+with+Docker+download+rate+limits)

## 월별 풀과 포함된 사용량 보기

Docker Hub의 [사용량 페이지](https://hub.docker.com/usage/pulls)에서 월별 풀을 볼 수 있습니다.

이 페이지에서는 다음 상세 정보가 담긴 쉼표로 구분된 파일이 포함된 보고서를 이메일로 보낼 수도 있습니다.

| CSV 열               | 정의 | 사용 안내 |
| -------------------- | ---- | --------- |
| `datehour`           | 데이터 전송을 일으킨 풀의 날짜와 시간(`yyyy/mm/dd/hh`)입니다. | 최대 사용 시간과 패턴을 식별하는 데 도움이 됩니다. |
| `user_name`          | 이미지를 가져온 사용자의 Docker ID입니다. | 조직 소유자가 사용자별 데이터 사용량을 추적하고 자원을 효과적으로 관리할 수 있습니다. |
| `repository`         | 가져온 이미지의 저장소 이름입니다. | 가장 자주 접근하고 데이터 전송을 가장 많이 사용하는 저장소를 식별할 수 있습니다. |
| `access_token_name`  | Docker CLI 인증에 사용된 접근 토큰의 이름입니다. `generated` 토큰은 사용자가 로그인할 때 Docker 클라이언트가 자동으로 생성합니다. | 개인 접근 토큰은 보통 자동화 도구(Docker Desktop, CI/CD 도구 등)를 인증하는 데 사용됩니다. 어떤 자동화 시스템이 풀을 실행했는지 식별하는 데 유용합니다. |
| `ips`                | 이미지를 가져오는 데 사용된 IP 주소입니다. 이 필드는 집계되므로 같은 날짜와 시간에 이미지를 가져오는 데 사용된 모든 IP를 나타내는 둘 이상의 IP 주소가 표시될 수 있습니다. | 데이터 전송의 출처를 이해하는 데 도움이 되며, 자동 또는 수동 풀의 패턴을 진단하고 식별하는 데 유용합니다. |
| `repository_privacy` | 가져온 이미지 저장소의 공개 상태입니다. `public`이나 `private`일 수 있습니다. | 공개 저장소와 비공개 저장소를 구분해 풀이 어떤 데이터 전송 임계값에 영향을 주는지 식별합니다. |
| `tag`                | 이미지의 태그입니다. 풀에 태그가 포함된 경우에만 태그를 사용할 수 있습니다. | 이미지를 식별하는 데 도움이 됩니다. 태그는 이미지의 특정 버전이나 변형을 식별하는 데 자주 사용됩니다. |
| `digest`             | 이미지의 고유한 이미지 다이제스트입니다. | 이미지를 식별하는 데 도움이 됩니다. |
| `version_checks`     | 각 이미지 저장소의 날짜와 시간별로 누적된 버전 확인 횟수입니다. 클라이언트에 따라 풀은 버전 확인을 수행해 이미지나 태그를 다운로드하지 않고도 존재 여부를 확인할 수 있습니다. | 버전 확인의 빈도를 식별하는 데 도움이 되며, 사용 추세와 잠재적인 예기치 않은 동작을 분석하는 데 사용할 수 있습니다. |
| `pulls`              | 각 이미지 저장소의 날짜와 시간별로 누적된 풀 횟수입니다. | 저장소 풀의 빈도를 식별하는 데 도움이 되며, 사용 추세와 잠재적인 예기치 않은 동작을 분석하는 데 사용할 수 있습니다. |

## 풀 속도와 제한 보기

풀 속도 제한은 6시간 단위로 계산됩니다. 유료 구독이 있는 사용자나 자동화 시스템에는 풀 속도 제한이 없습니다. Docker Hub를 사용하는 인증되지 않은 사용자와 Docker Personal 사용자는 이미지 풀에 속도 제한을 받습니다.

제한을 초과한 상태에서 풀을 실행하면, 매니페스트를 요청할 때 Docker Hub가 다음 본문과 함께 `429` 응답 코드를 반환합니다.

```text
You have reached your pull rate limit. You may increase the limit by authenticating and upgrading: https://www.docker.com/increase-rate-limits
```

이 오류 메시지는 Docker CLI나 Docker Engine 로그에 나타납니다.

현재 풀 속도와 제한을 보려면 다음과 같이 합니다.

!!! note "Note"

    제한을 확인하려면 `curl`과 `jq`가 설치되어 있어야 합니다.

1. 토큰을 가져옵니다.

    - 익명으로 이미지를 가져온다면 익명으로 토큰을 가져옵니다.

        ```console
        $ TOKEN=$(curl "https://auth.docker.io/token?service=registry.docker.io&scope=repository:ratelimitpreview/test:pull" | jq -r .token)
        ```

    - 인증한 상태라면 사용자 계정으로 토큰을 가져옵니다. 다음 명령에 사용자 이름과 비밀번호를 넣습니다.

        ```console
        $ TOKEN=$(curl --user 'username:password' "https://auth.docker.io/token?service=registry.docker.io&scope=repository:ratelimitpreview/test:pull" | jq -r .token)
        ```

2. 제한이 들어 있는 헤더를 가져옵니다. 이 헤더는 GET과 HEAD 요청 모두에서 반환됩니다. GET을 사용하면 실제 풀을 에뮬레이트하며 제한에 포함됩니다. HEAD를 사용하면 포함되지 않습니다.

    ```console
    $ curl --head -H "Authorization: Bearer $TOKEN" https://registry-1.docker.io/v2/ratelimitpreview/test/manifests/latest
    ```

3. 헤더를 살펴봅니다. 다음 헤더가 표시됩니다.

    ```text
    ratelimit-limit: 100;w=21600
    ratelimit-remaining: 20;w=21600
    docker-ratelimit-source: 192.0.2.1
    ```

    앞의 예에서 풀 제한은 21600초(6시간)당 100회이며 20회의 풀이 남아 있습니다.

    `ratelimit` 헤더가 보이지 않는다면 게시자, 제공자, 오픈 소스 조직과의 파트너십에 따라 이미지나 IP가 무제한이기 때문일 수 있습니다. 풀을 수행하는 사용자가 유료 Docker 구독에 속해 있다는 뜻일 수도 있습니다. 이 헤더가 보이지 않으면 그 이미지를 가져와도 풀 속도 제한에 포함되지 않습니다.
