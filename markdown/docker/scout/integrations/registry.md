<!-- 원문: https://docs.docker.com/scout/integrations/registry/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout를 컨테이너 레지스트리와 통합하기

[`docker scout watch`](../../reference/cli/docker/scout/watch.md)는 컨테이너 레지스트리의 이미지를 인덱싱하고 그 결과를 Docker Scout로 푸시하는 장기 실행 CLI 프로세스입니다. Amazon ECR, Azure Container Registry, JFrog Artifactory, Harbor, Sonatype Nexus를 포함하여 Docker/OCI를 준수하는 모든 레지스트리에서 작동합니다.

## 동작 방식

`docker scout watch`는 직접 제어하는 호스트에서 실행합니다. 이 프로세스는 다음 작업을 할 수 있습니다.

- 특정 저장소 또는 레지스트리 전체 감시
- 선택적으로 `--all-images`를 사용하여 기존 이미지를 모두 한 번 수집
- `--refresh-registry`를 사용하여 저장소 목록을 주기적으로 새로 고침
- 웹훅 콜백을 지원하는 레지스트리에서 콜백을 수신하여, 폴링 대신
    거의 실시간으로 분석

통합하고 나면 레지스트리에 푸시하는 이미지를 Docker Scout가 자동으로 풀하여 분석합니다. 이미지에 관한 메타데이터는 Docker Scout 플랫폼에 저장되지만, Docker Scout가 컨테이너 이미지 자체를 저장하지는 않습니다. Docker Scout가 이미지 데이터를 처리하는 방식에 대한 자세한 내용은 [데이터 처리](../deep-dive/data-handling.md)를 참고하세요.

## `docker scout watch` 설정하기

1. `docker scout watch`를 실행할 호스트를 고릅니다.

    호스트는 레지스트리에 네트워크로 접근할 수 있어야 하고, 인터넷을 통해 Scout API(`https://api.scout.docker.com`)에 접근할 수 있어야 합니다. 웹훅 콜백을 사용한다면 레지스트리도 구성된 포트로 `docker scout watch` 호스트에 연결할 수 있어야 합니다.

2. 최신 버전의 Scout를 실행하고 있는지 확인합니다.

    ```console
    $ docker scout version
    ```

    필요하면 [최신 버전의 Scout를 설치](../install.md)합니다.

3. Docker를 레지스트리에 인증합니다.

    ```console
    $ docker login <registry-hostname> --username <user> --password <password-or-access-token>
    ```

    Amazon ECR의 경우에는 대신 AWS CLI를 사용하여 인증합니다.

    ```console
    $ aws ecr get-login-password --region <region> | \
      docker login --username AWS --password-stdin \
      <aws_account_id>.dkr.ecr.<region>.amazonaws.com
    ```

    사용하는 AWS 자격 증명 주체(identity)에는 대상 레지스트리에 대해 최소한 `ecr:GetAuthorizationToken`과 `ecr:BatchGetImage` 권한이 있어야 합니다.

    Azure Container Registry의 경우는 다음과 같습니다.

    ```console
    $ docker login <registry-name>.azurecr.io \
      --username <username> \
      --password <password-or-access-token>
    ```

    !!! tip "Tip"

        모범 사례로, 레지스트리에 대한 읽기 전용 접근 권한이 있는 전용 사용자나 토큰을 사용하세요.

4. Scout 자격 증명을 설정합니다.

    1. 조직 액세스 토큰을 생성합니다. 자세한 내용은
        [조직 액세스 토큰 만들기](../../security/access-tokens/organization-access-tokens.md#create-an-organization-access-token)를 참고하세요.
    2. 조직 액세스 토큰을 사용하여 Docker에 로그인합니다.

        ```console
        $ docker login --username <your_organization_name>
        ```

        비밀번호를 묻는 메시지가 표시되면 조직 액세스 토큰을 붙여넣습니다.

    3. 로컬 Docker 환경을 조직의 Docker Scout 서비스에 연결합니다.

        ```console
        $ docker scout enroll <your_organization_name>
        ```

5. 기존 이미지를 인덱싱합니다. 이 작업은 한 번만 하면 됩니다.

    ```console
    $ docker scout watch --registry <registry-hostname> --all-images
    ```

6. [Scout Dashboard](https://scout.docker.com/)에서 이미지를 조회하여
    인덱싱되었는지 확인합니다.

7. 새 이미지를 계속 감시합니다.

    ```console
    $ docker scout watch --registry <registry-hostname> --refresh-registry
    ```

    `docker scout watch`는 장기 실행 프로세스입니다. 백그라운드에서 계속 실행되도록 `systemd`나 `nohup` 등을 사용하여 시스템 서비스로 실행하세요. 폴링 빈도를 제어하려면 `--interval`(기본값 60초)을 사용하고, 범위를 좁히려면 `--repository`와 `--tag`를 사용합니다.

레퍼런스: [`docker scout watch`](../../reference/cli/docker/scout/watch.md)

## 레지스트리별 옵션

일부 레지스트리에는 호스트 이름 외에 추가 구성이 필요하며, 이는 `--registry` 플래그에 `key=value` 문자열로 전달합니다. 웹훅 콜백용 REST API 엔드포인트나 비표준 저장소 레이아웃이 그 예입니다. `type=artifactory`, `type=harbor`, `type=nexus`용 기본 제공 어댑터가 있으며, `type=oci` 어댑터는 `_catalog` 엔드포인트를 구현하는 모든 OCI 준수 레지스트리를 지원합니다. 각 유형의 전체 옵션 레퍼런스는 [`docker scout watch`](../../reference/cli/docker/scout/watch.md)를 참고하세요.

다음 예시에서는 `type=artifactory` 어댑터를 자세히 살펴봅니다. 이에 해당하는 Harbor, Nexus, 일반 OCI 예시는 CLI 레퍼런스를 참고하세요.

### 예시: JFrog Artifactory

다음 `type=artifactory` 옵션은 `--registry` 옵션의 일반 레지스트리 처리를 재정의합니다.

| 키               | 필수 | 설명                                                                                   |
|------------------|:--------:|----------------------------------------------------------------------------------------|
| `type`           |   예    | `artifactory`여야 합니다.                                                                 |
| `registry`       |   예    | Docker/OCI 레지스트리 호스트 이름(예: `example.jfrog.io`).                               |
| `api`            |   예    | Artifactory REST API 기본 URL(예: `https://example.jfrog.io/artifactory`).          |
| `repository`     |   예    | 감시할 저장소(`--repository`를 대체).                                         |
| `includes`       |    아니요    | 포함할 glob(예: `*/frontend*`).                                                |
| `excludes`       |    아니요    | 제외할 glob(예: `*/legacy/*`).                                                 |
| `port`           |    아니요    | 웹훅 콜백을 수신 대기할 로컬 포트.                                         |
| `subdomain-mode` |    아니요    | `true` 또는 `false`. Artifactory의 Docker 레이아웃(서브도메인 또는 저장소 경로)에 맞춥니다. |

Scout 클라이언트가 Artifactory에 인증할 때 사용할 자격 증명과, Artifactory가 웹훅 콜백을 인증할 때 사용할 시크릿을 설정합니다.

```console
$ export DOCKER_SCOUT_ARTIFACTORY_API_USER=<user>
$ export DOCKER_SCOUT_ARTIFACTORY_API_PASSWORD=<password-or-access-token>
$ export DOCKER_SCOUT_ARTIFACTORY_WEBHOOK_SECRET=<random-64-128-character-secret>
```

!!! tip "Tip"

    모범 사례로, 읽기 전용 접근 권한이 있는 전용 사용자를 만들고 비밀번호 대신 액세스 토큰을 사용하세요. 웹훅 시크릿은 64~128자의 엔트로피가 높은 무작위 문자열로 생성하세요.

Artifactory 전용 레지스트리 문자열로 기존 이미지를 인덱싱합니다.

```console
$ docker scout watch --registry \
  "type=artifactory,registry=example.jfrog.io,api=https://example.jfrog.io/artifactory,include=*/frontend*,exclude=*/dta/*,repository=docker-local,port=9000,subdomain-mode=true" \
  --all-images
```

그런 다음 웹훅을 호출하도록 Artifactory를 구성합니다. Artifactory UI나 REST API에서 이미지 푸시/업데이트 이벤트용 웹훅을 설정하여 `docker scout watch` 호스트와 포트를 가리키게 하고, 인증을 위해 `DOCKER_SCOUT_ARTIFACTORY_WEBHOOK_SECRET`을 포함합니다. 자세한 내용은 [JFrog Artifactory 웹훅 문서](https://jfrog.com/help/r/jfrog-platform-administration-documentation/webhooks) 또는 [JFrog Artifactory REST API 웹훅 문서](https://jfrog.com/help/r/jfrog-rest-apis/webhooks)를 참고하세요.

마지막으로, 이후의 새 이미지가 감지되도록 `--all-images` 대신 `--refresh-registry`를 사용하여 같은 명령을 장기 실행 감시 프로세스로 실행합니다.

```console
$ docker scout watch --registry \
  "type=artifactory,registry=example.jfrog.io,api=https://example.jfrog.io/artifactory,include=*/frontend*,exclude=*/dta/*,repository=docker-local,port=9000,subdomain-mode=true" \
  --refresh-registry
```
